import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Decorative mesh background */}
      <div className="absolute inset-0 mesh-line opacity-40 pointer-events-none" />

      <div className="relative z-10 text-center max-w-lg">
        {/* Logo icon */}
        <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-wine-red to-wine-red-dark flex items-center justify-center text-4xl shadow-glow animate-pulseGlow">
          🍷
        </div>

        {/* Title */}
        <h1 className="font-serif text-5xl text-gradient-wine mb-2 tracking-wide">
          SÉLECTION
        </h1>
        <p className="text-gold text-xs tracking-[0.2em] uppercase mb-8 font-medium">
          Wine & Pairing Ecosystem
        </p>

        {/* Description */}
        <div className="futuristic-panel rounded-3xl px-8 py-6 mb-10">
          <p className="text-text-dim text-sm leading-relaxed">
            Hệ sinh thái menu kỹ thuật số và gợi ý rượu vang cho nhà hàng.
            Mỗi nhà hàng có menu riêng, thực khách quét QR để khám phá.
          </p>
        </div>

        {/* CTA buttons */}
        <div className="flex flex-col gap-3">
          <Link
            href="/r/ngoc-boi"
            className="px-8 py-3 rounded-pill bg-wine-red text-white hover:bg-wine-red-dark transition-all text-sm font-medium shadow-soft"
          >
            🍽️ Demo: Nhà Hàng Ngọc Bội
          </Link>
          <Link
            href="/admin"
            className="px-8 py-3 rounded-pill border border-border-light text-text-dim hover:border-wine-red hover:text-wine-red transition-all text-sm"
          >
            ⚙️ Admin Panel (Coming Soon)
          </Link>
        </div>

        {/* Footer note */}
        <p className="mt-12 text-muted text-xs tracking-wide">
          Powered by Sélection Ecosystem
        </p>
      </div>
    </div>
  );
}
