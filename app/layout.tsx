import type { Metadata } from 'next';
import { CoexistBrandChrome } from '@/components/blocks/coexist-brand-chrome';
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
import '@/components/blocks/coexist-brand-chrome.css';

const COEXIST_INTRO_INIT_SCRIPT = `(()=>{try{if(location.pathname!=='/')return;if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const nav=performance.getEntriesByType?.('navigation')?.[0];const t=nav&&'type'in nav?nav.type:'navigate';if(t==='back_forward')return;if(t!=='reload'&&document.referrer){const ref=new URL(document.referrer);if(ref.origin===location.origin&&ref.pathname!=='/')return}const d=document.documentElement;d.dataset.coexistIntro='pending';setTimeout(()=>{if(d.dataset.coexistIntro==='pending')delete d.dataset.coexistIntro},3500)}catch{}})()`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: 'any' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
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
        <Script
          id="coexist-intro-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: COEXIST_INTRO_INIT_SCRIPT }}
        />
      </head>
      <body>
        <SiteLanguageProvider>
          <CoexistBrandChrome />
          <SiteHeader />
          {children}
          <SiteQuickActions />
        </SiteLanguageProvider>
      </body>
    </html>
  );
}
