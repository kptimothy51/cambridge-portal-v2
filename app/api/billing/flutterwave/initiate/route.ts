import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/server';
import { getBillingPlan } from '@/lib/billing-plans';

export async function POST(req: NextRequest) {
  try {
    const flwSecret = process.env.FLW_SECRET_KEY?.trim();
    if (!flwSecret) {
      return NextResponse.json(
        { error: 'Flutterwave is not configured yet (missing FLW_SECRET_KEY).' },
        { status: 503 }
      );
    }

    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    if (!token) {
      return NextResponse.json({ error: 'Please sign in before paying.' }, { status: 401 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const userClient = createClient(supabaseUrl, anonKey);
    const { data: userRes, error: authErr } = await userClient.auth.getUser(token);
    if (authErr || !userRes?.user) {
      return NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    const plan = getBillingPlan(String(body?.planCode || ''));
    if (!plan) {
      return NextResponse.json({ error: 'Invalid revision pass selected.' }, { status: 400 });
    }

    const txRef = `CME-FLW-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const admin = createAdminClient();
    const { error: insertErr } = await admin.from('payment_orders').insert({
      user_id: userRes.user.id,
      user_email: userRes.user.email || '',
      plan_code: plan.code,
      amount_usd: plan.amountUsd,
      seconds_granted: plan.durationSeconds,
      provider: 'flutterwave',
      network: 'MTN MoMo / Airtel / Card',
      sender_phone: '',
      transaction_ref: txRef,
      status: 'pending',
    });
    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/+$/, '');
    const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + flwSecret,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount: plan.amountUsd,
        currency: 'USD',
        redirect_url: `${siteUrl}/portal?payment=success&provider=flutterwave&tx_ref=${encodeURIComponent(txRef)}`,
        payment_options: 'card,mobilemoneyuganda',
        customer: {
          email: userRes.user.email || '',
          name: (userRes.user.email || 'Learner').split('@')[0],
        },
        customizations: {
          title: 'Cambridge Made Easy',
          description: `${plan.label} (${plan.durationLabel})`,
        },
      }),
    });

    const flwData = await flwRes.json().catch(() => ({}));
    if (!flwRes.ok || flwData?.status !== 'success' || !flwData?.data?.link) {
      return NextResponse.json(
        { error: flwData?.message || 'Could not start Flutterwave checkout.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true, txRef, link: flwData.data.link });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Flutterwave initiation failed.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}