import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// PUT update
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const item = await prisma.menuItem.update({
      where: { id },
      data: {
        name: body.name,
        nameEn: body.nameEn ?? undefined,
        category: body.category ?? undefined,
        categoryIcon: body.categoryIcon ?? undefined,
        price: body.price !== undefined ? Number(body.price) : undefined,
        priceUnit: body.priceUnit ?? undefined,
        description: body.description ?? undefined,
        descriptionEn: body.descriptionEn ?? undefined,
        imageUrl: body.imageUrl ?? undefined,
        pairingTags: body.pairingTags ? JSON.stringify(body.pairingTags) : undefined,
        isAvailable: body.isAvailable ?? undefined,
        sortOrder: body.sortOrder ?? undefined,
      },
    });
    return NextResponse.json(item);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

// DELETE
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.menuItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
