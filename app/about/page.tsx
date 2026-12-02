import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
  title: 'About — Xu Xianyu',
  robots: { index: false, follow: false },
};

// Placeholder route closed until real career details replace lib/about-experiences.ts.
export default function AboutPage() {
  notFound();
}
