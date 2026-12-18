import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { SITE_CONFIG } from '@/lib/constants';
import { StoreProvider } from '@/store/StoreProvider';
import './globals.css';
import { Cormorant_Garamond, Manrope } from 'next/font/google';
import { cn } from '@/lib/utils';

const manrope = Manrope({ subsets: ['latin'], variable: '--font-body' });
const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
});

export const metadata: Metadata = {
  title: SITE_CONFIG.name,
  description: `${SITE_CONFIG.tagline} Discover GRACE SUITES by MVR in ${SITE_CONFIG.location}.`,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={cn('font-sans', manrope.variable, cormorant.variable)}>
      <body>
        <StoreProvider>
          <SmoothScroll />
          <Navbar />
          <main>{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}
