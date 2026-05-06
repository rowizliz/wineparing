import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET() {
  const restaurants = await prisma.restaurant.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
  });
  return NextResponse.json(restaurants);
}
