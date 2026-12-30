import { createAdminClient } from '@/lib/supabase/server';
import { getBillingPlan } from '@/lib/billing-plans';

export interface FulfillParams {
  txRef: string;
  providerRef: string;
  providerName: 'flutterwave' | 'pesapal';
  paidAmount?: number;
  paidCurrency?: string;
}

export interface FulfillResult {
  ok: boolean;
  alreadyProcessed?: boolean;
  paidUntil?: string;
  planCode?: string;
  error?: string;
  status?: number;
}

export async function fulfillPaymentOrder(params: FulfillParams): Promise<FulfillResult> {
  const admin = createAdminClient();
  const txRef = params.txRef.trim();
  if (!txRef) {
    return { ok: false, error: 'Missing transaction reference.', status: 400 };
  }

  // Match transaction_ref (checkout schema) cleanly
  const { data: order, error: orderErr } = await admin
    .from('payment_orders')
    .select('id, user_id, plan_code, amount_usd, seconds_granted, status, transaction_ref')
    .eq('transaction_ref', txRef)
    .maybeSingle();

  if (orderErr || !order) {
    return { ok: false, error: 'Order not found for reference: ' + txRef, status: 404 };
  }

  if (order.status === 'paid') {
    return { ok: true, alreadyProcessed: true, planCode: order.plan_code };
  }

  const plan = getBillingPlan(String(order.plan_code || ''));
  const expectedUsd = Number(order.amount_usd || plan?.amountUsd || 0);
  if (
    params.paidCurrency?.toUpperCase() === 'USD' &&
    typeof params.paidAmount === 'number' &&
    expectedUsd > 0 &&
    params.paidAmount + 0.01 < expectedUsd
  ) {
    return { ok: false, error: 'Paid amount is lower than required plan price.', status: 400 };
  }

  const secondsGranted = Number(order.seconds_granted || plan?.durationSeconds || 0);
  if (secondsGranted <= 0) {
    return { ok: false, error: 'Invalid plan duration.', status: 400 };
  }

  // Atomic idempotency guard: only transition pending -> paid once
  const now = new Date();
  const { data: updatedOrder, error: updErr } = await admin
    .from('payment_orders')
    .update({
      status: 'paid',
      provider: params.providerName,
      provider_ref: params.providerRef || params.providerName,
      paid_at: now.toISOString(),
    })
    .eq('id', order.id)
    .neq('status', 'paid')
    .select('id')
    .maybeSingle();

  if (updErr) {
    return { ok: false, error: updErr.message, status: 500 };
  }
  if (!updatedOrder) {
    return { ok: true, alreadyProcessed: true, planCode: order.plan_code };
  }

  // Extend user_access.paid_until
  const { data: accessRow } = await admin
    .from('user_access')
    .select('paid_until')
    .eq('user_id', order.user_id)
    .maybeSingle();

  const currentPaidMs = accessRow?.paid_until ? new Date(accessRow.paid_until).getTime() : 0;
  const baseMs = Math.max(now.getTime(), currentPaidMs);
  const nextPaidUntil = new Date(baseMs + secondsGranted * 1000).toISOString();

  const { error: accessErr } = await admin.from('user_access').upsert(
    {
      user_id: order.user_id,
      paid_until: nextPaidUntil,
      active_plan: order.plan_code,
      updated_at: now.toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (accessErr) {
    return { ok: false, error: accessErr.message, status: 500 };
  }

  return {
    ok: true,
    paidUntil: nextPaidUntil,
    planCode: order.plan_code,
  };
}