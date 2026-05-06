'use client';

import { useState } from 'react';
import type { Wine } from '@/lib/types';

interface Props {
  wine: Wine;
  allWines: Wine[];
  onBack: () => void;
  onWineClick: (wine: Wine) => void;
}

function formatPrice(p: number): string {
  return p.toLocaleString('vi-VN') + ' ₫';
}

const typeLabels: Record<string, string> = {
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

export function WineDetail({ wine, allWines, onBack, onWineClick }: Props) {
  const [imgLoaded, setImgLoaded] = useState(false);

  const charNames: Record<string, string> = {
    dryness: 'Độ khô',
    body: 'Body',
    tannin: 'Tannin',
    acidity: 'Độ chua',
  };

  const similar = allWines
    .filter(w => w.id !== wine.id)
    .map(w => {
      let s = 0;
      if (w.type === wine.type) s += 3;
      if (w.country === wine.country) s += 2;
      s += (w.pairingTags || []).filter(t => (wine.pairingTags || []).includes(t)).length;
      if (Math.abs(w.price - wine.price) / wine.price < 0.3) s += 2;
      return { wine: w, score: s };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(s => s.wine);

  return (
    <div className="animate-fadeIn pb-4">
      {/* Back button */}
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 rounded-full bg-white border border-border px-3 md:px-5 py-2 md:py-2.5 text-xs md:text-sm font-semibold text-graphite hover:text-wine-red hover:border-wine-red/25 hover:shadow-soft btn-ripple transition-all mb-4 md:mb-6 min-h-[44px]"
      >
        ← Quay lại
      </button>

      {/* Main panel: stacked mobile, side-by-side tablet+ */}
      <section className="futuristic-panel rounded-2xl md:rounded-3xl p-4 md:p-8 lg:p-8 mb-4 md:mb-6 relative overflow-hidden animate-slideUpFade">
        <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-wine-red/8 blur-3xl" />
        <div className="absolute left-8 bottom-8 w-32 h-32 rounded-full bg-gold/12 blur-2xl" />
        <div className="absolute right-12 bottom-[-20px] w-24 h-24 rounded-full border border-wine-red/10 animate-float" />

        {/* Mobile: stacked | Tablet+: side-by-side */}
        <div className="relative flex flex-col md:grid md:grid-cols-[200px_1fr] lg:grid-cols-[220px_1fr] md:gap-8 lg:gap-8 md:items-center">
          {/* Bottle image */}
          <div className="mx-auto md:mx-0 h-[180px] md:h-[260px] lg:h-[280px] w-[140px] md:w-full rounded-3xl bg-gradient-to-br from-surface to-white border border-border flex items-center justify-center overflow-hidden shadow-soft mb-4 md:mb-0">
            {wine.imageUrl ? (
              <img
                src={wine.imageUrl}
                alt={wine.name}
                className={`h-[140px] md:h-[210px] lg:h-[230px] w-auto object-contain bottle-tilt drop-shadow-[0_18px_35px_rgba(42,31,22,0.18)] ${imgLoaded ? '' : 'img-blur-up'}`}
                onLoad={() => setImgLoaded(true)}
              />
            ) : (
              <div className="text-5xl md:text-6xl">🍷</div>
            )}
          </div>

          {/* Info */}
          <div className="min-w-0 overflow-hidden">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-border px-3 md:px-4 py-1.5 md:py-2 text-[11px] md:text-xs font-semibold text-muted-light mb-3 md:mb-4 shadow-sm">
              <span className={`w-2 h-2 rounded-full ${typeDot[wine.type] || 'bg-wine-red'}`} />
              {typeLabels[wine.type] || wine.type} • {wine.countryFlag} {wine.country}
            </div>
            <h1 className="font-serif text-[clamp(24px,5vw,56px)] leading-[0.92] text-ink tracking-tight mb-2 md:mb-3 line-clamp-3">
              {wine.name}
            </h1>
            <p className="text-xs md:text-sm lg:text-base text-text-dim leading-relaxed mb-4 md:mb-5 max-w-xl truncate">
              {wine.region} • {wine.grapes.join(', ')}
            </p>
            <div className="flex flex-wrap items-center gap-2 md:gap-3">
              <div className="rounded-2xl bg-wine-red text-white px-4 md:px-5 py-2.5 md:py-3 shadow-glow animate-pulseGlow">
                <div className="text-[9px] md:text-[10px] uppercase tracking-widest opacity-80">Giá tham khảo</div>
                <div className="font-serif text-lg md:text-xl lg:text-2xl font-semibold leading-none mt-1">{formatPrice(wine.price)}</div>
              </div>
              {wine.servingTemp && (
                <div className="rounded-2xl bg-white border border-border px-3 md:px-4 py-2.5 md:py-3 shadow-sm">
                  <div className="text-[9px] md:text-[10px] uppercase tracking-widest text-muted">Nhiệt độ</div>
                  <div className="text-xs md:text-sm font-semibold text-graphite mt-1">{wine.servingTemp}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Quick stats: 2 cols mobile, 4 cols tablet+ */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4 mb-4 md:mb-6">
        {[
          { icon: '🌡', label: 'Nhiệt độ', value: wine.servingTemp || '—' },
          { icon: '🧪', label: 'ABV', value: wine.abv || '—' },
          { icon: '📅', label: 'Vintage', value: wine.vintage || '—' },
          { icon: '🌍', label: 'Vùng', value: wine.region.split(',')[0] },
        ].map((item, i) => (
          <div
            key={item.label}
            className="rounded-2xl md:rounded-3xl bg-white border border-border p-3 md:p-5 text-center shadow-soft card-press animate-fadeInStagger overflow-hidden"
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="text-lg md:text-2xl mb-1.5 md:mb-2">{item.icon}</div>
            <div className="text-[9px] md:text-[11px] text-muted uppercase tracking-widest">{item.label}</div>
            <div className="text-xs md:text-sm lg:text-base text-ink mt-1 font-semibold truncate">{item.value}</div>
          </div>
        ))}
      </div>

      {/* Description */}
      {wine.description && (
        <section className="rounded-2xl md:rounded-3xl bg-white border border-border shadow-soft p-4 md:p-8 mb-4 md:mb-6 animate-slideUpFade overflow-hidden" style={{ animationDelay: '100ms' }}>
          <h3 className="font-serif text-xl md:text-2xl text-ink mb-2 md:mb-3">Câu chuyện hương vị</h3>
          <p className="text-xs md:text-sm text-text-dim leading-relaxed">{wine.description}</p>
        </section>
      )}

      {/* Tasting notes + food pairing */}
      <div className="grid md:grid-cols-2 gap-3 md:gap-5 mb-4 md:mb-6">
        {wine.tastingNotes.length > 0 && (
          <section className="rounded-2xl md:rounded-3xl bg-white border border-border shadow-soft p-4 md:p-6 animate-slideUpFade overflow-hidden" style={{ animationDelay: '150ms' }}>
            <h3 className="font-serif text-xl md:text-2xl text-ink mb-3 md:mb-4">Hương vị</h3>
            <div className="flex flex-wrap gap-1.5 md:gap-2">
              {wine.tastingNotes.map(note => (
                <span key={note} className="rounded-full bg-wine-red/8 border border-wine-red/10 px-2.5 md:px-3 py-1 md:py-1.5 text-[11px] md:text-xs text-wine-red font-medium">
                  {note}
                </span>
              ))}
            </div>
          </section>
        )}

        {wine.foodPairing.length > 0 && (
          <section className="rounded-2xl md:rounded-3xl bg-white border border-border shadow-soft p-4 md:p-6 animate-slideUpFade overflow-hidden" style={{ animationDelay: '200ms' }}>
            <h3 className="font-serif text-xl md:text-2xl text-ink mb-3 md:mb-4">Phù hợp với</h3>
            <div className="flex flex-wrap gap-1.5 md:gap-2">
              {wine.foodPairing.map(f => (
                <span key={f} className="rounded-full bg-surface border border-border px-2.5 md:px-3 py-1 md:py-1.5 text-[11px] md:text-xs text-graphite font-medium">
                  {f}
                </span>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Characteristics */}
      {wine.characteristics && (
        <section className="rounded-2xl md:rounded-3xl bg-white border border-border shadow-soft p-4 md:p-8 mb-4 md:mb-6 animate-slideUpFade overflow-hidden" style={{ animationDelay: '250ms' }}>
          <div className="flex items-center justify-between mb-4 md:mb-5">
            <h3 className="font-serif text-xl md:text-2xl text-ink">Đặc tính</h3>
            <span className="text-[9px] md:text-[10px] uppercase tracking-widest text-wine-red font-semibold">Profile</span>
          </div>
          <div className="space-y-3 md:space-y-4">
            {Object.entries(wine.characteristics).map(([key, val]) => (
              <div key={key}>
                <div className="flex items-center justify-between mb-1.5 md:mb-2">
                  <span className="text-[11px] md:text-xs font-semibold text-graphite">{charNames[key] || key}</span>
                  <span className="text-[11px] md:text-xs text-muted-light">{val}/5</span>
                </div>
                <div className="h-2 md:h-3 bg-surface rounded-full overflow-hidden shadow-inner-soft">
                  <div
                    className="h-full bg-gradient-to-r from-wine-red to-gold rounded-full transition-all duration-700"
                    style={{ width: `${(val / 5) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Similar wines */}
      {similar.length > 0 && (
        <section className="mb-4 md:mb-6 animate-slideUpFade overflow-hidden" style={{ animationDelay: '300ms' }}>
          <div className="flex items-end justify-between mb-3 md:mb-4">
            <h3 className="font-serif text-xl md:text-2xl lg:text-3xl text-ink">Có thể bạn thích</h3>
            <div className="h-px flex-1 ml-4 bg-gradient-to-r from-border to-transparent" />
          </div>
          <div className="grid grid-cols-3 gap-2 md:gap-4">
            {similar.map((sw, i) => (
              <button
                key={sw.id}
                onClick={() => onWineClick(sw)}
                className="rounded-2xl md:rounded-3xl bg-white border border-border p-2 md:p-4 text-center cursor-pointer transition-all hover:border-wine-red/25 hover:shadow-soft hover:-translate-y-1 card-press animate-fadeInStagger overflow-hidden"
                style={{ animationDelay: `${350 + i * 80}ms` }}
              >
                <div className="h-[64px] md:h-[100px] lg:h-[110px] rounded-xl md:rounded-2xl bg-gradient-to-br from-surface to-white border border-border flex items-center justify-center mb-1.5 md:mb-3 overflow-hidden">
                  {sw.imageUrl ? (
                    <img src={sw.imageUrl} alt={sw.name} className="h-[48px] md:h-[78px] lg:h-[86px] w-auto object-contain bottle-tilt" loading="lazy" />
                  ) : (
                    <div className="text-2xl md:text-3xl">🍷</div>
                  )}
                </div>
                <div className="text-[10px] md:text-xs text-ink font-semibold line-clamp-2 min-h-[2.4em]">{sw.name}</div>
                <div className="text-[10px] md:text-sm text-wine-red font-serif mt-0.5 md:mt-1">{formatPrice(sw.price)}</div>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
