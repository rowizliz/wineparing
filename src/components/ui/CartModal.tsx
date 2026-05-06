'use client';

import { useEffect, useCallback, useRef, useState } from 'react';

export interface CartItem {
  id: string;
  name: string;
  nameEn?: string;
  price: number;
  quantity: number;
  type: 'food' | 'wine';
  imageUrl?: string;
  pairedWith?: string; // dish name this wine was suggested for
}

interface Props {
  items: CartItem[];
  onUpdateQuantity: (id: string, delta: number) => void;
  onClear: () => void;
  onClose: () => void;
}

function formatPrice(p: number): string {
  return p.toLocaleString('vi-VN') + ' ₫';
}

export function CartModal({ items, onUpdateQuantity, onClear, onClose }: Props) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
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
    if (dragY > 100) onClose();
    else setDragY(0);
  }

  const foodItems = items.filter(i => i.type === 'food');
  const wineItems = items.filter(i => i.type === 'wine');
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <div
      className="fixed inset-0 z-[998] flex items-end md:items-center justify-center animate-overlayIn"
      onClick={onClose}
      role="dialog"
      aria-label="Hoá đơn tạm tính"
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div
        className="relative flex flex-col w-full md:w-[calc(100%-2rem)] lg:w-[calc(100%-3rem)] md:max-w-4xl max-h-[92vh] md:max-h-[92vh] bg-white rounded-t-[32px] md:rounded-[24px] shadow-modal overflow-hidden animate-slideUp"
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
        <div className="sticky top-0 z-10 bg-white/90 backdrop-blur-xl border-b border-border/30 px-6 md:px-8 pt-6 md:pt-7 pb-4 md:pb-5">
          <div className="swipe-indicator mb-4 md:hidden" />
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-[10px] md:text-[11px] uppercase tracking-[0.2em] text-wine-red/80 font-medium mb-1">
                ✦ Hoá đơn tạm tính
              </div>
              <h3 className="font-serif text-2xl md:text-3xl lg:text-4xl text-ink leading-tight">
                {totalItems} món
              </h3>
            </div>
            <div className="flex items-center gap-2">
              {items.length > 0 && (
                <button
                  onClick={onClear}
                  className="text-[11px] md:text-xs text-muted hover:text-wine-red transition-colors px-3 py-1.5 rounded-full hover:bg-wine-red/5"
                >
                  Xoá tất cả
                </button>
              )}
              <button
                onClick={onClose}
                className="shrink-0 w-10 h-10 md:w-11 md:h-11 rounded-full bg-surface/50 flex items-center justify-center text-muted-light hover:text-wine-red hover:bg-wine-red/5 transition-all"
                aria-label="Đóng"
              >
                ✕
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        <div ref={contentRef} className="overflow-y-auto flex-1 min-h-0 px-6 md:px-8 py-5 md:py-6">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">🛒</div>
              <p className="font-serif text-lg text-muted">Chưa có món nào</p>
              <p className="text-xs text-muted/70 mt-1">Thêm món ăn hoặc rượu vang từ menu</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Food section */}
              {foodItems.length > 0 && (
                <div>
                  <div className="text-[10px] uppercase tracking-[0.15em] text-muted font-medium mb-3">
                    🍽️ Món ăn ({foodItems.length})
                  </div>
                  <div className="space-y-2">
                    {foodItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3 py-2">
                        {/* Thumbnail */}
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-champagne/40 to-surface overflow-hidden shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="font-serif text-wine-red/20 text-sm">{item.name.charAt(0)}</span>
                            </div>
                          )}
                        </div>
                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] md:text-sm font-medium text-ink truncate">{item.name}</div>
                          <div className="text-[11px] md:text-xs text-muted">{formatPrice(item.price)}</div>
                        </div>
                        {/* Quantity controls */}
                        <div className="flex items-center gap-0 shrink-0">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-wine-red hover:bg-wine-red/5 transition-all text-lg"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-semibold text-ink">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-wine-red hover:bg-wine-red/5 transition-all text-lg"
                          >
                            +
                          </button>
                        </div>
                        {/* Line total */}
                        <div className="font-serif text-[13px] md:text-sm text-wine-red font-semibold w-20 text-right shrink-0">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Wine section */}
              {wineItems.length > 0 && (
                <div>
                  <div className="text-[10px] uppercase tracking-[0.15em] text-muted font-medium mb-3">
                    🍷 Rượu vang ({wineItems.length})
                  </div>
                  <div className="space-y-2">
                    {wineItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3 py-2">
                        <div className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-br from-champagne/20 to-surface overflow-hidden shrink-0 flex items-center justify-center">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt="" className="h-9 md:h-11 w-auto object-contain" />
                          ) : (
                            <span className="text-lg">🍷</span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] md:text-sm font-medium text-ink truncate">{item.name}</div>
                          <div className="text-[11px] md:text-xs text-muted">{formatPrice(item.price)}</div>
                          {item.pairedWith && (
                            <div className="text-[10px] md:text-[11px] text-wine-red/60 italic mt-0.5 truncate">
                              ↳ Pairing với {item.pairedWith}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-0 shrink-0">
                          <button
                            onClick={() => onUpdateQuantity(item.id, -1)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-wine-red hover:bg-wine-red/5 transition-all text-lg"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-semibold text-ink">{item.quantity}</span>
                          <button
                            onClick={() => onUpdateQuantity(item.id, 1)}
                            className="w-8 h-8 rounded-full flex items-center justify-center text-muted hover:text-wine-red hover:bg-wine-red/5 transition-all text-lg"
                          >
                            +
                          </button>
                        </div>
                        <div className="font-serif text-[13px] md:text-sm text-wine-red font-semibold w-20 text-right shrink-0">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer — Total */}
        {items.length > 0 && (
          <div className="sticky bottom-0 bg-white border-t border-border/30 px-6 md:px-8 py-4 md:py-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-[10px] uppercase tracking-[0.15em] text-muted font-medium">Tổng tạm tính</div>
                <div className="font-serif text-2xl md:text-3xl lg:text-4xl text-ink font-semibold mt-0.5">
                  {formatPrice(subtotal)}
                </div>
              </div>
              <div className="text-[11px] text-muted/60 text-right max-w-[140px]">
                Chưa bao gồm VAT và phí dịch vụ
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
