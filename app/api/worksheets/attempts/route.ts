import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

type GradeKey = 'got_it' | 'partial' | 'review';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

async function getAuthUser(req: NextRequest) {
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  const admin = getAdminClient();
  if (!admin) return null;
  const { data, error } = await admin.auth.getUser(token);
  if (error || !data?.user) return null;
  return data.user;
}

export async function GET(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ attempts: {} });
    const scopeKey = String(req.nextUrl.searchParams.get('scopeKey') || '').trim();
    if (!scopeKey) return NextResponse.json({ attempts: {} });

    const admin = getAdminClient();
    if (!admin) return NextResponse.json({ error: 'Server config missing' }, { status: 503 });

    const userScope = `user:${user.id}:${scopeKey}`;
    const { data, error } = await admin
      .from('portal_state')
      .select('payload')
      .eq('scope_key', userScope)
      .eq('paper_tab', 'html_attempts')
      .maybeSingle();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    const attempts = data?.payload && typeof data.payload === 'object' ? data.payload : {};
    return NextResponse.json({ attempts });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load attempts' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getAuthUser(req);
    if (!user) return NextResponse.json({ error: 'Please sign in to save your score.' }, { status: 401 });

    const body = await req.json().catch(() => null);
    const scopeKey = String(body?.scopeKey || '').trim();
    const lessonId = String(body?.lessonId || '').trim();
    const grade = String(body?.grade || '').trim() as GradeKey;
    const typedNotes = String(body?.typedNotes || '').slice(0, 8000);
    const feedback = String(body?.feedback || '').slice(0, 2000);
    const title = String(body?.title || '').slice(0, 200);
    const topicLabel = String(body?.topicLabel || '').slice(0, 200);

    if (!scopeKey || !lessonId || !['got_it', 'partial', 'review'].includes(grade)) {
      return NextResponse.json({ error: 'Invalid attempt payload.' }, { status: 400 });
    }

    const admin = getAdminClient();
    if (!admin) return NextResponse.json({ error: 'Server config missing' }, { status: 503 });

    const userScope = `user:${user.id}:${scopeKey}`;
    const { data: existingRow } = await admin
      .from('portal_state')
      .select('payload')
      .eq('scope_key', userScope)
      .eq('paper_tab', 'html_attempts')
      .maybeSingle();

    const existing =
      existingRow?.payload && typeof existingRow.payload === 'object'
        ? (existingRow.payload as Record<string, unknown>)
        : {};

    const scorePct = grade === 'got_it' ? 100 : grade === 'partial' ? 50 : 0;
    const entry = {
      lessonId,
      title,
      topicLabel,
      grade,
      scorePct,
      typedNotes,
      feedback,
      updatedAt: new Date().toISOString(),
    };

    const nextPayload = { ...existing, [lessonId]: entry };
    const { error: saveErr } = await admin.from('portal_state').upsert(
      { scope_key: userScope, paper_tab: 'html_attempts', payload: nextPayload },
      { onConflict: 'scope_key,paper_tab' }
    );

    if (saveErr) return NextResponse.json({ error: saveErr.message }, { status: 500 });
    return NextResponse.json({ ok: true, entry });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save attempt' },
      { status: 500 }
    );
  }
}