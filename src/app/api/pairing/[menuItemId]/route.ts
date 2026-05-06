import { NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { getPairingScore, type WineData, type DishData } from '@/lib/pairing-engine';

export async function GET(
  request: Request,
  { params }: { params: { menuItemId: string } }
) {
  const menuItem = await prisma.menuItem.findUnique({
    where: { id: params.menuItemId },
  });

  if (!menuItem) {
    return NextResponse.json({ error: 'Menu item not found' }, { status: 404 });
  }

  const pairingWines = await prisma.wine.findMany({
    where: { isPairingWine: true, isActive: true },
  });

  const dish: DishData = {
    id: menuItem.id,
    name: menuItem.name,
    price: menuItem.price,
    pairingTags: JSON.parse(menuItem.pairingTags || '[]'),
  };

  const results = pairingWines
    .map((w) => {
      const wine: WineData = {
        id: w.id,
        name: w.name,
        type: w.type,
        price: w.price,
        pairingTags: JSON.parse(w.pairingTags || '[]'),
        characteristics: w.characteristics ? JSON.parse(w.characteristics) : undefined,
      };
      return { wine: w, score: getPairingScore(dish, wine) };
    })
    .filter(r => r.score > 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  return NextResponse.json(results);
}
