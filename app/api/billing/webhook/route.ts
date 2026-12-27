import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  try {
    const expectedHash = process.env.FLW_WEBHOOK_HASH ?? '';
    const sentHash = req.headers.get('verif-hash') ?? '';
    if (!expectedHash || sentHash !== expectedHash) {
      return NextResponse.json({ error: 'Unauthorized webhook' }, { status: 401 });
    }

    const payload = (await req.json()) as {
      data?: {
        id?: number | string;
        tx_ref?: string;
        status?: string;
        amount?: number;
        currency?: string;
      };
    };

    const txRef = payload.data?.tx_ref ?? '';
    const paymentStatus = String(payload.data?.status ?? '').toLowerCase();
    const providerId = payload.data?.id ? String(payload.data.id) : '';

    if (!txRef || paymentStatus !== 'successful') {
      return NextResponse.json({ received: true });
    }

    const admin = createAdminClient();
    const { data: order, error: orderError } = await admin
      .from('payment_orders')
      .select('tx_ref, user_id, plan_code, duration_seconds, amount_usd, status')
      .eq('tx_ref', txRef)
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.status === 'paid') {
      return NextResponse.json({ received: true, alreadyProcessed: true });
    }

    const now = new Date();
    const { data: accessRow } = await admin
      .from('user_access')
      .select('paid_until')
      .eq('user_id', order.user_id)
      .maybeSingle();

    const currentPaidMs = accessRow?.paid_until
      ? new Date(accessRow.paid_until).getTime()
      : 0;
    const baseMs = Math.max(now.getTime(), currentPaidMs);
    const nextPaidUntil = new Date(baseMs + order.duration_seconds * 1000).toISOString();

    const { error: accessError } = await admin.from('user_access').upsert(
      {
        user_id: order.user_id,
        paid_until: nextPaidUntil,
        active_plan: order.plan_code,
        updated_at: now.toISOString(),
      },
      { onConflict: 'user_id' }
    );

    if (accessError) {
      return NextResponse.json({ error: accessError.message }, { status: 500 });
    }

    await admin
      .from('payment_orders')
      .update({
        status: 'paid',
        provider_ref: providerId || 'flw_webhook',
        paid_at: now.toISOString(),
      })
      .eq('tx_ref', txRef);

    return NextResponse.json({ received: true, paidUntil: nextPaidUntil });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}