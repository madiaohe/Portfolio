import type { Metadata } from 'next';
import { ReferenceHome } from './reference-home';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';
import './minimal.css';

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
  return <ReferenceHome />;
}
