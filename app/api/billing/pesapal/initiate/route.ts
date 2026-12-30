import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { createAdminClient } from '@/lib/supabase/server';
import { getBillingPlan } from '@/lib/billing-plans';
import { getPesapalBaseUrl, getPesapalToken } from '@/lib/pesapal';

export async function POST(req: NextRequest) {
  try {
    const ipnId = process.env.PESAPAL_IPN_ID?.trim();
    if (!ipnId) {
      return NextResponse.json(
        { error: 'Pesapal IPN ID is missing (set PESAPAL_IPN_ID in Vercel env vars).' },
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

    const txRef = `CME-PSP-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const admin = createAdminClient();
    const { error: insertErr } = await admin.from('payment_orders').insert({
      user_id: userRes.user.id,
      user_email: userRes.user.email || '',
      plan_code: plan.code,
      amount_usd: plan.amountUsd,
      seconds_granted: plan.durationSeconds,
      provider: 'pesapal',
      network: 'Pesapal (MTN / Airtel / Card)',
      sender_phone: '',
      transaction_ref: txRef,
      status: 'pending',
    });
    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    const pesapalToken = await getPesapalToken();
    const base = getPesapalBaseUrl();
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin).replace(/\/+$/, '');

    const orderRes = await fetch(`${base}/api/Transactions/SubmitOrderRequest`, {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + pesapalToken,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        id: txRef,
        currency: 'USD',
        amount: plan.amountUsd,
        description: `Cambridge Made Easy - ${plan.label}`,
        callback_url: `${siteUrl}/portal?payment=success&provider=pesapal&tx_ref=${encodeURIComponent(txRef)}`,
        notification_id: ipnId,
        billing_address: {
          email_address: userRes.user.email || '',
          first_name: (userRes.user.email || 'Learner').split('@')[0],
          country_code: 'UG',
        },
      }),
    });

    const orderData = await orderRes.json().catch(() => ({}));
    if (!orderRes.ok || !orderData?.redirect_url) {
      return NextResponse.json(
        { error: orderData?.error?.message || 'Could not start Pesapal checkout.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      txRef,
      orderTrackingId: orderData.order_tracking_id,
      redirectUrl: orderData.redirect_url,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Pesapal initiation failed.';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}