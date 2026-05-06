'use client';

import { useEffect, useCallback, useRef, useState } from 'react';

interface Props {
  src: string;
  alt: string;
  onClose: () => void;
}

export function ImageLightbox({ src, alt, onClose }: Props) {
  const [dragY, setDragY] = useState(0);
  const [dragging, setDragging] = useState(false);
  const startY = useRef(0);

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
    if (dragY > 120) {
      onClose();
    } else {
      setDragY(0);
    }
  }

  const opacity = Math.max(0.3, 1 - dragY / 300);

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center animate-overlayIn"
      onClick={onClose}
      role="dialog"
      aria-label={alt}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" style={{ opacity }} />
      <div
        className="relative max-w-[90vw] max-h-[85vh] sm:max-w-[80vw] md:max-w-[70vw] animate-scaleIn"
        style={{
          transform: `translateY(${dragY}px)`,
          transition: dragging ? 'none' : 'transform 0.3s ease',
        }}
        onClick={e => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        {/* Swipe indicator */}
        <div className="swipe-indicator mx-auto mb-3 sm:hidden" />

        <img
          src={src}
          alt={alt}
          className="max-w-full max-h-[85vh] object-contain rounded-3xl shadow-modal select-none"
          draggable={false}
        />
        <button
          onClick={onClose}
          className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-white border border-border shadow-card flex items-center justify-center text-graphite hover:text-wine-red hover:scale-110 transition-all"
          aria-label="Đóng"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
