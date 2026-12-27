import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

const FLW_VERIFY_URL = [
  'https:/',
  'https://flutterwave.com',
  'v3',
  'transactions',
  'verify_by_reference',
].join('/');

export async function GET(req: NextRequest) {
  try {
    const txRef = (req.nextUrl.searchParams.get('tx_ref') ?? '').trim();
    if (!txRef) {
      return NextResponse.json({ error: 'Missing tx_ref parameter.' }, { status: 400 });
    }

    const admin = createAdminClient();
    const { data: order, error: orderError } = await admin
      .from('payment_orders')
      .select('tx_ref, user_id, plan_code, duration_seconds, amount_usd, status')
      .eq('tx_ref', txRef)
      .maybeSingle();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    if (order.status === 'paid') {
      return NextResponse.json({ verified: true, alreadyProcessed: true });
    }

    const flwSecret = process.env.FLW_SECRET_KEY ?? '';
    if (!flwSecret) {
      return NextResponse.json(
        { error: 'FLW_SECRET_KEY is not configured.' },
        { status: 503 }
      );
    }

    const verifyRes = await fetch(
      FLW_VERIFY_URL + '?tx_ref=' + encodeURIComponent(txRef),
      {
        headers: { Authorization: 'Bearer ' + flwSecret },
        cache: 'no-store',
      }
    );

    const verifyJson = (await verifyRes.json()) as {
      status?: string;
      data?: {
        id?: number | string;
        status?: string;
        amount?: number;
        currency?: string;
      };
    };

    const txStatus = String(verifyJson.data?.status ?? '').toLowerCase();
    const paidAmount = Number(verifyJson.data?.amount ?? 0);
    const currency = String(verifyJson.data?.currency ?? '').toUpperCase();

    if (
      !verifyRes.ok ||
      verifyJson.status !== 'success' ||
      txStatus !== 'successful' ||
      currency !== 'USD' ||
      paidAmount < Number(order.amount_usd)
    ) {
      return NextResponse.json({ verified: false, status: txStatus || 'pending' });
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
        provider_ref: verifyJson.data?.id ? String(verifyJson.data.id) : 'flw_verify',
        paid_at: now.toISOString(),
      })
      .eq('tx_ref', txRef);

    return NextResponse.json({ verified: true, paidUntil: nextPaidUntil });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}