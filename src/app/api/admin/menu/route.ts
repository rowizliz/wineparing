import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET all menu items
export async function GET() {
  const items = await prisma.menuItem.findMany({
    orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }],
    include: { restaurant: { select: { name: true, slug: true } } },
  });

  const parsed = items.map(item => ({
    ...item,
    pairingTags: JSON.parse(item.pairingTags),
  }));

  return NextResponse.json(parsed);
}

// POST create menu item
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const item = await prisma.menuItem.create({
      data: {
        restaurantId: body.restaurantId,
        name: body.name,
        nameEn: body.nameEn || null,
        category: body.category,
        categoryIcon: body.categoryIcon || null,
        price: Number(body.price),
        priceUnit: body.priceUnit || null,
        description: body.description || null,
        descriptionEn: body.descriptionEn || null,
        imageUrl: body.imageUrl || null,
        pairingTags: JSON.stringify(body.pairingTags || []),
        isAvailable: body.isAvailable ?? true,
        sortOrder: body.sortOrder || 0,
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
