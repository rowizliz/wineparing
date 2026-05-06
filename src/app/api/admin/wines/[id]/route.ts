import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// PUT update
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data: any = {};

    if (body.name !== undefined) data.name = body.name;
    if (body.country !== undefined) data.country = body.country;
    if (body.countryFlag !== undefined) data.countryFlag = body.countryFlag;
    if (body.region !== undefined) data.region = body.region;
    if (body.type !== undefined) data.type = body.type;
    if (body.grapes !== undefined) data.grapes = JSON.stringify(body.grapes);
    if (body.vintage !== undefined) data.vintage = body.vintage;
    if (body.abv !== undefined) data.abv = body.abv;
    if (body.price !== undefined) data.price = Number(body.price);
    if (body.description !== undefined) data.description = body.description;
    if (body.imageUrl !== undefined) data.imageUrl = body.imageUrl;
    if (body.servingTemp !== undefined) data.servingTemp = body.servingTemp;
    if (body.tastingNotes !== undefined) data.tastingNotes = JSON.stringify(body.tastingNotes);
    if (body.characteristics !== undefined) data.characteristics = body.characteristics ? JSON.stringify(body.characteristics) : null;
    if (body.foodPairing !== undefined) data.foodPairing = JSON.stringify(body.foodPairing);
    if (body.pairingTags !== undefined) data.pairingTags = JSON.stringify(body.pairingTags);
    if (body.isPairingWine !== undefined) data.isPairingWine = body.isPairingWine;
    if (body.isActive !== undefined) data.isActive = body.isActive;
    if (body.sortOrder !== undefined) data.sortOrder = body.sortOrder;

    const wine = await prisma.wine.update({ where: { id }, data });
    return NextResponse.json(wine);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}

// DELETE
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await prisma.wine.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 400 });
  }
}
