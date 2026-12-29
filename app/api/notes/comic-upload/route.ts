import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const MAX_COMIC_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXT = /\.(pdf|png|jpg|jpeg|webp)$/;

function isSafeStorageName(name: string): boolean {
  return Boolean(name) && !name.includes('..') && !name.includes('/') && !name.includes('\\');
}

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: 'Supabase environment variables are missing.' },
        { status: 500 }
      );
    }
    const supabase = createClient(supabaseUrl, serviceKey);
    const stamp = Date.now();

    let scopeKey = '';
    let outcomeId = '';
    let title = '';
    let fileName = '';
    let storageName = '';
    let isPdf = false;

    const ct = req.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const body = await req.json();
      scopeKey = String(body?.scopeKey || '').trim();
      outcomeId = String(body?.outcomeId || '').trim();
      title = String(body?.title || '').trim();
      fileName = String(body?.fileName || '').trim();
      storageName = String(body?.storageName || '').trim();

      if (!scopeKey || !outcomeId) {
        return NextResponse.json({ error: 'scopeKey and outcomeId are required.' }, { status: 400 });
      }
      if (!fileName || !isSafeStorageName(storageName)) {
        return NextResponse.json({ error: 'Valid comic file upload is required.' }, { status: 400 });
      }
      const extMatch = fileName.toLowerCase().match(ALLOWED_EXT);
      if (!extMatch) {
        return NextResponse.json({ error: 'Supported formats: PDF, PNG, JPG, or WebP.' }, { status: 400 });
      }
      isPdf = extMatch[1] === 'pdf';
    } else {
      const form = await req.formData();
      const file = form.get('file');
      scopeKey = String(form.get('scopeKey') || '').trim();
      outcomeId = String(form.get('outcomeId') || '').trim();
      title = String(form.get('title') || '').trim();

      if (!(file instanceof File)) {
        return NextResponse.json({ error: 'Comic file (PDF or Image) is required.' }, { status: 400 });
      }
      if (file.size > MAX_COMIC_BYTES) {
        return NextResponse.json({ error: 'Comic file must be 50 MB or smaller.' }, { status: 400 });
      }
      if (!scopeKey || !outcomeId) {
        return NextResponse.json({ error: 'scopeKey and outcomeId are required.' }, { status: 400 });
      }
      const extMatch = file.name.toLowerCase().match(ALLOWED_EXT);
      if (!extMatch) {
        return NextResponse.json({ error: 'Supported formats: PDF, PNG, JPG, or WebP.' }, { status: 400 });
      }

      await supabase.storage
        .createBucket('worksheets', { public: false, fileSizeLimit: MAX_COMIC_BYTES })
        .catch(() => null);

      const safeScope = scopeKey.replace(/[^a-zA-Z0-9_-]/g, '_');
      const safeOutcome = outcomeId.replace(/[^a-zA-Z0-9_-]/g, '_');
      fileName = file.name;
      storageName = `comic-${safeScope}-${safeOutcome}-${stamp}.${extMatch[1]}`;
      isPdf = extMatch[1] === 'pdf';

      const buffer = Buffer.from(await file.arrayBuffer());
      const { error: uploadErr } = await supabase.storage
        .from('worksheets')
        .upload(storageName, buffer, {
          contentType: file.type || 'application/octet-stream',
          upsert: true,
        });
      if (uploadErr) {
        return NextResponse.json({ error: 'Upload failed: ' + uploadErr.message }, { status: 500 });
      }
    }

    const { data: existingRow } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', scopeKey)
      .eq('paper_tab', 'outcome_comics')
      .maybeSingle();

    const existing =
      existingRow?.payload && typeof existingRow.payload === 'object'
        ? (existingRow.payload as Record<string, unknown>)
        : {};

    const comicEntry = {
      title: title || fileName.replace(/\.[^.]+$/, ''),
      storageName,
      isPdf,
      uploadedAt: new Date().toISOString(),
    };

    const { error: saveErr } = await supabase.from('portal_state').upsert(
      {
        scope_key: scopeKey,
        paper_tab: 'outcome_comics',
        payload: { ...existing, [outcomeId]: comicEntry, updated_at: new Date().toISOString() },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'scope_key,paper_tab' }
    );

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, comic: comicEntry });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Comic upload failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}