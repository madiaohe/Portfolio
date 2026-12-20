import type { Metadata } from 'next';
import { WritingTuner } from './writing-tuner';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';

export const metadata: Metadata = {
  title: `Writing — ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  ...buildSocialMetadata({
    title: `Writing — ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    path: '/writing',
  }),
};

export default function WritingIndexPage() {
  return <WritingTuner />;
}
