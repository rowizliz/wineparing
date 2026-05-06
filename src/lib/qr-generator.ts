import QRCode from 'qrcode';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

export interface QROptions {
  width?: number;
  margin?: number;
  color?: {
    dark?: string;
    light?: string;
  };
}

/**
 * Generate QR code data URL for a restaurant
 */
export async function generateRestaurantQR(
  slug: string,
  table?: number,
  options?: QROptions
): Promise<string> {
  let url = `${APP_URL}/r/${slug}`;
  if (table) url += `?table=${table}`;

  const qrOptions = {
    width: options?.width || 300,
    margin: options?.margin || 2,
    color: {
      dark: options?.color?.dark || '#C9A96E', // gold
      light: options?.color?.light || '#0D0D0D', // dark bg
    },
    errorCorrectionLevel: 'M' as const,
  };

  return QRCode.toDataURL(url, qrOptions);
}

/**
 * Generate QR code as SVG string
 */
export async function generateRestaurantQRSvg(
  slug: string,
  table?: number,
  options?: QROptions
): Promise<string> {
  let url = `${APP_URL}/r/${slug}`;
  if (table) url += `?table=${table}`;

  const qrOptions = {
    width: options?.width || 300,
    margin: options?.margin || 2,
    color: {
      dark: options?.color?.dark || '#C9A96E',
      light: options?.color?.light || '#0D0D0D',
    },
    type: 'svg' as const,
  };

  return QRCode.toString(url, qrOptions);
}
