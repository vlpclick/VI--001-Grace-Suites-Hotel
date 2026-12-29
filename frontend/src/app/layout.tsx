import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { ScrollChapterRail } from '@/components/effects/ScrollChapterRail';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { SITE_CONFIG } from '@/lib/constants';
import { StoreProvider } from '@/store/StoreProvider';
import './globals.css';

export const metadata: Metadata = {
  title: SITE_CONFIG.name,
  description: `${SITE_CONFIG.tagline} Discover GRACE SUITES By MVR GRAND HOTEL in ${SITE_CONFIG.location}.`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="font-sans">
      <body>
        <StoreProvider>
          <SmoothScroll />
          <ScrollChapterRail />
          <Navbar />
          <main>{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
