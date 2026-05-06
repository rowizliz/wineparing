import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET all wines
export async function GET() {
  const wines = await prisma.wine.findMany({
    orderBy: [{ type: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
  });

  const parsed = wines.map(w => ({
    ...w,
    grapes: JSON.parse(w.grapes),
    tastingNotes: JSON.parse(w.tastingNotes),
    characteristics: w.characteristics ? JSON.parse(w.characteristics) : null,
    foodPairing: JSON.parse(w.foodPairing),
    pairingTags: JSON.parse(w.pairingTags),
  }));

  return NextResponse.json(parsed);
}

// POST create wine
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const wine = await prisma.wine.create({
      data: {
        name: body.name,
        country: body.country,
        countryFlag: body.countryFlag || null,
        region: body.region,
        type: body.type,
        grapes: JSON.stringify(body.grapes || []),
        vintage: body.vintage || null,
        abv: body.abv || null,
        price: Number(body.price),
        description: body.description || null,
        imageUrl: body.imageUrl || null,
        servingTemp: body.servingTemp || null,
        tastingNotes: JSON.stringify(body.tastingNotes || []),
        characteristics: body.characteristics ? JSON.stringify(body.characteristics) : null,
        foodPairing: JSON.stringify(body.foodPairing || []),
        pairingTags: JSON.stringify(body.pairingTags || []),
        isPairingWine: body.isPairingWine ?? false,
        isActive: body.isActive ?? true,
        sortOrder: body.sortOrder || 0,
      },
    });
    return NextResponse.json(wine, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
