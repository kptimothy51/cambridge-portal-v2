import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function checkPin(req: NextRequest) {
  const pin = req.headers.get('x-admin-pin') || '';
  const expected = process.env.ADMIN_PIN || 'VISU2026';
  return pin === expected;
}

export async function GET(req: NextRequest) {
  if (!checkPin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from('payment_orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ orders: data || [] });
}

export async function POST(req: NextRequest) {
  if (!checkPin(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { orderId, action } = await req.json();
  if (!orderId || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }

  const { data: order, error: fetchErr } = await supabaseAdmin
    .from('payment_orders')
    .select('*')
    .eq('id', orderId)
    .single();

  if (fetchErr || !order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 });
  }

  if (order.status !== 'pending') {
    return NextResponse.json({ error: `Order already ${order.status}` }, { status: 400 });
  }

  if (action === 'reject') {
    await supabaseAdmin
      .from('payment_orders')
      .update({ status: 'rejected' })
      .eq('id', orderId);
    return NextResponse.json({ ok: true, status: 'rejected' });
  }

  const { data: access } = await supabaseAdmin
    .from('user_access')
    .select('*')
    .eq('user_id', order.user_id)
    .maybeSingle();

  const now = Date.now();
  const trialMs = access?.trial_ends_at ? new Date(access.trial_ends_at).getTime() : 0;
  const paidMs = access?.paid_until ? new Date(access.paid_until).getTime() : 0;
  const baseTime = Math.max(now, trialMs, paidMs);
  const newPaidUntil = new Date(
    baseTime + Number(order.seconds_granted || 0) * 1000
  ).toISOString();

  await supabaseAdmin.from('user_access').upsert(
    {
      user_id: order.user_id,
      email: order.user_email || access?.email || null,
      trial_ends_at: access?.trial_ends_at || new Date(now).toISOString(),
      paid_until: newPaidUntil,
      active_plan: order.plan_code || 'paid_pass',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  await supabaseAdmin
    .from('payment_orders')
    .update({ status: 'paid', approved_at: new Date().toISOString() })
    .eq('id', orderId);

  return NextResponse.json({ ok: true, status: 'paid', paid_until: newPaidUntil });
}