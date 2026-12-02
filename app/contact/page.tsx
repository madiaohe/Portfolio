import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Contact — Xu Xianyu',
  robots: { index: false, follow: false },
};

// Placeholder route closed until real contact channels replace contact-experience.tsx.
export default function ContactPage() {
  notFound();
}
