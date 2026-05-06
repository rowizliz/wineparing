'use client';

import { useState } from 'react';
import { getPairingScore, type WineData, type DishData } from '@/lib/pairing-engine';
import { ImageLightbox } from '../ui/ImageLightbox';
import type { MenuItem, Wine } from '@/lib/types';

interface Props {
  item: MenuItem;
  wines: Wine[];
  onWineClick: (wine: Wine) => void;
  onShowPairing?: (dishName: string, suggestions: any[]) => void;
  onAddToCart?: (item: MenuItem) => void;
  onUpdateQuantity?: (id: string, delta: number) => void;
  cartQuantity?: number;
}

function formatPrice(p: number): string {
  if (!p) return '';
  return p.toLocaleString('vi-VN') + ' ₫';
}

export function MenuCard({ item, wines, onWineClick, onShowPairing, onAddToCart, onUpdateQuantity, cartQuantity = 0 }: Props) {
  const [showLightbox, setShowLightbox] = useState(false);
  const [imgError, setImgError] = useState(false);

  const dish: DishData = {
    id: item.id,
    name: item.name,
    price: item.price,
    pairingTags: item.pairingTags,
  };

  const suggestions = wines
    .map(w => {
      const wineData: WineData = {
        id: w.id,
        name: w.name,
        type: w.type,
        price: w.price,
        pairingTags: w.pairingTags,
        characteristics: w.characteristics as WineData['characteristics'],
      };
      return { wine: w, score: getPairingScore(dish, wineData) };
    })
    .filter(s => s.score > 25)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const hasImage = item.imageUrl && !imgError;

  // Get first letter for monogram placeholder
  const monogram = item.name.charAt(0).toUpperCase();

  return (
    <>
      <article className="group relative overflow-hidden rounded-[20px] bg-white shadow-[0_2px_16px_rgba(42,31,22,0.05)] hover:shadow-[0_8px_32px_rgba(42,31,22,0.09)] hover:-translate-y-0.5 card-press transition-all duration-300">

        <div className="flex gap-4 md:gap-5 p-4 md:p-5 lg:p-6 items-start">
          {/* Image section */}
          <div
            className="relative shrink-0 w-[88px] h-[88px] md:w-[112px] md:h-[112px] lg:w-[130px] lg:h-[130px] rounded-2xl overflow-hidden cursor-pointer bg-gradient-to-br from-champagne/40 via-surface to-champagne/20"
            onClick={() => item.imageUrl && !imgError && setShowLightbox(true)}
          >
            {item.imageUrl && !imgError ? (
              <>
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="absolute inset-0 w-full h-full object-cover transition-all duration-500 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                  onError={() => setImgError(true)}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/8 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              </>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-serif text-[28px] md:text-[34px] lg:text-[40px] text-wine-red/20 font-light select-none">
                  {monogram}
                </span>
              </div>
            )}
          </div>

          {/* Content section */}
          <div className="flex-1 min-w-0">
            {/* Name */}
            <div className="mb-1.5 md:mb-2">
              <h3 className="font-serif text-[17px] md:text-[19px] lg:text-[22px] font-semibold text-ink leading-snug tracking-tight">
                {item.name}
              </h3>
              {item.nameEn && (
                <p className="text-[12px] md:text-[13px] text-muted italic mt-0.5 leading-snug">
                  {item.nameEn}
                </p>
              )}
            </div>

            {/* Price + Add button */}
            <div className="flex items-center gap-2 mb-2">
              {(item.price || item.priceUnit) && (
                <div className="flex items-baseline gap-1.5">
                  <span className="inline-block font-serif text-[15px] md:text-[17px] lg:text-[19px] text-wine-red font-semibold whitespace-nowrap">
                    {formatPrice(item.price)}
                  </span>
                  {item.priceUnit && (
                    <span className="text-[10px] md:text-[11px] text-muted/70">{item.priceUnit}</span>
                  )}
                </div>
              )}

              {/* Add to cart / quantity controls */}
              <div className="ml-auto shrink-0">
                {cartQuantity > 0 ? (
                  <div className="flex items-center gap-0">
                    <button
                      onClick={() => onUpdateQuantity?.(item.id, -1)}
                      className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center bg-surface/80 text-muted hover:text-wine-red hover:bg-wine-red/5 transition-all text-base font-medium"
                    >
                      −
                    </button>
                    <span className="w-6 text-center text-[13px] font-semibold text-ink">{cartQuantity}</span>
                    <button
                      onClick={() => onAddToCart?.(item)}
                      className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center bg-wine-red text-white hover:bg-wine-red-dark transition-all text-base font-medium"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => onAddToCart?.(item)}
                    className="w-7 h-7 md:w-8 md:h-8 rounded-full flex items-center justify-center bg-wine-red/10 text-wine-red hover:bg-wine-red hover:text-white transition-all text-base font-medium"
                    aria-label={`Thêm ${item.name}`}
                  >
                    +
                  </button>
                )}
              </div>
            </div>

            {/* Description — always show full */}
            {item.description && (
              <p className="text-[12px] md:text-[13px] text-muted leading-relaxed">
                {item.description}
              </p>
            )}

            {/* Pairing button — below description */}
            {suggestions.length > 0 && (
              <button
                onClick={() => onShowPairing?.(item.name, suggestions)}
                className="inline-flex items-center gap-1.5 mt-2.5 md:mt-3 bg-wine-red/90 backdrop-blur-sm text-white rounded-full pl-2 pr-3 py-1 md:pl-2.5 md:pr-3.5 md:py-1.5 shadow-[0_2px_8px_rgba(123,45,78,0.25)] hover:bg-wine-red hover:shadow-[0_4px_12px_rgba(123,45,78,0.3)] active:scale-95 transition-all"
                aria-label={`${suggestions.length} gợi ý rượu cho ${item.name}`}
              >
                <span className="text-[12px] md:text-[13px]">🍷</span>
                <span className="text-[10px] md:text-[11px] font-medium whitespace-nowrap">Gợi ý rượu vang</span>
              </button>
            )}
          </div>
        </div>
      </article>

      {showLightbox && item.imageUrl && (
        <ImageLightbox
          src={item.imageUrl}
          alt={item.name}
          onClose={() => setShowLightbox(false)}
        />
      )}
    </>
  );
}
