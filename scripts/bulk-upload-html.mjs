import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

const DRY_RUN = process.argv.includes('--dry-run');
const SYLLABUSES = ['0610', '0620', '0625'];
const BUCKET = 'worksheets';
const MANIFEST_PATH = path.join(process.cwd(), 'scripts', '.html-upload-manifest.json');
const CONCURRENCY = 3;

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), '.env.local');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (!process.env[key]) process.env[key] = val;
  }
}

function walkHtml(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkHtml(full, out);
    else if (/\.(html|htm)$/i.test(entry.name)) out.push(full);
  }
  return out;
}

function slug(str, maxLen = 70) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, maxLen);
}

function humanize(str) {
  return str.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function classify(syllabusCode, relPath) {
  const parts = relPath.split(path.sep);
  const packName = parts[1] || '';
  const topicFolder = parts.length >= 4 ? parts[2] : '';
  const fileName = parts[parts.length - 1];
  const baseName = fileName.replace(/\.(html|htm)$/i, '');

  const isCoreP3 = /Core_P3/i.test(packName);
  const isExtP4 = /Ext_P4/i.test(packName);
  const category = isCoreP3 ? 'paper3_tq' : isExtP4 ? 'paper4_tq' : 'notes';
  const tier = isCoreP3 ? 'Core' : isExtP4 ? 'Extended' : 'All';
  const paperKey = isCoreP3 ? 'p3' : isExtP4 ? 'p4' : 'notes';

  const topicMatch = topicFolder.match(/^(\d+)[_ -]+(.+)$/);
  const topicNum = topicMatch ? topicMatch[1].padStart(2, '0') : '00';
  const topicTitle = topicMatch ? humanize(topicMatch[2]) : humanize(topicFolder || 'General');

  const subMatch = baseName.match(/^(\d+(?:\.\d+)+)[_ -]+(.+)$/);
  const subtopicCode = subMatch ? subMatch[1] : '';
  const title = subMatch ? subMatch[1] + ' ' + humanize(subMatch[2]) : humanize(baseName);

  const hash = crypto.createHash('sha1').update(relPath.toLowerCase()).digest('hex').slice(0, 8);
  const storageName = `hl_${syllabusCode}_${slug(packName, 22)}_${slug(baseName, 44)}_${hash}.html`;
  const stat = fs.statSync(path.join(process.cwd(), relPath));

  return {
    id: `${syllabusCode}:${hash}`,
    syllabusCode,
    scopeKey: `igcse:${syllabusCode}`,
    category,
    tier,
    paperKey,
    packName,
    topicNum,
    topicTitle,
    subtopicCode,
    title,
    fileName,
    storageName,
    sizeBytes: stat.size,
    relPath,
  };
}

function loadManifest() {
  if (!fs.existsSync(MANIFEST_PATH)) return {};
  try { return JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8')); } catch { return {}; }
}

function saveManifest(manifest) {
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2), 'utf8');
}

async function main() {
  loadEnvLocal();
  const records = [];
  for (const code of SYLLABUSES) {
    const files = walkHtml(path.join(process.cwd(), code));
    for (const full of files) {
      records.push(classify(code, path.relative(process.cwd(), full)));
    }
  }

  const totalMb = (records.reduce((s, r) => s + r.sizeBytes, 0) / 1048576).toFixed(1);
  console.log(`Found ${records.length} HTML files (${totalMb} MB total)`);
  for (const code of SYLLABUSES) {
    const sub = records.filter((r) => r.syllabusCode === code);
    const n = sub.filter((r) => r.category === 'notes').length;
    const p3 = sub.filter((r) => r.category === 'paper3_tq').length;
    const p4 = sub.filter((r) => r.category === 'paper4_tq').length;
    console.log(`  ${code} -> total:${sub.length} | 01 Outcomes (notes):${n} | Core P3 TQ:${p3} | Ext P4 TQ:${p4}`);
  }

  if (DRY_RUN) {
    console.log('\nSample mappings:');
    for (const sample of records.slice(0, 6)) {
      console.log(`  [${sample.scopeKey} | ${sample.category}] T${sample.topicNum} ${sample.topicTitle} -> ${sample.title} (${sample.storageName})`);
    }
    console.log('\nDRY RUN COMPLETE. Nothing uploaded yet.');
    return;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');

  const supabase = createClient(url, key, { auth: { persistSession: false } });
  const manifest = loadManifest();
  let completed = 0;
  let uploadedCount = 0;
  let skippedCount = 0;
  let failed = [];

  async function processOne(rec) {
    if (manifest[rec.storageName]?.done) {
      skippedCount++;
      completed++;
      return;
    }
    const buffer = fs.readFileSync(path.join(process.cwd(), rec.relPath));
    for (let attempt = 1; attempt <= 3; attempt++) {
      const { error } = await supabase.storage.from(BUCKET).upload(rec.storageName, buffer, {
        contentType: 'text/html; charset=utf-8',
        upsert: true,
      });
      if (!error) {
        manifest[rec.storageName] = { done: true, uploadedAt: new Date().toISOString() };
        uploadedCount++;
        completed++;
        if (completed % 10 === 0 || completed === records.length) {
          saveManifest(manifest);
          const mb = (rec.sizeBytes / 1048576).toFixed(2);
          console.log(`[${completed}/${records.length}] ${rec.syllabusCode} ${rec.category} T${rec.topicNum} ${rec.title} (${mb} MB)`);
        }
        return;
      }
      if (attempt < 3) await new Promise((r) => setTimeout(r, 900 * attempt));
      else {
        failed.push({ relPath: rec.relPath, error: error.message });
        console.error(`FAILED: ${rec.relPath} -> ${error.message}`);
      }
    }
  }

  let idx = 0;
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (idx < records.length) {
      const current = records[idx++];
      await processOne(current);
    }
  });
  await Promise.all(workers);
  saveManifest(manifest);

  // Register clean html_library index row in portal_state per syllabus
  for (const code of SYLLABUSES) {
    const scopeKey = `igcse:${code}`;
    const items = records
      .filter((r) => r.syllabusCode === code && manifest[r.storageName]?.done)
      .map((r) => ({
        id: r.id,
        category: r.category,
        tier: r.tier,
        paperKey: r.paperKey,
        packName: r.packName,
        topicNum: r.topicNum,
        topicTitle: r.topicTitle,
        subtopicCode: r.subtopicCode,
        title: r.title,
        fileName: r.fileName,
        storageName: r.storageName,
        sizeBytes: r.sizeBytes,
        uploadedAt: manifest[r.storageName].uploadedAt,
      }))
      .sort((a, b) => a.topicNum.localeCompare(b.topicNum) || a.subtopicCode.localeCompare(b.subtopicCode, undefined, { numeric: true }) || a.title.localeCompare(b.title));

    const { error } = await supabase.from('portal_state').upsert(
      {
        scope_key: scopeKey,
        paper_tab: 'html_library',
        payload: { syllabusCode: code, updatedAt: new Date().toISOString(), count: items.length, items },
      },
      { onConflict: 'scope_key,paper_tab' }
    );
    if (error) {
      console.error(`INDEX SAVE FAILED for ${scopeKey}:`, error.message);
    } else {
      console.log(`INDEX SAVED: ${scopeKey} (html_library) -> ${items.length} lessons`);
    }
  }

  console.log(`\nDONE! Uploaded: ${uploadedCount}, Skipped: ${skippedCount}, Failed: ${failed.length}`);
  if (failed.length > 0) console.log('Re-run the script to retry failed files.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});