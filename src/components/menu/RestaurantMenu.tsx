'use client';

import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MenuCard } from './MenuCard';
import { MenuCardSkeleton } from './MenuCardSkeleton';
import { PairingModal } from '../ui/PairingModal';
import { CartModal, type CartItem } from '../ui/CartModal';
import { WineGrid } from '../wine/WineGrid';
import { WineDetail } from '../wine/WineDetail';
import type { Restaurant, MenuItem, Wine } from '@/lib/types';

interface Props {
  restaurant: Restaurant;
  menuItems: MenuItem[];
  wines: Wine[];
}

type View = 'menu' | 'wines' | 'wine-detail';

function normalize(s: string): string {
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

const BATCH_SIZE = 12;

export function RestaurantMenu({ restaurant, menuItems, wines }: Props) {
  const [view, setView] = useState<View>('menu');
  const [prevView, setPrevView] = useState<View>('menu');
  const [transitioning, setTransitioning] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedWine, setSelectedWine] = useState<Wine | null>(null);
  const [pairingData, setPairingData] = useState<{dishName: string, suggestions: any[]} | null>(null);
  const [wineTypeFilter, setWineTypeFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [visibleCount, setVisibleCount] = useState(BATCH_SIZE);
  const [heroOffset, setHeroOffset] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showCart, setShowCart] = useState(false);

  const debouncedSearch = useDebounce(searchInput, 200);

  const heroRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const menuTopRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number>(0);
  const menuScrollPosRef = useRef<number>(0);
  const menuVisibleCountRef = useRef<number>(BATCH_SIZE);
  const restoringScrollRef = useRef<boolean>(false);

  const categories = useMemo(
    () => ['all', ...Array.from(new Set(menuItems.map(m => m.category)))],
    [menuItems]
  );

  useEffect(() => {
    if (searchInput !== debouncedSearch) setIsSearching(true);
    else setIsSearching(false);
  }, [searchInput, debouncedSearch]);

  const filteredItems = useMemo(() => {
    let items = selectedCategory === 'all'
      ? menuItems
      : menuItems.filter(m => m.category === selectedCategory);

    if (debouncedSearch.trim()) {
      const q = normalize(debouncedSearch.trim());
      items = items.filter(m =>
        normalize(m.name).includes(q) ||
        (m.nameEn && normalize(m.nameEn).includes(q)) ||
        (m.description && normalize(m.description).includes(q))
      );
    }
    return items;
  }, [menuItems, selectedCategory, debouncedSearch]);

  const filteredWines = useMemo(
    () => wineTypeFilter === 'all' ? wines : wines.filter(w => w.type === wineTypeFilter),
    [wines, wineTypeFilter]
  );

  const groupedItems = useMemo(() => {
    const visible = filteredItems.slice(0, visibleCount);
    const groups: { category: string; icon: string; items: MenuItem[] }[] = [];
    let current: typeof groups[0] | null = null;
    for (const item of visible) {
      if (!current || current.category !== item.category) {
        current = { category: item.category, icon: item.categoryIcon || '', items: [] };
        groups.push(current);
      }
      current.items.push(item);
    }
    return groups;
  }, [filteredItems, visibleCount]);

  useEffect(() => {
    if (!restoringScrollRef.current) {
      setVisibleCount(BATCH_SIZE);
    }
  }, [selectedCategory, debouncedSearch]);

  // Parallax
  useEffect(() => {
    if (view !== 'menu') return;
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        ticking = true;
        rafRef.current = requestAnimationFrame(() => {
          const y = window.scrollY;
          setHeroOffset(y * 0.3);
          setShowScrollTop(y > 400);
          ticking = false;
        });
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      cancelAnimationFrame(rafRef.current);
    };
  }, [view]);

  // Infinite scroll
  useEffect(() => {
    if (view !== 'menu') return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && visibleCount < filteredItems.length) {
          const nextBatch = filteredItems.slice(visibleCount, visibleCount + BATCH_SIZE);
          nextBatch.forEach(item => {
            if (item.imageUrl) {
              const img = new Image();
              img.src = item.imageUrl;
            }
          });
          setVisibleCount(prev => Math.min(prev + BATCH_SIZE, filteredItems.length));
        }
      },
      { rootMargin: '300px' }
    );
    obs.observe(sentinel);
    return () => obs.disconnect();
  }, [view, visibleCount, filteredItems]);

  function switchView(newView: View) {
    if (newView === view) return;
    if (view === 'menu') {
      menuScrollPosRef.current = window.scrollY;
      menuVisibleCountRef.current = visibleCount;
    }
    if (newView === 'menu' && menuScrollPosRef.current > 0) {
      setPrevView(view);
      setView('menu');
      return;
    }
    setTransitioning(true);
    setPrevView(view);
    setTimeout(() => {
      setView(newView);
      setTransitioning(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 150);
  }

  useEffect(() => {
    if (view === 'menu' && menuScrollPosRef.current > 0) {
      restoringScrollRef.current = true;
      setVisibleCount(menuVisibleCountRef.current);
      const timer = setTimeout(() => {
        window.scrollTo({ top: menuScrollPosRef.current, behavior: 'instant' });
        menuScrollPosRef.current = 0;
        restoringScrollRef.current = false;
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [view]);

  function handleWineClick(wine: Wine) {
    if (view === 'menu') {
      menuScrollPosRef.current = window.scrollY;
      menuVisibleCountRef.current = visibleCount;
    }
    setSelectedWine(wine);
    switchView('wine-detail');
  }

  function handleBack() {
    if (view === 'wine-detail') {
      setSelectedWine(null);
      const backTo = prevView === 'wine-detail' ? 'wines' : prevView;
      if (backTo === 'menu') {
        setPrevView(view);
        setView('menu');
      } else {
        switchView(backTo);
      }
    }
  }

  function handleCategoryChange(cat: string) {
    setSelectedCategory(cat);
    menuTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Cart functions
  const addFoodToCart = useCallback((item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id && c.type === 'food');
      if (existing) {
        return prev.map(c => c.id === item.id && c.type === 'food' ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { id: item.id, name: item.name, nameEn: item.nameEn || undefined, price: item.price, quantity: 1, type: 'food' as const, imageUrl: item.imageUrl || undefined }];
    });
  }, []);

  const addWineToCart = useCallback((wine: Wine, pairedWith?: string) => {
    setCart(prev => {
      const existing = prev.find(c => c.id === wine.id && c.type === 'wine');
      if (existing) {
        // If already in cart, just increment quantity (keep existing pairing note)
        return prev.map(c => c.id === wine.id && c.type === 'wine' ? { ...c, quantity: c.quantity + 1 } : c);
      }
      return [...prev, { id: wine.id, name: wine.name, price: wine.price, quantity: 1, type: 'wine' as const, imageUrl: wine.imageUrl || undefined, pairedWith }];
    });
  }, []);

  const updateCartQuantity = useCallback((id: string, delta: number) => {
    setCart(prev => {
      return prev.map(c => {
        if (c.id === id) {
          const newQ = c.quantity + delta;
          return newQ <= 0 ? null : { ...c, quantity: newQ };
        }
        return c;
      }).filter(Boolean) as CartItem[];
    });
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartTotal = cart.reduce((sum, c) => sum + c.quantity, 0);

  const getCartQuantity = useCallback((id: string) => {
    return cart.find(c => c.id === id)?.quantity || 0;
  }, [cart]);

  const viewClass = transitioning ? 'opacity-0 scale-[0.98] transition-all duration-150' : 'opacity-100 scale-100 transition-all duration-300';

  return (
    <div className="min-h-screen min-h-[100dvh] pb-24 md:pb-32 relative overflow-hidden">
      {/* Decorative background */}
      <div className="fixed inset-0 pointer-events-none mesh-line opacity-[0.18]" />
      <div className="fixed -top-24 -right-24 w-72 h-72 rounded-full bg-wine-red/8 blur-3xl pointer-events-none" />
      <div className="fixed top-52 -left-24 w-72 h-72 rounded-full bg-gold/16 blur-3xl pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass-bg shadow-[0_1px_12px_rgba(42,31,22,0.04)] px-3 md:px-6 lg:px-5 py-2.5 md:py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 md:gap-3 min-w-0">
            <div className="relative w-9 h-9 md:w-12 md:h-12 rounded-xl md:rounded-2xl bg-white shadow-soft border border-border flex items-center justify-center overflow-hidden shrink-0">
              <div className="absolute inset-0 bg-gradient-to-br from-wine-red/12 via-transparent to-gold/20" />
              <span className="relative text-base md:text-xl">🍷</span>
            </div>
            <div className="min-w-0">
              <div className="font-serif text-lg md:text-2xl lg:text-2xl leading-none text-gradient-wine tracking-wide truncate">SÉLECTION</div>
              <span className="text-[10px] md:text-xs tracking-[0.2em] uppercase text-muted-light block mt-0.5">
                Digital Sommelier
              </span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-light border border-border/40 bg-white/50 rounded-full px-4 py-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-wine-red animate-pulse" />
            Live pairing
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className={`relative z-10 max-w-5xl mx-auto px-3 md:px-6 lg:px-5 pt-3 md:pt-6 ${viewClass}`}>
        {view === 'menu' && (
          <div className="animate-fadeIn">
            {/* Hero with parallax */}
            <section
              ref={heroRef}
              className="futuristic-panel rounded-2xl md:rounded-3xl p-4 md:p-8 lg:p-8 mb-3 md:mb-6 relative overflow-hidden"
            >
              <div
                className="absolute right-[-40px] top-[-40px] w-40 h-40 rounded-full border border-wine-red/10 parallax-slow"
                style={{ transform: `translateY(${heroOffset * 0.5}px)` }}
              />
              <div
                className="absolute right-8 bottom-6 w-20 h-20 rounded-full bg-gold/10 blur-2xl parallax-slow"
                style={{ transform: `translateY(${-heroOffset * 0.3}px)` }}
              />
              <div
                className="absolute left-[-20px] bottom-[-20px] w-32 h-32 rounded-full border border-gold/15 parallax-slow animate-float"
                style={{ transform: `translateY(${heroOffset * 0.2}px)` }}
              />
              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full bg-wine-red/5 text-wine-red border border-wine-red/10 px-4 py-1.5 text-xs font-semibold tracking-widest uppercase mb-4 md:mb-5">
                  <span>AI Pairing Menu</span>
                </div>
                {/* Hero font: clamp(28px, 6vw, 64px) */}
                <h1 className="font-serif text-[clamp(28px,6vw,64px)] leading-[0.9] text-ink tracking-tight mb-2 md:mb-4">
                  Menu<br />
                  <span className="text-gradient-wine">Nhà Hàng</span>
                </h1>
                <p className="text-sm md:text-base text-text-dim leading-relaxed max-w-md mb-4 md:mb-6">
                  {restaurant.name} • Thực đơn số với gợi ý rượu vang theo phong cách sommelier.
                </p>
                <div className="flex flex-wrap gap-2">
                  <span className="rounded-full bg-white/60 border border-white px-3.5 md:px-4 py-1.5 text-xs text-graphite shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    {menuItems.length} món
                  </span>
                  <span className="rounded-full bg-white/60 border border-white px-3.5 md:px-4 py-1.5 text-xs text-graphite shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    {categories.length - 1} danh mục
                  </span>
                  <span className="rounded-full bg-white/60 border border-white px-3.5 md:px-4 py-1.5 text-xs text-graphite shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                    {wines.length} chai pairing
                  </span>
                </div>
              </div>
            </section>

            {/* Search bar: full width, 44px touch target */}
            <div ref={menuTopRef} className="mb-3 md:mb-5">
              <div className="relative md:max-w-2xl md:mx-auto">
                <span className="absolute left-3.5 md:left-4 top-1/2 -translate-y-1/2 text-muted text-base md:text-lg">🔍</span>
                <input
                  type="text"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  placeholder="Tìm món ăn..."
                  className="w-full pl-11 md:pl-12 pr-12 py-3.5 md:py-4 rounded-full bg-white/80 border border-white text-sm md:text-base text-ink placeholder:text-muted/70 focus:outline-none focus:bg-white focus:shadow-[0_8px_30px_rgba(123,45,78,0.08)] transition-all shadow-[0_2px_12px_rgba(0,0,0,0.03)] min-h-[48px] md:min-h-[56px]"
                />
                {isSearching && (
                  <span className="absolute right-12 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-wine-red/30 border-t-wine-red rounded-full animate-spin" />
                )}
                {searchInput && (
                  <button
                    onClick={() => setSearchInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-surface flex items-center justify-center text-xs text-muted-light hover:text-wine-red transition-colors min-h-[44px] min-w-[44px]"
                    aria-label="Xóa tìm kiếm"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Desktop/iPad landscape: sidebar + content | Mobile/iPad portrait: full width */}
            <div className="xl:flex xl:gap-6">
              {/* Sidebar category nav (xl: 1280px+ = large desktop) */}
              <aside className="hidden xl:block xl:w-52 xl:shrink-0 xl:sticky xl:top-[80px] xl:self-start xl:max-h-[calc(100vh-100px)] xl:overflow-y-auto hide-scrollbar">
                <div className="text-[10px] uppercase tracking-widest text-muted font-semibold mb-3">Danh mục</div>
                <div className="space-y-1">
                  {categories.map(cat => {
                    const icon = cat === 'all' ? '✨' : (menuItems.find(m => m.category === cat)?.categoryIcon || '');
                    const label = cat === 'all' ? 'Tất cả' : cat;
                    const active = selectedCategory === cat;
                    const count = cat === 'all' ? menuItems.length : menuItems.filter(m => m.category === cat).length;
                    return (
                      <button
                        key={cat}
                        onClick={() => handleCategoryChange(cat)}
                        className={`w-full flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium transition-all text-left min-h-[48px] ${
                          active
                            ? 'bg-wine-red/5 text-wine-red font-semibold'
                            : 'text-graphite hover:bg-surface/50 hover:text-wine-red'
                        }`}
                      >
                        <span className="text-lg">{icon}</span>
                        <span className="flex-1 truncate">{label}</span>
                        <span className={`text-xs ${active ? 'text-wine-red/70' : 'text-muted'}`}>{count}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>

              {/* Main content area */}
              <div className="flex-1 min-w-0">
                {/* Horizontal category pills (mobile + iPad) */}
                <div className="xl:hidden sticky top-[52px] md:top-[68px] z-40 -mx-3 md:-mx-6 px-3 md:px-6 py-2 md:py-3 glass-bg shadow-[0_4px_12px_rgba(42,31,22,0.04)] mb-3 md:mb-5">
                  <div className="flex gap-1.5 md:gap-2.5 overflow-x-auto hide-scrollbar scroll-momentum">
                    {categories.map(cat => {
                      const icon = cat === 'all' ? '✨' : (menuItems.find(m => m.category === cat)?.categoryIcon || '');
                      const label = cat === 'all' ? 'Tất cả' : cat;
                      const active = selectedCategory === cat;
                      const count = cat === 'all' ? menuItems.length : menuItems.filter(m => m.category === cat).length;
                      return (
                        <button
                          key={cat}
                          onClick={() => handleCategoryChange(cat)}
                          className={`shrink-0 px-4 md:px-6 py-2 md:py-3 rounded-full border text-xs md:text-sm font-medium transition-all whitespace-nowrap btn-ripple min-h-[40px] md:min-h-[48px] ${
                            active
                              ? 'bg-wine-red text-white border-wine-red shadow-[0_4px_12px_rgba(123,45,78,0.2)] font-semibold'
                              : 'bg-white/60 border-transparent text-graphite shadow-[0_2px_8px_rgba(0,0,0,0.02)] hover:border-wine-red/20 hover:text-wine-red hover:bg-white'
                          }`}
                        >
                          {icon} {label} <span className="opacity-50 ml-1 font-normal">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Results count */}
                <div className="flex items-center justify-between mb-3 md:mb-4">
                  <div className="min-w-0">
                    <div className="text-[10px] md:text-[11px] uppercase tracking-widest text-muted font-semibold">
                      {debouncedSearch ? 'Kết quả tìm kiếm' : 'Đang hiển thị'}
                    </div>
                    <div className="font-serif text-xl md:text-2xl text-ink">
                      {filteredItems.length} món
                      {visibleCount < filteredItems.length && (
                        <span className="text-xs md:text-sm text-muted font-sans ml-2">
                          (đã tải {Math.min(visibleCount, filteredItems.length)})
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="h-px flex-1 mx-3 md:mx-5 bg-gradient-to-r from-border via-wine-red/20 to-transparent" />
                </div>

                {/* Menu items */}
                {filteredItems.length === 0 ? (
                  <div className="futuristic-panel rounded-2xl md:rounded-3xl p-8 md:p-12 text-center">
                    <div className="text-4xl md:text-5xl mb-3 md:mb-4">🔍</div>
                    <p className="text-muted-light font-serif text-lg md:text-xl">Không tìm thấy món nào</p>
                    <p className="text-xs md:text-sm text-muted mt-2">Thử từ khóa khác hoặc chọn danh mục</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {groupedItems.map((group, gi) => (
                      <div key={group.category}>
                        {/* Category section header */}
                        {(selectedCategory === 'all' || debouncedSearch) && (
                          <div className="flex items-center gap-2 md:gap-3 mt-4 md:mt-6 mb-3 md:mb-4 first:mt-0">
                            <div className="flex items-center gap-1.5 md:gap-2.5 rounded-full bg-white/60 border border-white px-4 md:px-5 py-2 md:py-2.5 shadow-[0_2px_8px_rgba(0,0,0,0.02)]">
                              <span className="text-lg md:text-xl">{group.icon}</span>
                              <span className="text-xs md:text-sm font-semibold text-graphite uppercase tracking-widest">{group.category}</span>
                              <span className="text-xs text-muted/60 ml-1 font-medium">{group.items.length}</span>
                            </div>
                            <div className="flex-1 h-px bg-gradient-to-r from-border to-transparent" />
                          </div>
                        )}

                        {/* Single col mobile, 2-col tablet+ with better gap */}
                        <div className="grid gap-3 md:gap-4 lg:gap-5 md:grid-cols-2">
                          {group.items.map((item, i) => (
                            <div
                              key={item.id}
                              className="animate-fadeInStagger"
                              style={{ animationDelay: `${(gi * 3 + i) * 40}ms` }}
                            >
                              <MenuCard
                                item={item}
                                wines={wines}
                                onWineClick={handleWineClick}
                                onShowPairing={(dishName, suggestions) => setPairingData({dishName, suggestions})}
                                onAddToCart={addFoodToCart}
                                onUpdateQuantity={updateCartQuantity}
                                cartQuantity={getCartQuantity(item.id)}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    {/* Infinite scroll sentinel */}
                    {visibleCount < filteredItems.length && (
                      <div ref={sentinelRef} className="py-6 md:py-8 grid gap-3 md:gap-4 md:grid-cols-2">
                        <MenuCardSkeleton />
                        <MenuCardSkeleton />
                        <div className="hidden md:block"><MenuCardSkeleton /></div>
                        <div className="hidden md:block"><MenuCardSkeleton /></div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {view === 'wines' && (
          <WineGrid
            wines={filteredWines}
            typeFilter={wineTypeFilter}
            onTypeChange={setWineTypeFilter}
            onWineClick={handleWineClick}
            onAddToCart={addWineToCart}
            getCartQuantity={getCartQuantity}
            onUpdateCartQuantity={updateCartQuantity}
          />
        )}

        {view === 'wine-detail' && selectedWine && (
          <WineDetail
            wine={selectedWine}
            allWines={wines}
            onBack={handleBack}
            onWineClick={handleWineClick}
          />
        )}
      </main>

      {/* Floating bottom nav: compact, safe area */}
      <nav className="fixed bottom-4 md:bottom-8 left-1/2 -translate-x-1/2 z-[200] glass-bg shadow-[0_4px_20px_rgba(42,31,22,0.06)] rounded-full px-1 md:px-2 py-1 md:py-1.5 flex gap-0.5 md:gap-1.5 pb-safe">
        <button
          onClick={() => switchView('menu')}
          className={`flex items-center gap-0 md:gap-2 rounded-full px-4 md:px-6 py-2.5 md:py-3 text-xs md:text-sm font-medium tracking-wide transition-all btn-ripple min-h-[44px] md:min-h-[48px] ${
            view === 'menu' ? 'bg-wine-red text-white shadow-[0_2px_10px_rgba(123,45,78,0.2)]' : 'text-graphite hover:bg-white/50'
          }`}
        >
          <span className="text-base md:text-lg">🍽️</span>
          <span className="hidden md:inline ml-1.5">Thực đơn</span>
        </button>
        <button
          onClick={() => switchView('wines')}
          className={`flex items-center gap-0 md:gap-2 rounded-full px-4 md:px-6 py-2.5 md:py-3 text-xs md:text-sm font-medium tracking-wide transition-all btn-ripple min-h-[44px] md:min-h-[48px] ${
            view === 'wines' || view === 'wine-detail' ? 'bg-wine-red text-white shadow-[0_2px_10px_rgba(123,45,78,0.2)]' : 'text-graphite hover:bg-white/50'
          }`}
        >
          <span className="text-base md:text-lg">🍷</span>
          <span className="hidden md:inline ml-1.5">Rượu vang</span>
        </button>
        {/* Cart button */}
        <button
          onClick={() => setShowCart(true)}
          className="relative flex items-center gap-0 md:gap-2 rounded-full px-4 md:px-6 py-2.5 md:py-3 text-xs md:text-sm font-medium tracking-wide transition-all btn-ripple min-h-[44px] md:min-h-[48px] text-graphite hover:bg-white/50"
        >
          <span className="text-base md:text-lg">📝</span>
          <span className="hidden md:inline ml-1.5">Hoá đơn</span>
          {cartTotal > 0 && (
            <span className="absolute -top-1 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-wine-red text-white text-[10px] font-semibold flex items-center justify-center px-1 shadow-[0_2px_6px_rgba(123,45,78,0.3)]">
              {cartTotal}
            </span>
          )}
        </button>
      </nav>

      {/* Scroll to top */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-20 md:bottom-28 right-3 md:right-6 z-[199] w-10 h-10 md:w-12 md:h-12 rounded-full bg-white border border-border shadow-card flex items-center justify-center text-wine-red hover:scale-110 hover:shadow-glow transition-all scroll-top-btn animate-fadeIn min-h-[44px] min-w-[44px]"
          aria-label="Lên đầu trang"
        >
          ↑
        </button>
      )}

      {/* Root-level Modal to avoid stacking context clipping */}
      {pairingData && (
        <PairingModal
          dishName={pairingData.dishName}
          suggestions={pairingData.suggestions}
          onWineClick={(wine) => {
            setPairingData(null);
            handleWineClick(wine);
          }}
          onAddToCart={addWineToCart}
          onClose={() => setPairingData(null)}
        />
      )}
      {showCart && (
        <CartModal
          items={cart}
          onUpdateQuantity={updateCartQuantity}
          onClear={clearCart}
          onClose={() => setShowCart(false)}
        />
      )}
    </div>
  );
}
