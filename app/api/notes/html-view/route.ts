import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: NextRequest) {
  try {
    const file = String(req.nextUrl.searchParams.get('file') || '').trim();
    if (!file || file.includes('..') || file.includes('/') || file.includes('\\') || !/\.(html|htm)$/i.test(file)) {
      return new NextResponse('Invalid HTML file', { status: 400 });
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!supabaseUrl || !serviceKey) {
      return new NextResponse('Storage not configured', { status: 500 });
    }
    const supabase = createClient(supabaseUrl, serviceKey);

    const { data, error } = await supabase.storage.from('worksheets').download(file);
    if (error || !data) {
      return new NextResponse('HTML lesson not found', { status: 404 });
    }

    const html = await data.text();
    return new NextResponse(html, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Security-Policy': 'sandbox allow-scripts allow-forms allow-popups',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, max-age=300',
      },
    });
  } catch {
    return new NextResponse('Failed to load HTML lesson', { status: 500 });
  }
}