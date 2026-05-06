'use client';

import { useState, useMemo, useEffect } from 'react';
import type { Wine } from '@/lib/types';

interface Props {
  wines: Wine[];
  typeFilter: string;
  onTypeChange: (type: string) => void;
  onWineClick: (wine: Wine) => void;
  onAddToCart?: (wine: Wine) => void;
  getCartQuantity?: (id: string) => number;
  onUpdateCartQuantity?: (id: string, delta: number) => void;
}

function formatPrice(p: number): string {
  return p.toLocaleString('vi-VN') + ' ₫';
}

function formatPriceShort(p: number): string {
  if (p >= 1000000) return (p / 1000000).toFixed(1).replace('.0', '') + 'tr';
  return Math.round(p / 1000) + 'k';
}

const typeLabels: Record<string, string> = {
  all: 'Tất cả',
  red: 'Vang đỏ',
  white: 'Vang trắng',
  rosé: 'Rosé',
  sparkling: 'Sủi bọt',
};

const typeDot: Record<string, string> = {
  red: 'bg-wine-red',
  white: 'bg-gold',
  rosé: 'bg-pink-400',
  sparkling: 'bg-sky-400',
};

export function WineGrid({ wines, typeFilter, onTypeChange, onWineClick, onAddToCart, getCartQuantity, onUpdateCartQuantity }: Props) {
  const prices = wines.length > 0 ? wines.map(w => w.price) : [0];
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const [priceRange, setPriceRange] = useState(maxPrice);

  useEffect(() => {
    setPriceRange(maxPrice);
  }, [maxPrice]);

  const filteredByPrice = useMemo(
    () => wines.filter(w => w.price <= priceRange),
    [wines, priceRange]
  );

  return (
    <div className="animate-fadeIn">
      {/* Hero */}
      <section className="futuristic-panel rounded-2xl md:rounded-3xl p-4 md:p-8 lg:p-8 mb-4 md:mb-6 relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-wine-red/8 blur-2xl" />
        <div className="absolute left-[-20px] bottom-[-20px] w-32 h-32 rounded-full border border-gold/15 animate-float" />
        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold/15 text-gold-dark border border-gold/20 px-3 py-1 text-[11px] font-semibold tracking-widest uppercase mb-3 md:mb-4">
            Sélection Cellar
          </div>
          <h1 className="font-serif text-[clamp(28px,6vw,64px)] leading-[0.9] text-ink tracking-tight mb-2 md:mb-4">
            Rượu vang<br />
            <span className="text-gradient-wine">Pairing</span>
          </h1>
          <p className="text-xs md:text-sm text-text-dim max-w-md leading-relaxed">
            Bộ sưu tập rượu được chọn lọc để kết hợp với thực đơn, tối ưu theo món ăn và trải nghiệm tại bàn.
          </p>
        </div>
      </section>

      {/* Filters: type + price */}
      <div className="sticky top-[56px] md:top-[68px] z-40 -mx-3 md:-mx-6 lg:-mx-5 px-3 md:px-6 lg:px-5 py-2.5 md:py-3.5 glass-bg shadow-[0_4px_12px_rgba(42,31,22,0.04)] mb-4 md:mb-5">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="flex gap-1.5 md:gap-2.5 overflow-x-auto hide-scrollbar scroll-momentum">
            {Object.entries(typeLabels).map(([type, label]) => {
              const active = typeFilter === type;
              return (
                <button
                  key={type}
                  onClick={() => onTypeChange(type)}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-4 md:px-5 py-2 md:py-3 rounded-full text-xs md:text-sm font-medium transition-all btn-ripple min-h-[40px] md:min-h-[44px] ${
                    active
                      ? 'bg-wine-red text-white shadow-[0_2px_10px_rgba(123,45,78,0.2)]'
                      : 'bg-white/60 text-graphite shadow-[0_1px_4px_rgba(0,0,0,0.03)] hover:text-wine-red'
                  }`}
                >
                  {type !== 'all' && <span className={`w-2 h-2 md:w-2.5 md:h-2.5 rounded-full ${typeDot[type] || 'bg-wine-red'}`} />}
                  {label}
                </button>
              );
            })}
          </div>

          {/* Price range slider */}
          <div className="flex items-center gap-3 md:gap-4">
            <span className="text-[10px] md:text-[11px] uppercase tracking-widest text-muted font-semibold shrink-0">Giá tối đa</span>
            <input
              type="range"
              min={minPrice}
              max={maxPrice}
              step={50000}
              value={priceRange}
              onChange={e => setPriceRange(Number(e.target.value))}
              className="range-wine flex-1 min-h-[44px] md:min-h-[48px]"
            />
            <span className="text-xs md:text-sm font-semibold text-wine-red shrink-0 min-w-[60px] text-right">
              {formatPriceShort(priceRange)}
            </span>
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-3 md:mb-4">
        <div className="min-w-0">
          <div className="text-[11px] uppercase tracking-widest text-muted font-semibold">Hiển thị</div>
          <div className="font-serif text-xl md:text-2xl text-ink">{filteredByPrice.length} chai</div>
        </div>
        <div className="h-px flex-1 mx-4 bg-gradient-to-r from-border via-wine-red/20 to-transparent" />
      </div>

      {filteredByPrice.length === 0 ? (
        <div className="futuristic-panel rounded-3xl p-8 md:p-12 text-center">
          <div className="text-4xl md:text-5xl mb-4">🍷</div>
          <p className="text-muted-light font-serif text-lg md:text-xl">Không tìm thấy rượu phù hợp</p>
          <p className="text-xs md:text-sm text-muted mt-2">Thử tăng mức giá hoặc đổi loại rượu</p>
        </div>
      ) : (
        /* Mobile: 2 cols | Tablet: 3 cols | Desktop: 4 cols */
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 md:gap-3.5 lg:gap-4">
          {filteredByPrice.map((wine, i) => (
            <button
              key={wine.id}
              onClick={() => onWineClick(wine)}
              className="group relative overflow-hidden rounded-[20px] bg-white p-2.5 md:p-4 lg:p-5 text-center cursor-pointer transition-all hover:-translate-y-1 hover:shadow-[0_8px_32px_rgba(42,31,22,0.09)] shadow-[0_2px_16px_rgba(42,31,22,0.05)] card-press text-left animate-fadeInStagger"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <span className={`absolute top-3 right-3 md:top-4 md:right-4 w-2 h-2 md:w-3 md:h-3 rounded-full ${typeDot[wine.type] || 'bg-wine-red'} shadow-sm`} />
              <div className="absolute -bottom-10 -right-10 w-28 h-28 rounded-full bg-wine-red/5 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />

              {/* Bottle: 120px mobile | 160px tablet | 190px desktop */}
              <div className="relative h-[120px] md:h-[160px] lg:h-[190px] flex items-center justify-center mb-2 md:mb-3 rounded-2xl bg-gradient-to-br from-champagne/20 via-surface/50 to-champagne/10 overflow-hidden">
                {wine.imageUrl ? (
                  <img
                    src={wine.imageUrl}
                    alt={wine.name}
                    className="h-[90px] md:h-[130px] lg:h-[155px] w-auto object-contain bottle-tilt drop-shadow-[0_12px_24px_rgba(42,31,22,0.16)]"
                    loading="lazy"
                    decoding="async"
                    onError={(e) => { (e.target as HTMLElement).parentElement!.innerHTML = '<div class="text-4xl md:text-5xl">🍷</div>'; }}
                  />
                ) : (
                  <div className="text-4xl md:text-5xl">🍷</div>
                )}
              </div>

              <div className="text-[10px] md:text-[11px] lg:text-xs text-muted-light mb-0.5 md:mb-1 flex items-center gap-1 overflow-hidden">
                <span>{wine.countryFlag}</span>
                <span className="truncate">{wine.country}</span>
              </div>
              {/* Font: 12px mobile | 14px tablet | 18px desktop */}
              <div className="font-serif text-xs md:text-sm lg:text-lg text-ink font-semibold leading-tight mb-0.5 md:mb-1 line-clamp-2 min-h-[2.4em]">
                {wine.name}
              </div>
              <div className="text-[10px] md:text-[11px] lg:text-xs text-muted truncate mb-2 md:mb-3">
                {wine.grapes.join(', ')}
              </div>
              <div className="flex items-center justify-between gap-1">
                <span className="font-serif text-xs md:text-sm lg:text-base text-wine-red font-semibold whitespace-nowrap">{formatPrice(wine.price)}</span>
                {/* Add to cart */}
                {(() => {
                  const qty = getCartQuantity?.(wine.id) || 0;
                  return qty > 0 ? (
                    <div className="flex items-center gap-0" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={(e) => { e.stopPropagation(); onUpdateCartQuantity?.(wine.id, -1); }}
                        className="w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center bg-surface/80 text-muted hover:text-wine-red transition-all text-sm"
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-[12px] font-semibold text-ink">{qty}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); onAddToCart?.(wine); }}
                        className="w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center bg-wine-red text-white transition-all text-sm"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={(e) => { e.stopPropagation(); onAddToCart?.(wine); }}
                      className="w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center bg-wine-red/10 text-wine-red hover:bg-wine-red hover:text-white transition-all text-sm"
                      aria-label={`Thêm ${wine.name}`}
                    >
                      +
                    </button>
                  );
                })()}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
