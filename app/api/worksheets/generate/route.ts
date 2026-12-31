export const maxDuration = 60;
import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { createClient } from '@supabase/supabase-js';

const MAX_PDF_BYTES = 20 * 1024 * 1024;
const MAX_PDF_PAGES = 15;
const PAGES_PER_BATCH = 3;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
const GEMINI_FALLBACK_MODELS = [
  'gemini-3.5-flash-lite',
  GEMINI_MODEL,
  'gemini-3.8-flash',
  'gemini-helium',
].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

async function fetchGeminiWithFallback(baseUrl: string, init: RequestInit): Promise<Response> {
  const retryStatuses = new Set([404, 429, 500, 502, 503, 504]);
  let lastRes: Response | null = null;
  let lastErr: unknown = null;

  for (let i = 0; i < GEMINI_FALLBACK_MODELS.length; i++) {
    const model = GEMINI_FALLBACK_MODELS[i];
    const candidateUrl = baseUrl.replace(/\/models\/[^:]+:/, '/models/' + model + ':');

    try {
      const res = await fetch(candidateUrl, {
        ...init,
        signal: AbortSignal.timeout(20000),
      });
      if (res.ok) return res;
      lastRes = res;

      if (!retryStatuses.has(res.status)) {
        return res;
      }
      if (i < GEMINI_FALLBACK_MODELS.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 250));
      }
    } catch (err) {
      lastErr = err;
    }
  }

  if (lastRes) return lastRes;
  throw lastErr instanceof Error ? lastErr : new Error('All Gemini models timed out.');
}

export interface WorksheetQuestion {
  id: string;
  number: string;
  pageNumber: number;
  pdfUrl?: string;
  hasDiagram: boolean;
  type: 'mcq' | 'structured';
  marks: number;
  prompt: string;
  options: string[];
  answer: string;
  markScheme: string[];
}

const WORKSHEET_SCHEMA = {
  type: 'OBJECT',
  properties: {
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          number: { type: 'STRING' },
          pageNumber: { type: 'INTEGER' },
          hasDiagram: { type: 'BOOLEAN' },
          type: { type: 'STRING', enum: ['mcq', 'structured'] },
          marks: { type: 'INTEGER' },
          prompt: { type: 'STRING' },
          options: { type: 'ARRAY', items: { type: 'STRING' } },
          answer: { type: 'STRING' },
          markScheme: { type: 'ARRAY', items: { type: 'STRING' } },
        },
        required: [
          'number',
          'pageNumber',
          'hasDiagram',
          'type',
          'marks',
          'prompt',
          'options',
          'answer',
          'markScheme',
        ],
      },
    },
  },
  required: ['questions'],
};

async function extractPageRange(params: {
  geminiUrl: string;
  apiKey: string;
  sourceDoc: PDFDocument;
  startPage: number;
  endPage: number;
}): Promise<Array<Omit<WorksheetQuestion, 'id'>>> {
  const indices: number[] = [];
  for (let p = params.startPage; p <= params.endPage; p++) {
    indices.push(p - 1);
  }

  const batchDoc = await PDFDocument.create();
  const copied = await batchDoc.copyPages(params.sourceDoc, indices);
  for (const page of copied) {
    batchDoc.addPage(page);
  }

  const batchBase64 = Buffer.from(await batchDoc.save()).toString('base64');
  const batchCount = indices.length;

  const prompt = [
    'This attached PDF contains exactly ' + batchCount + ' pages.',
    'Extract EVERY question and sub-part in exact order without skipping or merging sub-parts.',
    'Set pageNumber to 1, 2, or ' +
      batchCount +
      ' matching which page inside THIS attached ' +
      batchCount +
      '-page PDF shows that question or its diagram.',
    'Set hasDiagram to true whenever the question uses a diagram, circuit, graph, table, map, apparatus drawing, or image.',
    'For multiple-choice questions set type to "mcq" and list all 4 options (use [] for "structured").',
    'Include the final answer and split markScheme into one clear marking line per mark where possible.',
  ].join('\n');

  const res = await fetchGeminiWithFallback(params.geminiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': params.apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: 'application/pdf',
                data: batchBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0,
        maxOutputTokens: 16384,
        responseMimeType: 'application/json',
        responseSchema: WORKSHEET_SCHEMA,
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(
      'Gemini failed on pages ' +
        params.startPage +
        '-' +
        params.endPage +
        ' (' +
        res.status +
        '): ' +
        errText
    );
  }

  const json = await res.json();
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof rawText !== 'string') {
    return [];
  }

  const parsed = JSON.parse(rawText) as {
    questions?: Array<Omit<WorksheetQuestion, 'id'>>;
  };
  const items = Array.isArray(parsed.questions) ? parsed.questions : [];

  return items.map((item) => {
    const localPage = Math.min(
      batchCount,
      Math.max(1, Math.floor(Number(item.pageNumber) || 1))
    );
    return {
      ...item,
      pageNumber: params.startPage + localPage - 1,
    };
  });
}

function promptWords(text: string): Set<string> {
  const cleaned = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);
  return new Set(cleaned);
}

function areSimilarPrompts(a: Set<string>, b: Set<string>): boolean {
  if (a.size === 0 || b.size === 0) return false;
  let shared = 0;
  for (const word of a) {
    if (b.has(word)) shared += 1;
  }
  const union = a.size + b.size - shared;
  return union > 0 && shared / union >= 0.78;
}

function capSimilarAtTwo(
  items: Array<Omit<WorksheetQuestion, 'id'>>
): Array<Omit<WorksheetQuestion, 'id'>> {
  const groups: Array<{ words: Set<string>; count: number }> = [];
  const kept: Array<Omit<WorksheetQuestion, 'id'>> = [];

  for (const item of items) {
    const words = promptWords(item.prompt || '');
    const match = groups.find((g) => areSimilarPrompts(g.words, words));
    if (match) {
      if (match.count >= 2) continue;
      match.count += 1;
      kept.push(item);
    } else {
      groups.push({ words, count: 1 });
      kept.push(item);
    }
  }
  return kept;
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is missing from environment variables' },
      { status: 500 }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: 'Expected multipart form data' },
      { status: 400 }
    );
  }

  const file = form.get('file');
  const paperKey = String(form.get('paperKey') || '').trim();

  if (!(file instanceof File)) {
    return NextResponse.json({ error: 'PDF file is required' }, { status: 400 });
  }
  if (
    file.type !== 'application/pdf' &&
    !file.name.toLowerCase().endsWith('.pdf')
  ) {
    return NextResponse.json(
      { error: 'Only PDF files are supported' },
      { status: 400 }
    );
  }
  if (file.size > MAX_PDF_BYTES) {
    return NextResponse.json(
      { error: 'PDF must be 20 MB or smaller' },
      { status: 400 }
    );
  }
  if (!paperKey) {
    return NextResponse.json(
      { error: 'paperKey is required' },
      { status: 400 }
    );
  }

  const pdfBuffer = Buffer.from(await file.arrayBuffer());
  const sourceDoc = await PDFDocument.load(pdfBuffer, {
    ignoreEncryption: true,
  });
  const totalPages = sourceDoc.getPageCount();

  if (totalPages > MAX_PDF_PAGES) {
    return NextResponse.json(
      {
        error:
          'This PDF has ' +
          totalPages +
          ' pages. Split topical booklets into parts of ' +
          MAX_PDF_PAGES +
          ' pages or fewer.',
      },
      { status: 400 }
    );
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
  await supabase.storage.createBucket('worksheets', { public: false }).catch(() => null);
  const stamp = Date.now();
  const safeKey = paperKey.replace(/[^a-zA-Z0-9_-]/g, '_');
  const savedFileName = safeKey + '-' + stamp + '.pdf';

  const { error: uploadError } = await supabase.storage
    .from('worksheets')
    .upload(savedFileName, pdfBuffer, {
      contentType: 'application/pdf',
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json(
      { error: 'Failed to upload PDF to storage: ' + uploadError.message },
      { status: 500 }
    );
  }

  const pdfUrl = '/worksheets/' + savedFileName;

  const geminiHost = ['generativelanguage', 'googleapis', 'com'].join('.');
  const geminiPath = [
    '/v1beta/models/',
    GEMINI_MODEL,
    ':generateContent',
  ].join('');
  const geminiUrl = 'https://' + geminiHost + geminiPath;

  const collected: Array<Omit<WorksheetQuestion, 'id'>> = [];
  const seen = new Set<string>();

  try {
    for (let start = 1; start <= totalPages; start += PAGES_PER_BATCH) {
      const end = Math.min(totalPages, start + PAGES_PER_BATCH - 1);
      const batch = await extractPageRange({
        geminiUrl,
        apiKey,
        sourceDoc,
        startPage: start,
        endPage: end,
      });

      for (const item of batch) {
        const dedupeKey =
          String(item.number || '').trim().toLowerCase() +
          '::' +
          String(item.prompt || '').trim().slice(0, 60).toLowerCase();
        if (!item.prompt || seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);
        collected.push(item);
      }
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Failed while extracting PDF pages';
    return NextResponse.json({ error: message }, { status: 502 });
  }
  const filtered = capSimilarAtTwo(collected);

  const newQuestions: WorksheetQuestion[] = filtered.map((q, i) => ({
    id: paperKey + ':ws-' + stamp + '-' + i,
    number: q.number || String(i + 1),
    pageNumber: Math.min(totalPages, Math.max(1, Number(q.pageNumber) || 1)),
    pdfUrl,
    hasDiagram: Boolean(q.hasDiagram),
    type: q.type === 'mcq' ? 'mcq' : 'structured',
    marks: Math.max(1, Number(q.marks) || 1),
    prompt: q.prompt || '',
    options: Array.isArray(q.options) ? q.options : [],
    answer: q.answer || '',
    markScheme: Array.isArray(q.markScheme) ? q.markScheme : [],
  }));

  const { error: saveError } = await supabase.from('portal_state').upsert(
    {
      scope_key: paperKey,
      paper_tab: 'worksheets',
      payload: { questions: newQuestions, fileName: file.name, pdfUrl, totalPages },
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'scope_key,paper_tab' }
  );

  if (saveError) {
    return NextResponse.json({ error: saveError.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    questions: newQuestions,
    fileName: file.name,
    pdfUrl,
    totalPages,
  });
}