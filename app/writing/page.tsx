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
  title: `Writing — ${SITE_NAME}`,
  description: SITE_DESCRIPTION,
  ...buildSocialMetadata({
    title: `Writing — ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    path: '/writing',
  }),
};

export default function WritingIndexPage() {
  return <ReferenceHome view="writing" />;
}
