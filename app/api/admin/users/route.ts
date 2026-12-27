import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

function isAuthorized(req: NextRequest): boolean {
  const expected = process.env.ADMIN_PIN ?? 'VISU2026';
  const sent = (req.headers.get('x-admin-pin') ?? '').trim();
  return Boolean(expected) && sent === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized admin PIN.' }, { status: 401 });
  }

  try {
    const admin = createAdminClient();
    const { data, error } = await admin
      .from('user_access')
      .select('user_id, email, trial_started_at, trial_ends_at, paid_until, active_plan, updated_at')
      .order('updated_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ users: data ?? [] });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized admin PIN.' }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      userId?: string;
      action?: 'add_seconds' | 'expire_now' | 'reset_trial';
      seconds?: number;
      planLabel?: string;
    };

    const userId = (body.userId ?? '').trim();
    if (!userId) {
      return NextResponse.json({ error: 'Missing userId.' }, { status: 400 });
    }

    const admin = createAdminClient();
    const now = new Date();
    const { data: current, error: fetchError } = await admin
      .from('user_access')
      .select('trial_ends_at, paid_until')
      .eq('user_id', userId)
      .maybeSingle();

    if (fetchError || !current) {
      return NextResponse.json({ error: 'User access record not found.' }, { status: 404 });
    }

    if (body.action === 'expire_now') {
      const past = new Date(now.getTime() - 1000).toISOString();
      const { error } = await admin
        .from('user_access')
        .update({
          trial_ends_at: past,
          paid_until: past,
          active_plan: 'expired_by_admin',
          updated_at: now.toISOString(),
        })
        .eq('user_id', userId);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    if (body.action === 'reset_trial') {
      const nextTrial = new Date(now.getTime() + 3600 * 1000).toISOString();
      const { error } = await admin
        .from('user_access')
        .update({
          trial_started_at: now.toISOString(),
          trial_ends_at: nextTrial,
          paid_until: null,
          active_plan: 'trial',
          updated_at: now.toISOString(),
        })
        .eq('user_id', userId);

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      return NextResponse.json({ ok: true });
    }

    const addSec = Math.max(60, Math.floor(Number(body.seconds ?? 0)));
    const trialMs = current.trial_ends_at ? new Date(current.trial_ends_at).getTime() : 0;
    const paidMs = current.paid_until ? new Date(current.paid_until).getTime() : 0;
    const baseMs = Math.max(now.getTime(), trialMs, paidMs);
    const nextPaidUntil = new Date(baseMs + addSec * 1000).toISOString();

    const { error } = await admin
      .from('user_access')
      .update({
        paid_until: nextPaidUntil,
        active_plan: body.planLabel ?? 'admin_grant',
        updated_at: now.toISOString(),
      })
      .eq('user_id', userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, paidUntil: nextPaidUntil });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}