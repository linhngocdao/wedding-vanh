import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { wedding } from './wedding';

export const metadata: Metadata = {
  icons: { icon: '/assets/chu%CC%9B%CC%83%20hy%CC%89.png' },
  title: `Thiệp cưới | ${wedding.groom} & ${wedding.bride}`,
  description: 'Thân mời bạn đến chung vui trong ngày thành hôn của chúng mình.',
};

export const viewport: Viewport = { themeColor: '#3d5735', viewportFit: 'cover' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
