import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { formattedDate, wedding } from './wedding';

const title = `Thiệp cưới ${wedding.groom} & ${wedding.bride}`;
const description = `Trân trọng kính mời bạn đến chung vui trong ngày thành hôn của ${wedding.groom} & ${wedding.bride} – ${formattedDate}.`;
// Shared via Facebook/Zalo/Messenger: 1200×630 JPEG cropped on the couple, made from wedding/DSC01891.JPG.
const shareImage = { url: '/og-cover.jpg', width: 1200, height: 630, alt: `${wedding.groom} và ${wedding.bride}` };

export const metadata: Metadata = {
  // Social apps need absolute image URLs. Netlify sets URL to the site's main address at build time;
  // NEXT_PUBLIC_SITE_URL overrides it if a custom domain is added later.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? 'http://localhost:3000'),
  icons: { icon: '/assets/wedding-hy.png' },
  title,
  description,
  openGraph: {
    type: 'website',
    locale: 'vi_VN',
    siteName: title,
    title,
    description,
    images: [shareImage],
  },
  twitter: { card: 'summary_large_image', title, description, images: [shareImage.url] },
};

export const viewport: Viewport = { themeColor: '#3d5735', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
