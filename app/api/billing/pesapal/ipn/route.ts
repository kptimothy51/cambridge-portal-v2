import { NextRequest, NextResponse } from 'next/server';
import { getPesapalBaseUrl, getPesapalToken } from '@/lib/pesapal';
import { fulfillPaymentOrder } from '@/lib/billing-fulfill';

async function handleIpn(orderTrackingId: string, merchantRef: string) {
  if (!orderTrackingId) {
    return NextResponse.json({ status: 400, message: 'Missing OrderTrackingId' }, { status: 400 });
  }

  const token = await getPesapalToken();
  const base = getPesapalBaseUrl();
  const statusRes = await fetch(
    `${base}/api/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
    {
      headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' },
      cache: 'no-store',
    }
  );
  const statusData = await statusRes.json().catch(() => ({}));

  const txRef = String(statusData?.merchant_reference || merchantRef || '').trim();
  const isCompleted = Number(statusData?.status_code) === 1;

  if (isCompleted && txRef) {
    await fulfillPaymentOrder({
      txRef,
      providerRef: orderTrackingId,
      providerName: 'pesapal',
      paidAmount: typeof statusData?.amount === 'number' ? statusData.amount : undefined,
      paidCurrency: typeof statusData?.currency === 'string' ? statusData.currency : undefined,
    });
  }

  return NextResponse.json({
    orderNotificationType: 'IPNCHANGE',
    orderTrackingId,
    orderMerchantReference: txRef,
    status: 200,
  });
}

export async function GET(req: NextRequest) {
  try {
    const trackingId = String(req.nextUrl.searchParams.get('OrderTrackingId') || '').trim();
    const merchantRef = String(req.nextUrl.searchParams.get('OrderMerchantReference') || '').trim();
    return await handleIpn(trackingId, merchantRef);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Pesapal IPN error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const trackingId = String(body?.OrderTrackingId || body?.orderTrackingId || '').trim();
    const merchantRef = String(body?.OrderMerchantReference || body?.orderMerchantReference || '').trim();
    return await handleIpn(trackingId, merchantRef);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Pesapal IPN error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}