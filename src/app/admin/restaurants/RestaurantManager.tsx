'use client';

import { useState } from 'react';
import Link from 'next/link';

interface Restaurant {
  id: string;
  name: string;
  slug: string;
  address: string | null;
  phone: string | null;
  logoUrl: string | null;
  isActive: boolean;
  _count: { menuItems: number; orders: number };
}

export function RestaurantManager({ initialData }: { initialData: Restaurant[] }) {
  const [restaurants] = useState(initialData);
  const [showQR, setShowQR] = useState<string | null>(null);

  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl md:text-3xl text-[#1a1614]">Quản lý nhà hàng</h1>
        <p className="text-sm text-[#8a8078] mt-0.5">{restaurants.length} nhà hàng</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {restaurants.map(r => (
          <div key={r.id} className="bg-white rounded-2xl p-5 md:p-6 shadow-[0_2px_12px_rgba(0,0,0,0.04)] border border-[#e8e3dd]/60">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#7b2d4e]/20 to-[#c4a882]/20 flex items-center justify-center text-xl">
                  {r.logoUrl ? <img src={r.logoUrl} alt="" className="w-10 h-10 rounded-lg object-cover" /> : '🏪'}
                </div>
                <div>
                  <h3 className="font-semibold text-[#1a1614]">{r.name}</h3>
                  <p className="text-xs text-[#8a8078]">/{r.slug}</p>
                </div>
              </div>
              <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${r.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                {r.isActive ? 'Active' : 'Off'}
              </span>
            </div>

            {r.address && <p className="text-xs text-[#8a8078] mb-1">📍 {r.address}</p>}
            {r.phone && <p className="text-xs text-[#8a8078] mb-3">📞 {r.phone}</p>}

            <div className="flex gap-4 text-xs text-[#5a5550] mb-4">
              <span>🍽️ {r._count.menuItems} món</span>
              <span>📋 {r._count.orders} đơn</span>
            </div>

            <div className="flex gap-2">
              <Link
                href={`/r/${r.slug}`}
                target="_blank"
                className="flex-1 text-center bg-[#f0ece6] text-[#5a5550] rounded-xl px-3 py-2.5 text-xs font-medium hover:bg-[#e8e3dd] transition-colors"
              >
                👀 Xem menu
              </Link>
              <button
                onClick={() => setShowQR(showQR === r.id ? null : r.id)}
                className="flex-1 bg-[#7b2d4e] text-white rounded-xl px-3 py-2.5 text-xs font-medium hover:bg-[#6a2643] transition-colors"
              >
                📱 QR Code
              </button>
            </div>

            {/* QR Display */}
            {showQR === r.id && (
              <div className="mt-4 p-4 bg-[#f8f6f3] rounded-xl text-center animate-fadeIn">
                <div className="bg-white inline-block p-4 rounded-xl shadow-sm mb-3">
                  <img
                    src={`/api/qr?url=${encodeURIComponent(`${baseUrl}/r/${r.slug}`)}&size=200`}
                    alt="QR Code"
                    className="w-[200px] h-[200px]"
                  />
                </div>
                <p className="text-xs text-[#8a8078] mb-2 break-all">{baseUrl}/r/{r.slug}</p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${baseUrl}/r/${r.slug}`);
                    alert('Đã copy link!');
                  }}
                  className="text-xs text-[#7b2d4e] font-medium hover:underline"
                >
                  📋 Copy link
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
