import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getBillingPlan } from '@/lib/billing-plans';
import { createAdminClient } from '@/lib/supabase/server';

const FLW_PAYMENTS_URL = ['https:/', 'https://flutterwave.com', 'v3', 'payments'].join('/');

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') ?? '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return NextResponse.json({ error: 'Please sign in first.' }, { status: 401 });
    }

    const admin = createAdminClient();
    const { data: userData, error: userError } = await admin.auth.getUser(token);
    if (userError || !userData.user) {
      return NextResponse.json({ error: 'Invalid session. Sign in again.' }, { status: 401 });
    }

    const body = (await req.json()) as { planCode?: string };
    const plan = getBillingPlan(String(body.planCode ?? ''));
    if (!plan) {
      return NextResponse.json({ error: 'Unknown pass selected.' }, { status: 400 });
    }

    const user = userData.user;
    const txRef = 'cp_' + plan.code + '_' + Date.now() + '_' + crypto.randomBytes(4).toString('hex');

    const { error: orderError } = await admin.from('payment_orders').insert({
      tx_ref: txRef,
      user_id: user.id,
      plan_code: plan.code,
      duration_seconds: plan.durationSeconds,
      amount_usd: plan.amountUsd,
      status: 'pending',
    });

    if (orderError) {
      return NextResponse.json({ error: orderError.message }, { status: 500 });
    }

    const flwSecret = process.env.FLW_SECRET_KEY ?? '';
    if (flwSecret) {
      const origin = req.nextUrl.origin;
      const flwRes = await fetch(FLW_PAYMENTS_URL, {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + flwSecret,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tx_ref: txRef,
          amount: plan.amountUsd,
          currency: 'USD',
          redirect_url: origin + '/portal?tx_ref=' + encodeURIComponent(txRef),
          payment_options: 'card,mobilemoneyuganda',
          customer: {
            email: user.email ?? 'learner@example.com',
          },
          customizations: {
            title: 'Cambridge Made Easy — ' + plan.label,
            description: plan.durationLabel + ' full portal access',
          },
        }),
      });

      const flwJson = (await flwRes.json()) as {
        status?: string;
        message?: string;
        data?: { link?: string };
      };

      if (!flwRes.ok || flwJson.status !== 'success' || !flwJson.data?.link) {
        return NextResponse.json(
          { error: flwJson.message ?? 'Could not start payment checkout.' },
          { status: 502 }
        );
      }

      return NextResponse.json({
        mode: 'redirect',
        txRef,
        checkoutUrl: flwJson.data.link,
      });
    }

    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Payment gateway key (FLW_SECRET_KEY) is not configured yet.' },
        { status: 503 }
      );
    }

    const now = new Date();
    const { data: currentAccess } = await admin
      .from('user_access')
      .select('paid_until')
      .eq('user_id', user.id)
      .maybeSingle();

    const currentPaidMs = currentAccess?.paid_until
      ? new Date(currentAccess.paid_until).getTime()
      : 0;
    const baseMs = Math.max(now.getTime(), currentPaidMs);
    const nextPaidUntil = new Date(baseMs + plan.durationSeconds * 1000).toISOString();

    const { error: upsertError } = await admin.from('user_access').upsert(
      {
        user_id: user.id,
        email: user.email ?? null,
        paid_until: nextPaidUntil,
        active_plan: plan.code,
        updated_at: now.toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (upsertError) {
      return NextResponse.json({ error: upsertError.message }, { status: 500 });
    }

    await admin
      .from('payment_orders')
      .update({ status: 'paid', provider_ref: 'local_dev', paid_at: now.toISOString() })
      .eq('tx_ref', txRef);

    return NextResponse.json({
      mode: 'activated_dev',
      txRef,
      paidUntil: nextPaidUntil,
      planLabel: plan.label,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}