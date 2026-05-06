import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#FAFAF8',
};

export const metadata: Metadata = {
  title: 'Sélection — Wine & Pairing',
  description: 'Hệ sinh thái menu kỹ thuật số và gợi ý rượu vang cho nhà hàng',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Sélection',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body className="min-h-screen overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
