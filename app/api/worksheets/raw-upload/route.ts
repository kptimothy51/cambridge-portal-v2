import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const MAX_PDF_BYTES = 50 * 1024 * 1024;

function isSafeStorageName(name: string): boolean {
  return Boolean(name) && !name.includes('..') && !name.includes('/') && !name.includes('\\');
}

export async function POST(req: NextRequest) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: 'Supabase environment variables are missing.' },
        { status: 500 }
      );
    }
    const supabase = createClient(supabaseUrl, serviceKey);
    const stamp = Date.now();

    let paperKey = '';
    let subtopic = 'ALL';
    let title = '';
    let qpFileName = '';
    let qpStorageName = '';
    let msFileName: string | null = null;
    let msStorageName: string | null = null;

    const ct = req.headers.get('content-type') || '';
    if (ct.includes('application/json')) {
      const body = await req.json();
      paperKey = String(body?.paperKey || '').trim();
      subtopic = String(body?.subtopic || 'ALL').trim() || 'ALL';
      title = String(body?.title || '').trim();
      qpFileName = String(body?.qpFileName || '').trim();
      qpStorageName = String(body?.qpStorageName || '').trim();
      msFileName = body?.msFileName ? String(body.msFileName).trim() : null;
      msStorageName = body?.msStorageName ? String(body.msStorageName).trim() : null;

      if (!paperKey) {
        return NextResponse.json({ error: 'paperKey is required.' }, { status: 400 });
      }
      if (!qpFileName || !isSafeStorageName(qpStorageName)) {
        return NextResponse.json({ error: 'Valid Question Paper upload is required.' }, { status: 400 });
      }
      if (msStorageName && !isSafeStorageName(msStorageName)) {
        return NextResponse.json({ error: 'Invalid Mark Scheme storage name.' }, { status: 400 });
      }
    } else {
      const form = await req.formData();
      const qpFile = form.get('qp');
      const msFile = form.get('ms');
      paperKey = String(form.get('paperKey') || '').trim();
      subtopic = String(form.get('subtopic') || 'ALL').trim() || 'ALL';
      title = String(form.get('title') || '').trim();

      if (!(qpFile instanceof File)) {
        return NextResponse.json({ error: 'Question Paper PDF is required.' }, { status: 400 });
      }
      if (qpFile.size > MAX_PDF_BYTES) {
        return NextResponse.json({ error: 'Question Paper PDF must be 50 MB or smaller.' }, { status: 400 });
      }
      if (msFile instanceof File && msFile.size > MAX_PDF_BYTES) {
        return NextResponse.json({ error: 'Mark Scheme PDF must be 50 MB or smaller.' }, { status: 400 });
      }
      if (!paperKey) {
        return NextResponse.json({ error: 'paperKey is required.' }, { status: 400 });
      }

      await supabase.storage
        .createBucket('worksheets', { public: false, fileSizeLimit: MAX_PDF_BYTES })
        .catch(() => null);

      const safeKey = paperKey.replace(/[^a-zA-Z0-9_-]/g, '_');
      qpFileName = qpFile.name;
      qpStorageName = `qp-${safeKey}-${stamp}.pdf`;
      const qpBuffer = Buffer.from(await qpFile.arrayBuffer());
      const { error: qpErr } = await supabase.storage
        .from('worksheets')
        .upload(qpStorageName, qpBuffer, { contentType: 'application/pdf', upsert: true });
      if (qpErr) {
        return NextResponse.json({ error: 'Failed to upload Question Paper: ' + qpErr.message }, { status: 500 });
      }

      if (msFile instanceof File && msFile.size > 0) {
        msFileName = msFile.name;
        msStorageName = `ms-${safeKey}-${stamp}.pdf`;
        const msBuffer = Buffer.from(await msFile.arrayBuffer());
        const { error: msErr } = await supabase.storage
          .from('worksheets')
          .upload(msStorageName, msBuffer, { contentType: 'application/pdf', upsert: true });
        if (msErr) {
          return NextResponse.json({ error: 'Failed to upload Mark Scheme: ' + msErr.message }, { status: 500 });
        }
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
      title: title || qpFileName.replace(/\.pdf$/i, ''),
      qpFileName,
      qpStorageName,
      msFileName,
      msStorageName,
      uploadedAt: new Date().toISOString(),
    };

    const nextItems = [...existingList, newEntry];

    const { error: saveErr } = await supabase.from('portal_state').upsert(
      {
        scope_key: paperKey,
        paper_tab: 'raw_pdfs',
        payload: { items: nextItems, updated_at: new Date().toISOString() },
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