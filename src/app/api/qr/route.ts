import { NextResponse } from 'next/server';
import { generateRestaurantQR } from '@/lib/qr-generator';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');
  const table = searchParams.get('table');

  if (!slug) {
    return NextResponse.json({ error: 'slug is required' }, { status: 400 });
  }

  const qrDataUrl = await generateRestaurantQR(
    slug,
    table ? parseInt(table) : undefined
  );

  return NextResponse.json({ qr: qrDataUrl, slug, table });
}
