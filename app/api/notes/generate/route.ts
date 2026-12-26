import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

const MAX_PDF_BYTES = 12 * 1024 * 1024;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export interface GeneratedLesson {
  steps: Array<{ label: string; body: string }>;
  quickCheck: Array<{
    prompt: string;
    options: string[];
    answer: string;
    explanation: string;
  }>;
  sorter: {
    title: string;
    leftBucket: string;
    rightBucket: string;
    items: Array<{ label: string; bucket: 'left' | 'right' }>;
  } | null;
}

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  properties: {
    steps: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          label: { type: 'STRING' },
          body: { type: 'STRING' },
        },
        required: ['label', 'body'],
      },
    },
    quickCheck: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          prompt: { type: 'STRING' },
          options: {
            type: 'ARRAY',
            items: { type: 'STRING' },
          },
          answer: { type: 'STRING' },
          explanation: { type: 'STRING' },
        },
        required: ['prompt', 'options', 'answer', 'explanation'],
      },
    },
    sorter: {
      type: 'OBJECT',
      nullable: true,
      properties: {
        title: { type: 'STRING' },
        leftBucket: { type: 'STRING' },
        rightBucket: { type: 'STRING' },
        items: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              label: { type: 'STRING' },
              bucket: { type: 'STRING', enum: ['left', 'right'] },
            },
            required: ['label', 'bucket'],
          },
        },
      },
      required: ['title', 'leftBucket', 'rightBucket', 'items'],
    },
  },
  required: ['steps', 'quickCheck'],
};

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      { error: 'GEMINI_API_KEY is missing from .env.local' },
      { status: 500 }
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { error: 'Expected multipart form data with a PDF file' },
      { status: 400 }
    );
  }

  const file = form.get('file');
  const scopeKey = String(form.get('scopeKey') || '').trim();
  const outcomeId = String(form.get('outcomeId') || '').trim();
  const outcomeText = String(form.get('outcomeText') || '').trim();
  const shouldSave = String(form.get('save') || 'false') === 'true';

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
      { error: 'PDF must be 12 MB or smaller' },
      { status: 400 }
    );
  }
  if (!scopeKey || !outcomeId) {
    return NextResponse.json(
      { error: 'scopeKey and outcomeId are required' },
      { status: 400 }
    );
  }

  const pdfBase64 = Buffer.from(await file.arrayBuffer()).toString('base64');
  const prompt = [
    'Use only the attached PDF notes to build an interactive lesson for this Cambridge learning outcome:',
    outcomeText || outcomeId,
    'Return 3 short, clear concept steps (1-2 sentences each), 2 multiple-choice Quick Check questions with 4 options each, and one 4-item two-bucket tap-to-place sorter when the topic fits a binary comparison (otherwise null).',
  ].join('\n');

 const geminiHost = ['generativelanguage', 'googleapis', 'com'].join('.');
const geminiPath = ['/v1beta/models/', GEMINI_MODEL, ':generateContent'].join('');
const geminiUrl = 'https://' + geminiHost + geminiPath;




  const geminiRes = await fetch(geminiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: 'application/pdf',
                data: pdfBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  });

  if (!geminiRes.ok) {
    const errText = await geminiRes.text();
    return NextResponse.json(
      { error: 'Gemini request failed (' + geminiRes.status + '): ' + errText },
      { status: 502 }
    );
  }

  const geminiJson = await geminiRes.json();
  const rawText = geminiJson?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (typeof rawText !== 'string') {
    return NextResponse.json(
      { error: 'Model returned an empty response' },
      { status: 502 }
    );
  }

  let lesson: GeneratedLesson;
  try {
    lesson = JSON.parse(rawText) as GeneratedLesson;
  } catch {
    return NextResponse.json(
      { error: 'Model output was not valid JSON' },
      { status: 502 }
    );
  }

  if (shouldSave) {
    const supabase = createAdminClient();
    const { data: existingRow } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', scopeKey)
      .eq('paper_tab', 'generated_lessons')
      .maybeSingle();

    const existing =
      existingRow?.payload && typeof existingRow.payload === 'object'
        ? (existingRow.payload as Record<string, unknown>)
        : {};

    const { error: saveError } = await supabase.from('portal_state').upsert(
      {
        scope_key: scopeKey,
        paper_tab: 'generated_lessons',
        payload: { ...existing, [outcomeId]: lesson },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'scope_key,paper_tab' }
    );

    if (saveError) {
      return NextResponse.json({ error: saveError.message }, { status: 500 });
    }
  }

  return NextResponse.json({
    ok: true,
    scopeKey,
    outcomeId,
    lesson,
  });
}
