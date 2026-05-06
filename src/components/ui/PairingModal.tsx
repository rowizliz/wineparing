'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import type { Wine } from '@/lib/types';
import { WineDetailModal } from './WineDetailModal';

interface PairingSuggestion {
  wine: Wine;
  score: number;
}

interface Props {
  dishName: string;
  suggestions: PairingSuggestion[];
  onWineClick: (wine: Wine) => void;
  onAddToCart?: (wine: Wine, pairedWith?: string) => void;
  onClose: () => void;
}

function formatPrice(p: number): string {
  if (!p) return '';
  return p.toLocaleString('vi-VN') + ' ₫';
}

const typeDot: Record<string, string> = {
  red: 'bg-wine-red',
  white: 'bg-gold',
  rosé: 'bg-pink-400',
  sparkling: 'bg-sky-400',
};

export function PairingModal({ dishName, suggestions, onWineClick, onAddToCart, onClose }: Props) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [selectedWine, setSelectedWine] = useState<Wine | null>(null);
  const startY = useRef(0);
  const contentRef = useRef<HTMLDivElement>(null);

  const handleKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  }, [onClose]);

  useEffect(() => {
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [handleKey]);

  function onTouchStart(e: React.TouchEvent) {
    // Only allow swipe from the header area or when scrolled to top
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
    if (dragY > 100) {
      onClose();
    } else {
      setDragY(0);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[998] flex items-end md:items-center justify-center animate-overlayIn"
      onClick={onClose}
      role="dialog"
      aria-label={`Wine pairing cho ${dishName}`}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="relative flex flex-col w-full md:w-[calc(100%-2rem)] lg:w-[calc(100%-3rem)] md:max-w-5xl max-h-[92vh] md:max-h-[92vh] bg-white rounded-t-[32px] md:rounded-[24px] shadow-modal overflow-hidden animate-slideUp"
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
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-xl border-b border-border/30 px-6 md:px-10 pt-6 md:pt-8 pb-5 md:pb-6">
          <div className="swipe-indicator mb-5 md:hidden" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[11px] md:text-xs uppercase tracking-[0.2em] text-wine-red/80 font-medium mb-1.5">
                ✦ Sommelier AI
              </div>
              <h3 className="font-serif text-2xl md:text-3xl lg:text-4xl text-ink leading-tight">{dishName}</h3>
              <p className="text-sm md:text-base text-muted mt-1.5">{suggestions.length} rượu phù hợp</p>
            </div>
            <button
              onClick={onClose}
              className="shrink-0 w-11 h-11 md:w-12 md:h-12 rounded-full bg-surface/50 border border-transparent flex items-center justify-center text-lg text-muted-light hover:text-wine-red hover:bg-wine-red/5 transition-all"
              aria-label="Đóng"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div ref={contentRef} className="overflow-y-auto flex-1 min-h-0 p-6 md:p-10 pb-10 md:pb-12 space-y-4 md:space-y-5">
          {suggestions.map(({ wine, score }, i) => {
            let badge = 'Phù hợp';
            let badgeClass = 'bg-gold/10 text-gold-dark border-transparent';
            if (score >= 70) { badge = 'Xuất sắc'; badgeClass = 'bg-emerald-50 text-emerald-700 border-emerald-50'; }
            else if (score >= 55) { badge = 'Rất hợp'; badgeClass = 'bg-sky-50 text-sky-700 border-sky-50'; }

            return (
              <button
                key={wine.id}
                onClick={() => setSelectedWine(wine)}
                className="group/wine w-full flex items-center gap-4 md:gap-6 p-4 md:p-6 rounded-[24px] bg-white border border-border/40 hover:border-wine-red/20 hover:shadow-[0_4px_24px_rgba(123,45,78,0.06)] card-press transition-all text-left animate-fadeInStagger"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="w-[72px] h-[72px] md:w-[100px] md:h-[100px] rounded-2xl bg-surface/30 flex items-center justify-center overflow-hidden shrink-0">
                  {wine.imageUrl ? (
                    <img src={wine.imageUrl} alt={wine.name} className="w-[72px] h-[72px] md:w-[100px] md:h-[100px] object-contain bottle-tilt" loading="lazy" />
                  ) : (
                    <span className="text-3xl md:text-4xl">🍷</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0 mb-1">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${typeDot[wine.type] || 'bg-wine-red'}`} />
                    <div className="text-base md:text-lg lg:text-xl font-semibold text-ink truncate">{wine.name}</div>
                  </div>
                  <div className="text-sm md:text-base text-muted truncate">
                    {wine.countryFlag} {wine.region} · {wine.grapes.join(', ')}
                  </div>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-2">
                  <span className={`inline-flex rounded-full border px-3 py-1 text-xs md:text-sm font-medium ${badgeClass}`}>{badge}</span>
                  <div className="font-serif text-lg md:text-xl text-wine-red font-semibold">{formatPrice(wine.price)}</div>
                  {onAddToCart && (
                    <button
                      onClick={(e) => { e.stopPropagation(); onAddToCart(wine, dishName); }}
                      className="w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center bg-wine-red/10 text-wine-red hover:bg-wine-red hover:text-white transition-all text-base md:text-lg font-medium"
                      aria-label={`Thêm ${wine.name} vào hoá đơn`}
                    >
                      +
                    </button>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Wine Detail Modal — nested on top */}
      {selectedWine && (
        <WineDetailModal
          wine={selectedWine}
          onBack={() => setSelectedWine(null)}
          onAddToCart={onAddToCart ? (w) => onAddToCart(w, dishName) : undefined}
        />
      )}
    </div>
  );
}
