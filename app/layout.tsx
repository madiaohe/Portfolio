import type { Metadata } from 'next';
import { SiteHeader } from '@/components/blocks/site-header';
import { SiteQuickActions } from '@/components/blocks/site-quick-actions';
import { SiteLanguageProvider } from '@/components/blocks/site-language-provider';
import {
  DEFAULT_OG_IMAGE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from '@/lib/site-metadata';
import Script from 'next/script';
import './globals.css';
import './components.css';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE.url],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Let Vinext initialize the theme before hydration without claiming a raw script node. */}
        <Script
          id="xianyu-theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `(()=>{let theme;try{theme=localStorage.getItem('xianyu-theme')}catch{}document.documentElement.dataset.minimalTheme=theme==='light'||theme==='dark'?theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()`,
          }}
        />
      </head>
      <body>
        <SiteLanguageProvider>
          <SiteHeader />
          {children}
          <SiteQuickActions />
        </SiteLanguageProvider>
      </body>
    </html>
  );
}
