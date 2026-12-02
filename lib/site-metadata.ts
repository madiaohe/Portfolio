import type { Metadata } from 'next';

export const SITE_NAME = 'Xu Xianyu';

export const SITE_DESCRIPTION =
  'Xu Xianyu is an HMI and interaction designer working in equipment manufacturing. Interactive HMI prototypes, case studies, and systems-thinking essays.';

export const SITE_URL =
  process.env.URL ||
  process.env.DEPLOY_PRIME_URL ||
  'https://xuxianyu.netlify.app';

export const DEFAULT_OG_IMAGE = {
  url: '/media/og-cover.png',
  width: 1200,
  height: 630,
  alt: 'Xu Xianyu — HMI & Interaction Designer',
} as const;

export function buildSocialMetadata({
  title,
  description,
  path,
  type = 'website',
  image,
  publishedTime,
}: {
  title: string;
  description: string;
  path: string;
  type?: 'website' | 'article';
  image?: { url: string; alt: string; width?: number; height?: number };
  publishedTime?: string;
}): Pick<Metadata, 'alternates' | 'openGraph' | 'twitter'> {
  const ogImage = image ?? DEFAULT_OG_IMAGE;

  return {
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      title,
      description,
      url: path,
      images: [ogImage],
      ...(type === 'article' && publishedTime
        ? { publishedTime, authors: [SITE_NAME] }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage.url],
    },
  };
}
