import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const MAX_COMIC_BYTES = 20 * 1024 * 1024;

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData();
    const file = form.get('comicFile');
    const scopeKey = String(form.get('scopeKey') || '').trim();
    const outcomeId = String(form.get('outcomeId') || '').trim();
    const title = String(form.get('title') || '').trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Comic file (PDF or Image) is required.' }, { status: 400 });
    }
    if (file.size > MAX_COMIC_BYTES) {
      return NextResponse.json({ error: 'Comic file must be 20 MB or smaller.' }, { status: 400 });
    }
    if (!scopeKey || !outcomeId) {
      return NextResponse.json({ error: 'scopeKey and outcomeId are required.' }, { status: 400 });
    }

    const extMatch = file.name.toLowerCase().match(/\.(pdf|png|jpg|jpeg|webp)$/);
    if (!extMatch) {
      return NextResponse.json(
        { error: 'Supported formats: PDF, PNG, JPG, or WebP.' },
        { status: 400 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );
    await supabase.storage.createBucket('worksheets', { public: false }).catch(() => null);

    const stamp = Date.now();
    const safeScope = scopeKey.replace(/[^a-zA-Z0-9_-]/g, '_');
    const safeOutcome = outcomeId.replace(/[^a-zA-Z0-9_-]/g, '_');
    const storageName = `comic-${safeScope}-${safeOutcome}-${stamp}.${extMatch[1]}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadErr } = await supabase.storage
      .from('worksheets')
      .upload(storageName, buffer, {
        contentType: file.type || 'application/octet-stream',
        upsert: true,
      });

    if (uploadErr) {
      return NextResponse.json({ error: 'Upload failed: ' + uploadErr.message }, { status: 500 });
    }

    const { data: existingRow } = await supabase
      .from('portal_state')
      .select('payload')
      .eq('scope_key', scopeKey)
      .eq('paper_tab', 'outcome_comics')
      .maybeSingle();

    const existing =
      existingRow?.payload && typeof existingRow.payload === 'object'
        ? (existingRow.payload as Record<string, unknown>)
        : {};

    const comicEntry = {
      title: title || file.name.replace(/\.[^.]+$/, ''),
      fileName: file.name,
      storageName,
      isPdf: extMatch[1] === 'pdf',
      uploadedAt: new Date().toISOString(),
    };

    const { error: saveErr } = await supabase.from('portal_state').upsert(
      {
        scope_key: scopeKey,
        paper_tab: 'outcome_comics',
        payload: { ...existing, [outcomeId]: comicEntry },
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'scope_key,paper_tab' }
    );

    if (saveErr) {
      return NextResponse.json({ error: saveErr.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, comic: comicEntry });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Comic upload failed';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}