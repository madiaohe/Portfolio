import type { Metadata } from 'next';
import { LabPageClient } from './lab-page';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';

export const metadata: Metadata = {
  title: `Lab — ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  ...buildSocialMetadata({
    title: `Lab — ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    path: '/lab',
  }),
};

export default function LabPage() {
  return <LabPageClient />;
}
