import type { Metadata } from 'next';
import { AboutRadialTimeline } from './radial-timeline';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';

export const metadata: Metadata = {
  title: `About — ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  ...buildSocialMetadata({
    title: `About — ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    path: '/about',
  }),
};

export default function AboutPage() {
  return <AboutRadialTimeline />;
}
