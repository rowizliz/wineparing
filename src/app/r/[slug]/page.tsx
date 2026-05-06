import { notFound } from 'next/navigation';
import prisma from '@/lib/db';
import { RestaurantMenu } from '@/components/menu/RestaurantMenu';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: params.slug },
  });
  if (!restaurant) return { title: 'Không tìm thấy' };
  return {
    title: `${restaurant.name} — Wine & Pairing by Sélection`,
    description: `Menu kỹ thuật số và gợi ý rượu vang cho ${restaurant.name}`,
  };
}

// Parse JSON string fields from SQLite
function parseWine(w: any) {
  return {
    ...w,
    grapes: JSON.parse(w.grapes || '[]'),
    tastingNotes: JSON.parse(w.tastingNotes || '[]'),
    characteristics: w.characteristics ? JSON.parse(w.characteristics) : null,
    foodPairing: JSON.parse(w.foodPairing || '[]'),
    pairingTags: JSON.parse(w.pairingTags || '[]'),
  };
}

function parseMenuItem(item: any) {
  return {
    ...item,
    pairingTags: JSON.parse(item.pairingTags || '[]'),
  };
}

export default async function RestaurantPage({ params }: Props) {
  const restaurant = await prisma.restaurant.findUnique({
    where: { slug: params.slug },
    include: {
      menuItems: {
        where: { isAvailable: true },
        orderBy: [{ sortOrder: 'asc' }, { category: 'asc' }],
      },
    },
  });

  if (!restaurant) notFound();

  const pairingWines = await prisma.wine.findMany({
    where: { isPairingWine: true, isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { price: 'asc' }],
  });

  return (
    <RestaurantMenu
      restaurant={restaurant}
      menuItems={restaurant.menuItems.map(parseMenuItem)}
      wines={pairingWines.map(parseWine)}
    />
  );
}
