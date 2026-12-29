import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function isSafeStorageName(name: string): boolean {
  return (
    Boolean(name) &&
    !name.includes('..') &&
    !name.includes('/') &&
    !name.includes('\\') &&
    /\.(html|htm)$/i.test(name)
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const scopeKey = String(body?.scopeKey || '').trim();
    const outcomeId = String(body?.outcomeId || '').trim();
    const title = String(body?.title || '').trim();
    const fileName = String(body?.fileName || '').trim();
    const storageName = String(body?.storageName || '').trim();

    if (!scopeKey || !outcomeId) {
      return NextResponse.json({ error: 'scopeKey and outcomeId are required.' }, { status: 400 });
    }
    if (!isSafeStorageName(storageName)) {
      return NextResponse.json({ error: 'A valid .html or .htm upload is required.' }, { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Supabase environment variables are missing.' }, { status: 500 });
    }
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data: existingRow } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', scopeKey)
      .eq('paper_tab', 'outcome_html')
      .maybeSingle();

    const existing =
      existingRow?.payload && typeof existingRow.payload === 'object'
        ? (existingRow.payload as Record<string, unknown>)
        : {};

    const entry = {
      title: title || fileName.replace(/\.(html|htm)$/i, '') || 'Interactive Lesson',
      storageName,
      uploadedAt: new Date().toISOString(),
    };

    const { error: saveErr } = await supabase.from('portal_state').upsert(
      {
        scope_key: scopeKey,
        paper_tab: 'outcome_html',
        payload: { ...existing, [outcomeId]: entry, updated_at: new Date().toISOString() },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'scope_key,paper_tab' }
    );

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, htmlLesson: entry });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'HTML upload failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}