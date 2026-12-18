import type { Metadata } from 'next';
import { GalleryHome } from './gallery-home';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';
import './minimal.css';
import './gallery-home.css';

export const metadata: Metadata = {
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  ...buildSocialMetadata({
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    path: '/',
  }),
};

export default function HomePage() {
  return <GalleryHome />;
}
