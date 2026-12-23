import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLabSpecimenBySlug, LAB_SPECIMENS } from '@/lib/lab';
import {
  buildSocialMetadata,
  SITE_DESCRIPTION,
  SITE_NAME,
} from '@/lib/site-metadata';
import { LabSpecimenRunner } from './lab-specimen-runner';

export function generateStaticParams() {
  return LAB_SPECIMENS.map((specimen) => ({ slug: specimen.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const specimen = getLabSpecimenBySlug(slug);
  if (!specimen) {
    return {
      title: `Not Found — ${SITE_NAME}`,
    };
  }

  const title = `${specimen.title.en} — Lab — ${SITE_NAME}`;
  const description = specimen.summary.en || SITE_DESCRIPTION;

  return {
    title,
    description,
    ...buildSocialMetadata({
      title,
      description,
      path: `/lab/${specimen.slug}`,
    }),
  };
}

export default async function LabSpecimenPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const specimen = getLabSpecimenBySlug(slug);
  if (!specimen) notFound();

  return <LabSpecimenRunner specimen={specimen} />;
}
