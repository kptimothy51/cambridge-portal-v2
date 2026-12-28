export interface WrappedEmailPayload {
  to: string[];
  subject: string;
  badge: string;
  headline: string;
  subheadline: string;
  stats: Array<{ label: string; value: string }>;
  strengths?: string[];
  focusAreas?: string[];
  ctaLabel?: string;
  ctaUrl?: string;
}

export async function sendWrappedEmail(
  payload: WrappedEmailPayload
): Promise<{ ok: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const recipients = Array.from(
    new Set(
      payload.to
        .map((e) => e.trim().toLowerCase())
        .filter((e) => e.includes('@'))
    )
  );

  if (!apiKey || recipients.length === 0) {
    return { ok: false, error: 'Missing RESEND_API_KEY or valid recipient' };
  }

  const fromAddress =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    'Cambridge Made Easy <onboarding@resend.dev>';
  const portalUrl =
    payload.ctaUrl || 'https://vercel.app';
  const ctaLabel = payload.ctaLabel || 'Open My Revision Portal';

  const statsHtml = payload.stats
    .map(
      (s) =>
        `<td style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;text-align:center;">
          <div style="font-size:11px;text-transform:uppercase;letter-spacing:0.06em;color:#64748b;font-weight:700;">${s.label}</div>
          <div style="font-size:20px;font-weight:800;color:#4f46e5;margin-top:4px;">${s.value}</div>
        </td>`
    )
    .join('<td style="width:8px;"></td>');

  const strengthsHtml =
    payload.strengths && payload.strengths.length > 0
      ? `<div style="margin-top:16px;padding:14px;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#065f46;margin-bottom:6px;">Top Strengths Unlocked</div>
          <ul style="margin:0;padding-left:18px;color:#064e3b;font-size:13.6px;">
            ${payload.strengths
              .slice(0, 4)
              .map((item) => `<li style="margin-bottom:4px;">${item}</li>`)
              .join('')}
          </ul>
        </div>`
      : '';

  const focusHtml =
    payload.focusAreas && payload.focusAreas.length > 0
      ? `<div style="margin-top:12px;padding:14px;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#92400e;margin-bottom:6px;">Next Priority Focus</div>
          <ul style="margin:0;padding-left:18px;color:#78350f;font-size:13.6px;">
            ${payload.focusAreas
              .slice(0, 4)
              .map((item) => `<li style="margin-bottom:4px;">${item}</li>`)
              .join('')}
          </ul>
        </div>`
      : '';

  const html = `
  <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;background:#f1f5f9;padding:24px 12px;">
    <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;">
      <div style="background:linear-gradient(135deg,#312e81 0%,#4f46e5 100%);padding:26px 24px;color:#ffffff;">
        <span style="display:inline-block;background:rgba(255,255,255,0.18);padding:4px 10px;border-radius:999px;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;">
          ${payload.badge}
        </span>
        <h1 style="margin:12px 0 6px;font-size:22px;line-height:1.25;font-weight:800;">
          ${payload.headline}
        </h1>
        <p style="margin:0;font-size:14px;color:#e0e7ff;line-height:1.5;">
          ${payload.subheadline}
        </p>
      </div>

      <div style="padding:22px 24px;">
        <table role="presentation" style="width:100%;border-collapse:collapse;">
          <tr>${statsHtml}</tr>
        </table>

        ${strengthsHtml}
        ${focusHtml}

        <div style="margin-top:22px;text-align:center;">
          <a href="${portalUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:999px;">
            ${ctaLabel}
          </a>
        </div>

        <p style="margin-top:20px;font-size:12px;color:#64748b;text-align:center;">
          Cambridge Made Easy &middot; Personalised Science &amp; Maths Revision Snapshot
        </p>
      </div>
    </div>
  </div>`;

  const res = await fetch('https://resend.com', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: 'Bearer ' + apiKey,
    },
    body: JSON.stringify({
      from: fromAddress,
      to: recipients,
      subject: payload.subject,
      html,
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    return { ok: false, error: errText };
  }

  return { ok: true };
}