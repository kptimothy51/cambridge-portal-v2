import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getBillingPlan } from '@/lib/billing-plans';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData, error: userErr } = await supabaseAdmin.auth.getUser(token);
    if (userErr || !userData?.user) {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    const body = await req.json();
    const { planCode, network, payerName, phoneNumber, transactionRef } = body;

    const plan = getBillingPlan(String(planCode || ''));
    if (!plan) {
      return NextResponse.json({ error: 'Invalid pass selected' }, { status: 400 });
    }

    const cleanRef = String(transactionRef || '').trim();
    const cleanPhone = String(phoneNumber || '').trim();
    const cleanName = String(payerName || '').trim();

    if (!cleanRef || cleanRef.length < 4) {
      return NextResponse.json(
        { error: 'Please enter the Transaction ID / Bank Reference from your receipt.' },
        { status: 400 }
      );
    }

    const { data: existing } = await supabaseAdmin
      .from('payment_orders')
      .select('id, status')
      .eq('transaction_ref', cleanRef)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { error: 'This Transaction ID has already been submitted.' },
        { status: 409 }
      );
    }

    const { data: order, error: insertErr } = await supabaseAdmin
      .from('payment_orders')
      .insert({
        user_id: userData.user.id,
        user_email: userData.user.email || '',
        plan_code: plan.code,
        amount_usd: plan.amountUsd,
        seconds_granted: plan.durationSeconds,
        provider: 'manual_payment',
        network: String(network || 'MTN MoMo'),
        sender_phone: cleanName ? cleanName + ' (' + cleanPhone + ')' : cleanPhone,
        transaction_ref: cleanRef,
        status: 'pending',
      })
      .select()
      .single();

    if (insertErr) {
      return NextResponse.json({ error: insertErr.message }, { status: 500 });
    }

    return NextResponse.json({
      ok: true,
      mode: 'manual',
      orderId: order.id,
      planLabel: plan.label,
      message:
        'Payment submitted! Your ' +
        plan.label +
        ' will unlock as soon as Transaction ID ' +
        cleanRef +
        ' is verified.',
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Checkout failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}