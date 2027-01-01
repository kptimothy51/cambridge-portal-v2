import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  try {
    const scopeKey = String(req.nextUrl.searchParams.get('scopeKey') || '').trim();
    if (!scopeKey) {
      return NextResponse.json({ items: [] });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json({ error: 'Supabase credentials missing.' }, { status: 503 });
    }

    const supabase = createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
    const { data, error } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', scopeKey)
      .eq('paper_tab', 'html_library')
      .maybeSingle();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const payload = data?.payload as { items?: unknown[] } | null;
    const items = Array.isArray(payload?.items) ? payload.items : [];
    return NextResponse.json({ items });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to load HTML library.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}