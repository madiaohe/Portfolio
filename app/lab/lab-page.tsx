'use client';

import { LabMicroscope } from '@/components/blocks/lab-microscope';
import { LAB_SPECIMENS } from '@/lib/lab';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';

export function LabPageClient() {
  const { language } = useSiteLanguage();

  return (
    <main className="lab-page">
      <LabMicroscope
        specimens={LAB_SPECIMENS}
        language={language}
        mode="page"
      />
    </main>
  );
}
