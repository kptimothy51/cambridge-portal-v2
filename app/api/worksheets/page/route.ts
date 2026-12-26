import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';

export async function GET(req: NextRequest) {
  const rawFile = req.nextUrl.searchParams.get('file') || '';
  const safeName = path.basename(rawFile);

  if (!safeName || !safeName.toLowerCase().endsWith('.pdf')) {
    return NextResponse.json({ error: 'Invalid PDF filename' }, { status: 400 });
  }

  const startParam = Number(req.nextUrl.searchParams.get('page') || 1);
  const endParam = Number(req.nextUrl.searchParams.get('endPage') || startParam);

  const filePath = path.join(process.cwd(), 'public', 'worksheets', safeName);
  let sourceBytes: Buffer;
  try {
    sourceBytes = await readFile(filePath);
  } catch {
    return NextResponse.json({ error: 'PDF not found' }, { status: 404 });
  }

  const sourceDoc = await PDFDocument.load(sourceBytes, {
    ignoreEncryption: true,
  });
  const totalPages = sourceDoc.getPageCount();
  const start = Math.min(totalPages, Math.max(1, Math.floor(startParam) || 1));
  const end = Math.min(
    totalPages,
    Math.max(start, Math.floor(endParam) || start)
  );

  const pageIndices: number[] = [];
  for (let p = start; p <= end; p++) {
    pageIndices.push(p - 1);
  }

  const slicedDoc = await PDFDocument.create();
  const copiedPages = await slicedDoc.copyPages(sourceDoc, pageIndices);
  for (const page of copiedPages) {
    slicedDoc.addPage(page);
  }

  const outputBytes = await slicedDoc.save();
  return new NextResponse(Buffer.from(outputBytes), {
    status: 200,
    headers: {
      'Content-Type': 'application/pdf',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
