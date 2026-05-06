import prisma from '@/lib/db';

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      restaurant: { select: { name: true } },
      items: { include: { wine: { select: { name: true, price: true, imageUrl: true } } } },
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl md:text-3xl text-[#1a1614]">Đơn hàng</h1>
        <p className="text-sm text-[#8a8078] mt-0.5">{orders.length} đơn</p>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60 text-center">
          <div className="text-4xl mb-3">📋</div>
          <h3 className="font-serif text-xl text-[#1a1614] mb-2">Chưa có đơn hàng</h3>
          <p className="text-sm text-[#8a8078] max-w-sm mx-auto">
            Đơn hàng sẽ xuất hiện ở đây khi khách hàng gửi hoá đơn từ trang menu.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order.id} className="bg-white rounded-2xl p-5 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-xs text-[#8a8078]">#{order.id.slice(-6)}</span>
                  <span className="text-xs text-[#8a8078] ml-3">{order.restaurant.name}</span>
                </div>
                <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                  order.status === 'pending' ? 'bg-amber-100 text-amber-700' :
                  order.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' :
                  'bg-gray-100 text-gray-500'
                }`}>
                  {order.status}
                </span>
              </div>
              <div className="space-y-1">
                {order.items.map(item => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <span className="text-[#1a1614]">{item.wine.name} × {item.quantity}</span>
                    <span className="text-[#7b2d4e] font-semibold">{(item.wine.price * item.quantity).toLocaleString('vi-VN')} ₫</span>
                  </div>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-[#f0ece6] text-xs text-[#8a8078]">
                {new Date(order.createdAt).toLocaleString('vi-VN')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
