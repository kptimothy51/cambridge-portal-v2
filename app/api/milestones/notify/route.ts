import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { sendWrappedEmail } from '@/lib/wrapped-email';

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const authHeader = req.headers.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: userData } = await supabase.auth.getUser(token);
    const user = userData?.user;
    if (!user?.email) {
      return NextResponse.json({ error: 'Invalid user session' }, { status: 401 });
    }

    const body = await req.json();
    const {
      kind,
      milestoneKey,
      subjectTitle,
      percent,
      masteredCount,
      totalCount,
      strengths,
      focusAreas,
      parentEmail,
    } = body;

    let ccEmail = String(parentEmail || '').trim();
    const prefKey = `user:${user.id}:prefs`;
    const { data: prefRow } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', prefKey)
      .eq('paper_tab', 'profile')
      .maybeSingle();

    const savedPrefs = (prefRow?.payload || {}) as {
      parentEmail?: string;
      sentMilestones?: string[];
    };

    if (!ccEmail && savedPrefs.parentEmail) {
      ccEmail = savedPrefs.parentEmail;
    }

    if (kind === 'save_parent_email') {
      await supabase.from('portal_state').upsert(
        {
          scope_key: prefKey,
          paper_tab: 'profile',
          payload: { ...savedPrefs, parentEmail: ccEmail },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'scope_key,paper_tab' }
      );
      return NextResponse.json({ ok: true, parentEmail: ccEmail });
    }

    const sentList = Array.isArray(savedPrefs.sentMilestones) ? savedPrefs.sentMilestones : [];
    if (milestoneKey && sentList.includes(String(milestoneKey))) {
      return NextResponse.json({ ok: true, skipped: 'Already sent' });
    }

    const recipients = [user.email, ...(ccEmail ? [ccEmail] : [])];

    if (kind === 'worksheet_completed') {
      const result = await sendWrappedEmail({
        to: recipients,
        subject: `Worksheet Wrapped: ${subjectTitle} (${percent}% Score)`,
        badge: 'Worksheet Mastery Digest',
        headline: `Nice work on ${subjectTitle}!`,
        subheadline: 'Here is your instant performance snapshot and priority revision focus.',
        stats: [
          { label: 'Score', value: `${percent}%` },
          { label: 'Correct', value: `${masteredCount}/${totalCount}` },
          { label: 'Status', value: Number(percent) >= 75 ? 'Exam Ready' : 'Keep Pushing' },
        ],
        strengths: Array.isArray(strengths) ? strengths : [],
        focusAreas: Array.isArray(focusAreas) ? focusAreas : [],
        ctaLabel: 'Review Full Mark Scheme',
      });

      if (result.ok && milestoneKey) {
        await supabase.from('portal_state').upsert(
          {
            scope_key: prefKey,
            paper_tab: 'profile',
            payload: { ...savedPrefs, sentMilestones: [...sentList, String(milestoneKey)] },
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'scope_key,paper_tab' }
        );
      }

      return NextResponse.json({ ok: result.ok, error: result.error });
    }

    const pct = Number(percent || 0);
    const badge = pct >= 100 ? '100% Exam-Ready Certificate' : `${pct}% Syllabus Wrapped`;

    const result = await sendWrappedEmail({
      to: recipients,
      subject: `${badge}: ${subjectTitle}`,
      badge,
      headline:
        pct >= 100
          ? `You mastered 100% of ${subjectTitle}!`
          : `You just hit ${pct}% mastery in ${subjectTitle}!`,
      subheadline:
        'Your personalised Cambridge Study Wrapped summary tracks what you have conquered and what to tackle next.',
      stats: [
        { label: 'Readiness', value: `${pct}%` },
        { label: 'Outcomes Mastered', value: `${masteredCount}/${totalCount}` },
        { label: 'Next Target', value: pct >= 100 ? 'Past Papers' : `${Math.min(100, pct + 25)}%` },
      ],
      strengths: Array.isArray(strengths) ? strengths : [],
      focusAreas: Array.isArray(focusAreas) ? focusAreas : [],
      ctaLabel: 'Continue Revising Now',
    });

    if (result.ok && milestoneKey) {
      await supabase.from('portal_state').upsert(
        {
          scope_key: prefKey,
          paper_tab: 'profile',
          payload: { ...savedPrefs, sentMilestones: [...sentList, String(milestoneKey)] },
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'scope_key,paper_tab' }
      );
    }

    return NextResponse.json({ ok: result.ok, error: result.error });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Notification failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}