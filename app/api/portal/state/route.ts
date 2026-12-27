import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function GET(req: NextRequest) {
  const scopeKey = req.nextUrl.searchParams.get('scope_key')?.trim();
  const paperTab =
    req.nextUrl.searchParams.get('paper_tab')?.trim() || 'syllabus_lo';

  if (!scopeKey) {
    return NextResponse.json(
      { error: 'Missing scope_key query parameter' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('portal_state')
    .select('payload, updated_at')
    .eq('scope_key', scopeKey)
    .eq('paper_tab', paperTab)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    scope_key: scopeKey,
    paper_tab: paperTab,
    payload: data?.payload ?? null,
    updated_at: data?.updated_at ?? null,
  });
}


async function checkWriteAccess(req: Request): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const authHeader = req.headers.get('authorization') ?? '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) {
    if (process.env.ENFORCE_AUTH_ON_PORTAL_WRITE === 'true') {
      return { ok: false, status: 401, error: 'Please sign in to save changes.' };
    }
    return { ok: true };
  }
  const admin = createAdminClient();
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) {
    return { ok: false, status: 401, error: 'Invalid session. Please sign in again.' };
  }
  const { data: access } = await admin
    .from('user_access')
    .select('trial_ends_at, paid_until')
    .eq('user_id', userData.user.id)
    .maybeSingle();
  if (!access) return { ok: true };
  const nowMs = Date.now();
  const trialMs = access.trial_ends_at ? new Date(access.trial_ends_at).getTime() : 0;
  const paidMs = access.paid_until ? new Date(access.paid_until).getTime() : 0;
  if (nowMs >= Math.max(trialMs, paidMs)) {
    return {
      ok: false,
      status: 402,
      error: 'Your trial or pass has expired. Choose a time pass to keep saving progress.',
    };
  }
  return { ok: true };
}
export async function POST(req: NextRequest) {
  const accessCheck = await checkWriteAccess(req);
  if (!accessCheck.ok) {
    return NextResponse.json({ error: accessCheck.error }, { status: accessCheck.status });
  }

  let body: {
    scope_key?: string;
    paper_tab?: string;
    payload?: unknown;
  };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const scopeKey = body.scope_key?.trim();
  const paperTab = body.paper_tab?.trim() || 'syllabus_lo';

  if (!scopeKey || body.payload === undefined) {
    return NextResponse.json(
      { error: 'scope_key and payload are required' },
      { status: 400 }
    );
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from('portal_state')
    .upsert(
      {
        scope_key: scopeKey,
        paper_tab: paperTab,
        payload: body.payload,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'scope_key,paper_tab' }
    )
    .select('updated_at')
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    ok: true,
    scope_key: scopeKey,
    paper_tab: paperTab,
    updated_at: data.updated_at,
  });
}
