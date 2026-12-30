import { NextRequest, NextResponse } from 'next/server';
import { fulfillPaymentOrder } from '@/lib/billing-fulfill';

const FLW_VERIFY_URL = 'https://api.flutterwave.com/v3/transactions/verify_by_reference';

export async function GET(req: NextRequest) {
  try {
    const txRef = (req.nextUrl.searchParams.get('tx_ref') ?? '').trim();
    if (!txRef) {
      return NextResponse.json({ error: 'Missing tx_ref parameter.' }, { status: 400 });
    }

    const flwSecret = process.env.FLW_SECRET_KEY ?? '';
    if (!flwSecret) {
      return NextResponse.json({ error: 'FLW_SECRET_KEY is not configured.' }, { status: 503 });
    }

    const res = await fetch(FLW_VERIFY_URL + '?tx_ref=' + encodeURIComponent(txRef), {
      headers: { Authorization: 'Bearer ' + flwSecret },
      cache: 'no-store',
    });

    const body = await res.json().catch(() => null);
    if (!res.ok || !body || body.status !== 'success' || !body.data) {
      return NextResponse.json(
        { error: body?.message ?? 'Could not verify transaction with Flutterwave.' },
        { status: 400 }
      );
    }

    const tx = body.data;
    if (String(tx.status ?? '').toLowerCase() !== 'successful') {
      return NextResponse.json(
        { ok: false, status: String(tx.status ?? 'pending'), error: 'Payment not completed yet.' },
        { status: 402 }
      );
    }

    const rawAmount = Number(tx.amount);
    const paidAmount = Number.isFinite(rawAmount) && rawAmount > 0 ? rawAmount : undefined;
    const paidCurrency = tx.currency ? String(tx.currency) : undefined;

    const result = await fulfillPaymentOrder({
      txRef,
      providerRef: tx.id ? String(tx.id) : 'flw_verify',
      providerName: 'flutterwave',
      paidAmount,
      paidCurrency,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error ?? 'Failed to fulfill payment order.' },
        { status: result.status ?? 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      status: 'paid',
      alreadyProcessed: Boolean(result.alreadyProcessed),
      planCode: result.planCode,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Verification error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}