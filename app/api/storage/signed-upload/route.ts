import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXT = new Set(['pdf', 'png', 'jpg', 'jpeg', 'webp', 'html', 'htm']);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    const fileName = String(body?.fileName || '').trim();
    const prefixRaw = String(body?.prefix || body?.folder || 'file').trim();
    const fileSize = Number(body?.fileSize || 0);

    if (!fileName) {
      return NextResponse.json({ error: 'fileName is required.' }, { status: 400 });
    }
    if (fileSize > MAX_UPLOAD_BYTES) {
      return NextResponse.json({ error: 'File must be 50 MB or smaller.' }, { status: 400 });
    }

    const extMatch = fileName.toLowerCase().match(/\.([a-z0-9]+)$/);
    const ext = extMatch ? extMatch[1] : '';
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json(
        { error: 'Supported formats: PDF, PNG, JPG, JPEG, WebP, or HTML.' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: 'Supabase environment variables are missing on the server.' },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey);
    await supabase.storage
      .createBucket('worksheets', { public: false, fileSizeLimit: MAX_UPLOAD_BYTES })
      .catch(() => null);
    await supabase.storage
      .updateBucket('worksheets', { public: false, fileSizeLimit: MAX_UPLOAD_BYTES })
      .catch(() => null);

    const safePrefix = prefixRaw.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'file';
    const baseName = fileName
      .replace(/\.[^.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 48) || 'upload';
    const storageName = `${safePrefix}-${Date.now()}-${baseName}.${ext}`;

    const { data, error } = await supabase.storage
      .from('worksheets')
      .createSignedUploadUrl(storageName);

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message || 'Could not create signed upload URL.' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      bucket: 'worksheets',
      path: data.path || storageName,
      storageName: data.path || storageName,
      token: data.token,
      signedUrl: data.signedUrl,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Failed to prepare upload';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}