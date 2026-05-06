import prisma from '@/lib/db';
import { RestaurantManager } from './RestaurantManager';

export default async function AdminRestaurantsPage() {
  const restaurants = await prisma.restaurant.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { menuItems: true, orders: true } },
    },
  });

  return <RestaurantManager initialData={restaurants} />;
}
