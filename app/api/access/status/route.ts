import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

const TRIAL_SECONDS = 3600;

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

    if (!token) {
      return NextResponse.json({
        authenticated: false,
        allowed: true,
        status: 'guest',
        remainingSeconds: TRIAL_SECONDS,
        trialEndsAt: null,
        paidUntil: null,
      });
    }

    const admin = createAdminClient();
    const { data: userData, error: userError } = await admin.auth.getUser(token);
    if (userError || !userData.user) {
      return NextResponse.json(
        { authenticated: false, allowed: false, status: 'invalid_session', remainingSeconds: 0 },
        { status: 401 }
      );
    }

    const user = userData.user;
    const { data: existing, error: selectError } = await admin
      .from('user_access')
      .select('user_id, email, trial_started_at, trial_ends_at, paid_until, active_plan')
      .eq('user_id', user.id)
      .maybeSingle();

    if (selectError) {
      return NextResponse.json({ error: selectError.message }, { status: 500 });
    }

    let row = existing;
    if (!row) {
      const now = new Date();
      const trialEnds = new Date(now.getTime() + TRIAL_SECONDS * 1000);
      const { data: inserted, error: insertError } = await admin
        .from('user_access')
        .insert({
          user_id: user.id,
          email: user.email ?? null,
          trial_started_at: now.toISOString(),
          trial_ends_at: trialEnds.toISOString(),
          updated_at: now.toISOString(),
        })
        .select('user_id, email, trial_started_at, trial_ends_at, paid_until, active_plan')
        .single();

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
      row = inserted;
    }

    const nowMs = Date.now();
    const trialEndsMs = new Date(row.trial_ends_at).getTime();
    const paidUntilMs = row.paid_until ? new Date(row.paid_until).getTime() : 0;
    const effectiveEndMs = Math.max(trialEndsMs, paidUntilMs);
    const remainingSeconds = Math.max(0, Math.floor((effectiveEndMs - nowMs) / 1000));
    const status =
      paidUntilMs > nowMs ? 'paid' : trialEndsMs > nowMs ? 'trial' : 'expired';

    return NextResponse.json({
      authenticated: true,
      email: user.email ?? null,
      allowed: remainingSeconds > 0,
      status,
      remainingSeconds,
      trialEndsAt: row.trial_ends_at,
      paidUntil: row.paid_until,
      activePlan: row.active_plan ?? null,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}