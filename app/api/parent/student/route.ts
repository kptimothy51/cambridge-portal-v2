import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/server';

interface MasteryRow {
  scope_key: string;
  syllabus_code: string;
  mastered: number;
  partial: number;
  tracked: number;
  updated_at: string | null;
}

function summarizePayload(payload: unknown): { mastered: number; partial: number; tracked: number } {
  let mastered = 0;
  let partial = 0;

  const inspectValue = (key: string, val: unknown) => {
    if (key.endsWith('__partial')) {
      if (val === true || val === 'partial' || val === 'PARTIAL') partial += 1;
      return;
    }
    if (val === true || val === 'mastered' || val === 'MASTERED') mastered += 1;
    else if (val === 'partial' || val === 'PARTIAL') partial += 1;
  };

  if (Array.isArray(payload)) {
    for (const item of payload) {
      if (typeof item === 'string') {
        if (item.endsWith('__partial')) partial += 1;
        else mastered += 1;
      }
    }
  } else if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    const candidate =
      (obj.checked as Record<string, unknown> | undefined) ||
      (obj.mastery as Record<string, unknown> | undefined) ||
      (obj.outcomes as Record<string, unknown> | undefined) ||
      obj;

    if (Array.isArray(candidate)) {
      for (const item of candidate) {
        if (typeof item === 'string') {
          if (item.endsWith('__partial')) partial += 1;
          else mastered += 1;
        }
      }
    } else if (candidate && typeof candidate === 'object') {
      for (const [k, v] of Object.entries(candidate)) {
        if (k === 'updated_at' || k === 'version') continue;
        inspectValue(k, v);
      }
    }
  }

  return { mastered, partial, tracked: mastered + partial };
}

export async function GET(req: NextRequest) {
  const email = (req.nextUrl.searchParams.get('email') ?? '').trim().toLowerCase();
  if (!email) {
    return NextResponse.json({ error: 'Please enter a learner email address.' }, { status: 400 });
  }

  try {
    const admin = createAdminClient();

    const { data: student, error: studentErr } = await admin
      .from('user_access')
      .select('user_id, email, active_plan, trial_ends_at, paid_until, updated_at')
      .ilike('email', email)
      .maybeSingle();

    if (studentErr) {
      return NextResponse.json({ error: studentErr.message }, { status: 500 });
    }

    if (!student) {
      return NextResponse.json(
        { error: `No learner account found for "${email}".` },
        { status: 404 }
      );
    }

    const { data: rows, error: stateErr } = await admin
      .from('portal_state')
      .select('scope_key, payload, updated_at')
      .eq('paper_tab', 'syllabus_lo');

    if (stateErr) {
      return NextResponse.json({ error: stateErr.message }, { status: 500 });
    }

    const allRows = rows ?? [];
    const userScoped = allRows.filter(
      (r) => r.scope_key.includes(student.user_id) || r.scope_key.toLowerCase().includes(email)
    );
    const chosenRows = userScoped.length > 0 ? userScoped : allRows;

    const perSyllabus: MasteryRow[] = chosenRows
      .map((r) => {
        const stats = summarizePayload(r.payload);
        const parts = String(r.scope_key).split(':');
        const syllabusCode = parts[parts.length - 1] || r.scope_key;
        return {
          scope_key: r.scope_key,
          syllabus_code: syllabusCode,
          mastered: stats.mastered,
          partial: stats.partial,
          tracked: stats.tracked,
          updated_at: r.updated_at ?? null,
        };
      })
      .sort((a, b) => a.syllabus_code.localeCompare(b.syllabus_code));

    const totalMastered = perSyllabus.reduce((acc, s) => acc + s.mastered, 0);
    const totalPartial = perSyllabus.reduce((acc, s) => acc + s.partial, 0);

    return NextResponse.json({
      student: {
        email: student.email,
        active_plan: student.active_plan ?? 'Free Trial',
        updated_at: student.updated_at ?? null,
      },
      summary: {
        mastered: totalMastered,
        partial: totalPartial,
        syllabuses_with_progress: perSyllabus.filter((s) => s.tracked > 0).length,
      },
      scoped_per_user: userScoped.length > 0,
      perSyllabus,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}