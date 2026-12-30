import { NextRequest, NextResponse } from 'next/server';
import { fulfillPaymentOrder } from '@/lib/billing-fulfill';

export async function POST(req: NextRequest) {
  try {
    const expectedHash = process.env.FLW_WEBHOOK_HASH ?? '';
    const sentHash = req.headers.get('verif-hash') ?? '';
    if (!expectedHash || sentHash !== expectedHash) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await req.json().catch(() => null);
    if (!payload || typeof payload !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
    }

    const txRef = String(payload.data?.tx_ref ?? '').trim();
    const paymentStatus = String(payload.data?.status ?? '').toLowerCase();
    const providerId = payload.data?.id ? String(payload.data.id) : 'flw_webhook';

    if (!txRef || paymentStatus !== 'successful') {
      return NextResponse.json({ received: true });
    }

    const rawAmount = Number(payload.data?.amount);
    const paidAmount = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : undefined;
    const paidCurrency = payload.data?.currency ? String(payload.data.currency) : undefined;

    const result = await fulfillPaymentOrder({
      txRef,
      providerRef: providerId,
      providerName: 'flutterwave',
      paidAmount,
      paidCurrency,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error ?? 'Failed to fulfill payment order' },
        { status: result.status ?? 500 }
      );
    }

    return NextResponse.json({
      received: true,
      ok: true,
      alreadyProcessed: Boolean(result.alreadyProcessed),
      planCode: result.planCode,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Webhook error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}