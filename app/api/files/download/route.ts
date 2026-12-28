import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getMimeType(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'application/octet-stream';
}

export async function GET(req: NextRequest) {
  const rawFile = req.nextUrl.searchParams.get('file') || '';
  const safeName = path.basename(rawFile);
  const downloadName = path.basename(req.nextUrl.searchParams.get('name') || safeName);
  const forceDownload = req.nextUrl.searchParams.get('download') === '1';

  if (!safeName) {
    return NextResponse.json({ error: 'Filename is required' }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: blob, error } = await supabase.storage
    .from('worksheets')
    .download(safeName);

  if (error || !blob) {
    return NextResponse.json(
      { error: 'File not found in storage: ' + (error?.message || safeName) },
      { status: 404 }
    );
  }

  const bytes = Buffer.from(await blob.arrayBuffer());
  const contentType = getMimeType(safeName);
  const disposition = forceDownload
    ? `attachment; filename="${downloadName}"`
    : `inline; filename="${downloadName}"`;

  return new NextResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Content-Disposition': disposition,
      'Cache-Control': 'public, max-age=86400',
    },
  });
}