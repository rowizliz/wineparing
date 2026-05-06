import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const country = searchParams.get('country');
  const pairingOnly = searchParams.get('pairing') === 'true';
  const search = searchParams.get('q');

  const where: Record<string, unknown> = { isActive: true };
  if (type && type !== 'all') where.type = type;
  if (country && country !== 'all') where.country = country;
  if (pairingOnly) where.isPairingWine = true;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { grapes: { hasSome: [search] } },
      { region: { contains: search, mode: 'insensitive' } },
    ];
  }

  const wines = await prisma.wine.findMany({
    where,
    orderBy: [{ sortOrder: 'asc' }, { price: 'asc' }],
  });

  return NextResponse.json(wines);
}
