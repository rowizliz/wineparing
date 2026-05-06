'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import type { Wine } from '@/lib/types';

interface Props {
  wine: Wine;
  onBack: () => void;
  onAddToCart?: (wine: Wine) => void;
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

const charNames: Record<string, string> = {
  dryness: 'Độ khô',
  body: 'Body',
  tannin: 'Tannin',
  acidity: 'Độ chua',
};

export function WineDetailModal({ wine, onBack, onAddToCart }: Props) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onBack();
  }, [onBack]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [handleKey]);

  function onTouchStart(e: React.TouchEvent) {
    const content = contentRef.current;
    if (content && content.scrollTop > 0) return;
    startY.current = e.touches[0].clientY;
    setDragging(true);
  }

  function onTouchMove(e: React.TouchEvent) {
    if (!dragging) return;
    const dy = e.touches[0].clientY - startY.current;
    setDragY(Math.max(0, dy));
  }

  function onTouchEnd() {
    setDragging(false);
    if (dragY > 100) onBack();
    else setDragY(0);
  }

  return (
    <div
      className="fixed inset-0 z-[1001] flex items-end md:items-center justify-center animate-overlayIn"
      onClick={onBack}
      role="dialog"
      aria-label={wine.name}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" />

      <div
        className="relative flex flex-col w-full md:w-[calc(100%-2rem)] lg:w-[calc(100%-3rem)] md:max-w-5xl max-h-[95vh] md:max-h-[94vh] bg-white rounded-t-[32px] md:rounded-[24px] shadow-modal overflow-hidden animate-slideUp"
        style={{
          transform: `translateY(${dragY}px)`,
          transition: dragging ? 'none' : 'transform 0.3s ease',
        }}
        onClick={e => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-xl border-b border-border/30 px-6 md:px-10 pt-5 md:pt-6 pb-4 md:pb-5">
          <div className="swipe-indicator mb-4 md:hidden" />
          <div className="flex items-center justify-between gap-3">
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-sm md:text-base font-medium text-muted hover:text-wine-red transition-colors"
            >
              ← Quay lại gợi ý
            </button>
            <button
              onClick={onBack}
              className="shrink-0 w-11 h-11 md:w-12 md:h-12 rounded-full bg-surface/50 flex items-center justify-center text-lg text-muted-light hover:text-wine-red hover:bg-wine-red/5 transition-all"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Scrollable content */}
        <div ref={contentRef} className="overflow-y-auto flex-1 min-h-0">
          {/* Hero: image + key info */}
          <div className="px-6 md:px-10 pt-6 md:pt-8 pb-6 md:pb-10">
            <div className="flex flex-col md:flex-row gap-6 md:gap-10 items-center md:items-start">
              {/* Bottle — large */}
              <div className="shrink-0 w-[140px] h-[210px] md:w-[200px] md:h-[300px] rounded-2xl md:rounded-3xl bg-gradient-to-br from-champagne/30 via-surface/50 to-champagne/10 flex items-center justify-center overflow-hidden">
                {wine.imageUrl ? (
                  <img
                    src={wine.imageUrl}
                    alt={wine.name}
                    className="h-[170px] md:h-[260px] w-auto object-contain bottle-tilt drop-shadow-[0_16px_32px_rgba(42,31,22,0.18)]"
                  />
                ) : (
                  <span className="text-6xl md:text-7xl">🍷</span>
                )}
              </div>

              {/* Info — larger text */}
              <div className="flex-1 min-w-0 text-center md:text-left">
                <div className="inline-flex items-center gap-2 rounded-full bg-surface/60 px-4 py-1.5 text-sm md:text-base font-medium text-muted mb-3">
                  <span className={`w-2.5 h-2.5 rounded-full ${typeDot[wine.type] || 'bg-wine-red'}`} />
                  {typeLabels[wine.type] || wine.type} • {wine.countryFlag} {wine.country}
                </div>
                <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-ink leading-tight tracking-tight mb-2">
                  {wine.name}
                </h2>
                <p className="text-base md:text-lg text-muted mb-4 md:mb-5">
                  {wine.region} • {wine.grapes.join(', ')}
                </p>

                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  <div className="rounded-2xl bg-wine-red text-white px-5 md:px-6 py-3 shadow-sm">
                    <div className="text-[10px] md:text-xs uppercase tracking-widest opacity-80">Giá tham khảo</div>
                    <div className="font-serif text-xl md:text-2xl font-semibold leading-none mt-1">{formatPrice(wine.price)}</div>
                  </div>
                  {wine.servingTemp && (
                    <div className="rounded-2xl bg-surface/80 px-4 md:px-5 py-3">
                      <div className="text-[10px] md:text-xs uppercase tracking-widest text-muted">Nhiệt độ</div>
                      <div className="text-sm md:text-base font-semibold text-graphite mt-1">{wine.servingTemp}</div>
                    </div>
                  )}
                  {wine.abv && (
                    <div className="rounded-2xl bg-surface/80 px-4 md:px-5 py-3">
                      <div className="text-[10px] md:text-xs uppercase tracking-widest text-muted">ABV</div>
                      <div className="text-sm md:text-base font-semibold text-graphite mt-1">{wine.abv}</div>
                    </div>
                  )}
                  {wine.vintage && (
                    <div className="rounded-2xl bg-surface/80 px-4 md:px-5 py-3">
                      <div className="text-[10px] md:text-xs uppercase tracking-widest text-muted">Vintage</div>
                      <div className="text-sm md:text-base font-semibold text-graphite mt-1">{wine.vintage}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          {wine.description && (
            <div className="px-6 md:px-10 pb-6 md:pb-8">
              <h3 className="font-serif text-xl md:text-2xl text-ink mb-3">Câu chuyện hương vị</h3>
              <p className="text-sm md:text-base lg:text-lg text-muted leading-relaxed">{wine.description}</p>
            </div>
          )}

          {/* Tasting notes + food pairing */}
          <div className="px-6 md:px-10 pb-6 md:pb-8 grid md:grid-cols-2 gap-5 md:gap-8">
            {wine.tastingNotes.length > 0 && (
              <div>
                <h3 className="font-serif text-xl md:text-2xl text-ink mb-3 md:mb-4">Hương vị</h3>
                <div className="flex flex-wrap gap-2 md:gap-2.5">
                  {wine.tastingNotes.map(note => (
                    <span key={note} className="rounded-full bg-wine-red/8 border border-wine-red/10 px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm text-wine-red font-medium">
                      {note}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {wine.foodPairing.length > 0 && (
              <div>
                <h3 className="font-serif text-xl md:text-2xl text-ink mb-3 md:mb-4">Phù hợp với</h3>
                <div className="flex flex-wrap gap-2 md:gap-2.5">
                  {wine.foodPairing.map(f => (
                    <span key={f} className="rounded-full bg-surface border border-border/40 px-3 md:px-4 py-1.5 md:py-2 text-xs md:text-sm text-graphite font-medium">
                      {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Characteristics */}
          {wine.characteristics && (
            <div className="px-6 md:px-10 pb-8 md:pb-10">
              <h3 className="font-serif text-xl md:text-2xl text-ink mb-4 md:mb-5">Đặc tính</h3>
              <div className="space-y-4 md:space-y-5">
                {Object.entries(wine.characteristics).map(([key, val]) => (
                  <div key={key}>
                    <div className="flex items-center justify-between mb-1.5 md:mb-2">
                      <span className="text-sm md:text-base font-medium text-graphite">{charNames[key] || key}</span>
                      <span className="text-xs md:text-sm text-muted">{val}/5</span>
                    </div>
                    <div className="h-2.5 md:h-3 bg-surface rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-wine-red to-gold rounded-full transition-all duration-700"
                        style={{ width: `${((val as number) / 5) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer: Add to cart */}
        {onAddToCart && (
          <div className="sticky bottom-0 bg-white border-t border-border/30 px-6 md:px-10 py-4 md:py-5">
            <button
              onClick={() => onAddToCart(wine)}
              className="w-full flex items-center justify-center gap-2.5 bg-wine-red text-white rounded-2xl py-4 md:py-5 font-medium text-base md:text-lg shadow-[0_4px_16px_rgba(123,45,78,0.25)] hover:bg-wine-red-dark active:scale-[0.98] transition-all"
            >
              <span className="text-lg md:text-xl">🍷</span>
              <span>Thêm vào hoá đơn • {formatPrice(wine.price)}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
