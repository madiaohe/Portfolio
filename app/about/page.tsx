import type { Metadata } from 'next';
import { ReferenceHome } from '../reference-home';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';
import '../minimal.css';
import '../gallery-home.css';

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
  return <ReferenceHome view="about" />;
}
