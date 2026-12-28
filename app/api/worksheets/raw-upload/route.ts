import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const MAX_PDF_BYTES = 25 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const qpFile = form.get('qpFile');
    const msFile = form.get('msFile');
    const paperKey = String(form.get('paperKey') || '').trim();
    const subtopic = String(form.get('subtopic') || 'ALL').trim() || 'ALL';
    const title = String(form.get('title') || '').trim();

    if (!(qpFile instanceof File)) {
      return NextResponse.json({ error: 'Question Paper PDF is required.' }, { status: 400 });
    }
    if (qpFile.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: 'Question Paper PDF must be 25 MB or smaller.' }, { status: 400 });
    }
    if (msFile instanceof File && msFile.size > MAX_PDF_BYTES) {
      return NextResponse.json({ error: 'Mark Scheme PDF must be 25 MB or smaller.' }, { status: 400 });
    }
    if (!paperKey) {
      return NextResponse.json({ error: 'paperKey is required.' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    await supabase.storage.createBucket('worksheets', { public: false }).catch(() => null);

    const stamp = Date.now();
    const safeKey = paperKey.replace(/[^a-zA-Z0-9_-]/g, '_');
    const qpStorageName = `${safeKey}-qp-${stamp}.pdf`;
    const qpBuffer = Buffer.from(await qpFile.arrayBuffer());

    const { error: qpErr } = await supabase.storage
      .from('worksheets')
      .upload(qpStorageName, qpBuffer, { contentType: 'application/pdf', upsert: true });

    if (qpErr) {
      return NextResponse.json({ error: 'Failed to upload Question Paper: ' + qpErr.message }, { status: 500 });
    }

    let msStorageName = '';
    let msFileName = '';
    if (msFile instanceof File && msFile.size > 0) {
      msStorageName = `${safeKey}-ms-${stamp}.pdf`;
      msFileName = msFile.name;
      const msBuffer = Buffer.from(await msFile.arrayBuffer());
      const { error: msErr } = await supabase.storage
        .from('worksheets')
        .upload(msStorageName, msBuffer, { contentType: 'application/pdf', upsert: true });

      if (msErr) {
        return NextResponse.json({ error: 'Failed to upload Mark Scheme: ' + msErr.message }, { status: 500 });
      }
    }

    const { data: existingRow } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', paperKey)
      .eq('paper_tab', 'raw_pdfs')
      .maybeSingle();

    const existingList = Array.isArray(existingRow?.payload?.items)
      ? existingRow!.payload!.items
      : [];

    const newEntry = {
      id: `${paperKey}:raw-${stamp}`,
      subtopic,
      title: title || qpFile.name.replace(/\.pdf$/i, ''),
      qpFileName: qpFile.name,
      qpStorageName,
      msFileName,
      msStorageName,
      createdAt: new Date().toISOString(),
    };

    const nextItems = [newEntry, ...existingList];

    const { error: saveErr } = await supabase.from('portal_state').upsert(
      {
        scope_key: paperKey,
        paper_tab: 'raw_pdfs',
        payload: { items: nextItems },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'scope_key,paper_tab' }
    );

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, item: newEntry, items: nextItems });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Raw PDF upload failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}