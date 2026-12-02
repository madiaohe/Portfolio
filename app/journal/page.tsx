import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

export const metadata: Metadata = {
  title: 'Journal — Xu Xianyu',
  robots: { index: false, follow: false },
};

// Placeholder route closed until published journal entries replace lib/journal-meta.ts.
export default function JournalPage() {
  notFound();
}
