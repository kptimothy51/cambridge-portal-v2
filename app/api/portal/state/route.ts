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

export async function POST(req: NextRequest) {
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
