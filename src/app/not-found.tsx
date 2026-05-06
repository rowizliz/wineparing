export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
      <div className="absolute inset-0 mesh-line opacity-30 pointer-events-none" />
      <div className="relative z-10">
        <div className="text-6xl mb-6">🍷</div>
        <h1 className="font-serif text-3xl text-gradient-wine mb-2">
          Không tìm thấy trang
        </h1>
        <p className="text-text-dim text-sm mb-8">
          Trang bạn tìm không tồn tại trên hệ thống Sélection.
        </p>
        <a
          href="/"
          className="px-6 py-2.5 rounded-pill bg-wine-red text-white hover:bg-wine-red-dark transition-all text-sm font-medium shadow-soft"
        >
          Về trang chủ
        </a>
      </div>
    </div>
  );
}
