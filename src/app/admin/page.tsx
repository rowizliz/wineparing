import prisma from '@/lib/db';
import Link from 'next/link';

async function getStats() {
  const [restaurantCount, menuCount, wineCount, orderCount, categoryCount] = await Promise.all([
    prisma.restaurant.count({ where: { isActive: true } }),
    prisma.menuItem.count(),
    prisma.wine.count({ where: { isActive: true } }),
    prisma.order.count(),
    prisma.menuItem.groupBy({ by: ['category'], _count: true }).then(r => r.length),
  ]);

  // Top wines by pairing log count
  const topPairings = await prisma.pairingLog.groupBy({
    by: ['wineId'],
    _count: true,
    orderBy: { _count: { wineId: 'desc' } },
    take: 5,
  });

  let topWines: { name: string; count: number }[] = [];
  if (topPairings.length > 0) {
    const wines = await prisma.wine.findMany({
      where: { id: { in: topPairings.map(p => p.wineId) } },
      select: { id: true, name: true },
    });
    topWines = topPairings.map(p => ({
      name: wines.find(w => w.id === p.wineId)?.name || '—',
      count: p._count,
    }));
  }

  // Category breakdown
  const categories = await prisma.menuItem.groupBy({
    by: ['category'],
    _count: true,
    orderBy: { _count: { category: 'desc' } },
  });

  // Wine type breakdown
  const wineTypes = await prisma.wine.groupBy({
    by: ['type'],
    _count: true,
    where: { isActive: true },
  });

  return { restaurantCount, menuCount, wineCount, orderCount, categoryCount, topWines, categories, wineTypes };
}

const STAT_CARDS = [
  { key: 'restaurantCount', label: 'Nhà hàng', icon: '🏪', color: 'from-emerald-500/20 to-emerald-500/5', textColor: 'text-emerald-700' },
  { key: 'menuCount', label: 'Món ăn', icon: '🍽️', color: 'from-amber-500/20 to-amber-500/5', textColor: 'text-amber-700' },
  { key: 'wineCount', label: 'Rượu vang', icon: '🍷', color: 'from-[#7b2d4e]/20 to-[#7b2d4e]/5', textColor: 'text-[#7b2d4e]' },
  { key: 'orderCount', label: 'Đơn hàng', icon: '📋', color: 'from-sky-500/20 to-sky-500/5', textColor: 'text-sky-700' },
] as const;

const typeLabels: Record<string, string> = { red: 'Vang đỏ', white: 'Vang trắng', rosé: 'Rosé', sparkling: 'Sủi bọt' };

export default async function AdminDashboard() {
  const stats = await getStats();

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Welcome */}
      <div>
        <h1 className="font-serif text-2xl md:text-3xl text-[#1a1614] mb-1">Dashboard</h1>
        <p className="text-sm text-[#8a8078]">Tổng quan hệ thống Sélection Digital Sommelier</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        {STAT_CARDS.map(card => (
          <div key={card.key} className="bg-white rounded-2xl p-4 md:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
            <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-lg md:text-xl mb-3`}>
              {card.icon}
            </div>
            <div className={`font-serif text-2xl md:text-3xl font-semibold ${card.textColor}`}>
              {stats[card.key]}
            </div>
            <div className="text-xs md:text-sm text-[#8a8078] mt-0.5">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
        <h2 className="font-serif text-lg md:text-xl text-[#1a1614] mb-4">Thao tác nhanh</h2>
        <div className="flex flex-wrap gap-2 md:gap-3">
          <Link href="/admin/menu" className="inline-flex items-center gap-2 bg-[#7b2d4e] text-white rounded-xl px-4 md:px-5 py-2.5 md:py-3 text-sm font-medium hover:bg-[#6a2643] transition-colors shadow-sm">
            + Thêm món ăn
          </Link>
          <Link href="/admin/wines" className="inline-flex items-center gap-2 bg-[#7b2d4e] text-white rounded-xl px-4 md:px-5 py-2.5 md:py-3 text-sm font-medium hover:bg-[#6a2643] transition-colors shadow-sm">
            + Thêm rượu vang
          </Link>
          <Link href="/admin/restaurants" className="inline-flex items-center gap-2 bg-white text-[#1a1614] border border-[#e8e3dd] rounded-xl px-4 md:px-5 py-2.5 md:py-3 text-sm font-medium hover:bg-[#f0ece6] transition-colors">
            🔗 Tạo QR Code
          </Link>
        </div>
      </div>

      {/* Two columns: Categories + Wine types */}
      <div className="grid md:grid-cols-2 gap-4 md:gap-6">
        {/* Categories */}
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
          <h2 className="font-serif text-lg md:text-xl text-[#1a1614] mb-4">Danh mục món ăn</h2>
          <div className="space-y-2">
            {stats.categories.map(cat => (
              <div key={cat.category} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-[#f8f6f3] transition-colors">
                <span className="text-sm text-[#1a1614]">{cat.category}</span>
                <span className="text-xs font-semibold text-[#7b2d4e] bg-[#7b2d4e]/10 rounded-full px-2.5 py-0.5">
                  {cat._count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Wine types */}
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
          <h2 className="font-serif text-lg md:text-xl text-[#1a1614] mb-4">Phân loại rượu</h2>
          <div className="space-y-3">
            {stats.wineTypes.map(wt => {
              const pct = stats.wineCount > 0 ? Math.round((wt._count / stats.wineCount) * 100) : 0;
              return (
                <div key={wt.type}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-[#1a1614]">{typeLabels[wt.type] || wt.type}</span>
                    <span className="text-xs text-[#8a8078]">{wt._count} chai ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-[#f0ece6] rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#7b2d4e] to-[#c4a882] rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top pairings (if any) */}
      {stats.topWines.length > 0 && (
        <div className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
          <h2 className="font-serif text-lg md:text-xl text-[#1a1614] mb-4">Top rượu được gợi ý</h2>
          <div className="space-y-2">
            {stats.topWines.map((w, i) => (
              <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-[#f8f6f3] transition-colors">
                <span className="w-6 h-6 rounded-full bg-[#7b2d4e]/10 text-[#7b2d4e] text-xs font-semibold flex items-center justify-center">{i + 1}</span>
                <span className="text-sm text-[#1a1614] flex-1">{w.name}</span>
                <span className="text-xs text-[#8a8078]">{w.count} lượt</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
