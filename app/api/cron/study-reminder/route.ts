import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

function firstNameFromEmail(email: string): string {
  const local = (email.split('@')[0] || 'Learner').replace(/[._-]+/g, ' ').trim();
  const word = local.split(/\s+/)[0] || 'Learner';
  const cleaned = word.replace(/[^a-zA-Z]/g, '');
  if (!cleaned) return 'Learner';
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
}

export async function GET(req: NextRequest) {
  try {
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = req.headers.get('authorization') || '';
    if (!cronSecret || authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const resendKey = process.env.RESEND_API_KEY?.trim();
    const fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || 'onboarding@resend.dev';
    const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://cambridge-portal-v2.vercel.app').replace(/\/+$/, '');
    const dryRun = req.nextUrl.searchParams.get('dryRun') === '1';

    if (!resendKey && !dryRun) {
      return NextResponse.json({ error: 'RESEND_API_KEY is missing.' }, { status: 503 });
    }

    const admin = createAdminClient();
    const { data: rows, error } = await admin
      .from('user_access')
      .select('user_id, email, active_plan, paid_until, trial_ends_at, updated_at')
      .not('email', 'is', null)
      .order('updated_at', { ascending: false })
      .limit(50);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const recipients = (rows || []).filter(
      (r) => typeof r.email === 'string' && r.email.includes('@')
    );

    if (dryRun) {
      return NextResponse.json({
        ok: true,
        dryRun: true,
        count: recipients.length,
        sample: recipients.slice(0, 5).map((r) => ({
          email: r.email,
          subject: `${firstNameFromEmail(r.email!)}, do a quick lesson today!`,
        })),
      });
    }

    let sent = 0;
    let failed = 0;

    for (const r of recipients) {
      const email = String(r.email).trim();
      const name = firstNameFromEmail(email);
      const subject = `${name}, do a quick lesson today!`;
      const html = `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 520px; margin: 0 auto; padding: 24px; color: #0f172a;">
          <p style="font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: #4f46e5; margin: 0 0 8px;">Cambridge Made Easy</p>
          <h2 style="font-size: 20px; margin: 0 0 10px;">${name}, do a quick 10-minute lesson!</h2>
          <p style="font-size: 14px; line-height: 1.55; color: #475569; margin: 0 0 18px;">
            Small daily wins beat last-minute cramming. Open your Confidence Heatmap, clear just 1 weak outcome today, and keep your study streak alive.
          </p>
          <a href="${siteUrl}/portal" style="display: inline-block; background: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 8px;">
            Start a Quick Lesson →
          </a>
          <p style="font-size: 12px; color: #94a3b8; margin-top: 24px;">
            You received this reminder because you registered at Cambridge Made Easy.
          </p>
        </div>
      `;

      try {
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${resendKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from: fromEmail,
            to: [email],
            subject,
            html,
          }),
        });
        if (res.ok) sent += 1;
        else failed += 1;
      } catch {
        failed += 1;
      }
    }

    return NextResponse.json({ ok: true, sent, failed, total: recipients.length });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Cron reminder failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}