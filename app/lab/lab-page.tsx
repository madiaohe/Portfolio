'use client';

import { LabBench } from '@/components/blocks/lab-bench';
import { LAB_SPECIMENS } from '@/lib/lab';
import { useSiteLanguage } from '@/lib/hooks/use-site-language';

export function LabPageClient() {
  const { language } = useSiteLanguage();

  return <LabBench specimens={LAB_SPECIMENS} language={language} />;
}
