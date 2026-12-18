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
  title: `Work — ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  ...buildSocialMetadata({
    title: `Work — ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    path: '/work',
  }),
};

export default function WorkIndexPage() {
  return <ReferenceHome view="projects" />;
}
