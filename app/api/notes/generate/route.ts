import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

const MAX_PDF_BYTES = 12 * 1024 * 1024;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';

export interface GeneratedLesson {
  steps: Array<{ label: string; body: string }>;
  mindmap?: {
    centralIdea: string;
    overview: string;
    branches: Array<{
      from: string;
      to: string;
      insight: string;
    }>;
  } | null;
  comic?: Array<{
    panel: number;
    speaker: string;
    caption: string;
    visualCue: string;
  }>;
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
    mindmap: {
      type: 'OBJECT',
      properties: {
        centralIdea: { type: 'STRING' },
        overview: { type: 'STRING' },
        branches: {
          type: 'ARRAY',
          items: {
            type: 'OBJECT',
            properties: {
              from: { type: 'STRING' },
              to: { type: 'STRING' },
              insight: { type: 'STRING' },
            },
            required: ['from', 'to', 'insight'],
          },
        },
      },
      required: ['centralIdea', 'overview', 'branches'],
    },
    comic: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          panel: { type: 'INTEGER' },
          speaker: { type: 'STRING' },
          caption: { type: 'STRING' },
          visualCue: { type: 'STRING' },
        },
        required: ['panel', 'speaker', 'caption', 'visualCue'],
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
  required: ['steps', 'mindmap', 'comic', 'quickCheck'],
};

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
    'Use ONLY the attached PDF notes to build an engaging, web-native interactive lesson for this Cambridge learning outcome:',
    outcomeText || outcomeId,
    '1. steps: Return 3-4 clear, bite-sized interactive note cards (1-2 sentences each) covering key definitions, rules, or formulas from the PDF.',
    '2. mindmap: Return a centralIdea, a 1-sentence overview, and 3-5 directional branches (from -> to -> insight) showing how concepts connect from what to what.',
    '3. comic: Return a 4-panel educational comic strip (panels 1 to 4) where a Cambridge Tutor and Student discuss the concept, solve a mini-example, and spotlight a common exam trap from the notes. Include speaker, dialogue caption, and a brief visualCue.',
    '4. quickCheck: Return 3 multiple-choice Quick Check questions with 4 options each derived strictly from the attached notes.',
    '5. sorter: Return a 4-item two-bucket tap-to-place sorter when the topic fits a comparison (otherwise null).',
  ].join('\n');

  const candidateModels = Array.from(
    new Set([GEMINI_MODEL, 'gemini-3.5-flash', 'gemini-2.5-flash', 'gemini-2.5-flash-lite'])
  );

  let geminiJson: any = null;
  let lastStatus = 500;
  let lastErrText = '';

  for (const modelName of candidateModels) {
    const modelUrl =
      'https://googleapis.com' + modelName +
      ':generateContent';

    for (let attempt = 1; attempt <= 2; attempt++) {
      const res = await fetch(modelUrl, {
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

      if (res.ok) {
        geminiJson = await res.json();
        break;
      }

      lastStatus = res.status;
      lastErrText = await res.text();
      if (res.status === 503 || res.status === 429) {
        await new Promise((r) => setTimeout(r, attempt * 1500));
        continue;
      }
      break;
    }

    if (geminiJson) break;
  }

  if (!geminiJson) {
    return NextResponse.json(
      { error: 'Gemini request failed (' + lastStatus + '): ' + lastErrText },
      { status: 502 }
    );
  }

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