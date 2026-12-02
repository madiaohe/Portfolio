import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProject, publishedProjects } from '@/lib/projects';
import { buildSocialMetadata, SITE_DESCRIPTION } from '@/lib/site-metadata';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedProjects
    .filter((project) => project.prototype)
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = getProject((await params).slug);
  if (!project?.prototype) return { title: 'Project not found — Xu Xianyu' };
  const title = `${project.title.en} — Project notes — Xu Xianyu`;
  const description = project.description?.en || SITE_DESCRIPTION;
  const previewImage = project.cover
    ? { url: project.cover.src, alt: project.cover.alt }
    : project.gallery?.[0]
      ? { url: project.gallery[0].src, alt: project.gallery[0].alt }
      : undefined;

  return {
    title,
    description,
    ...buildSocialMetadata({
      title,
      description,
      path: `/work/${project.slug}/about`,
      image: previewImage,
    }),
  };
}

export default async function ProjectAboutPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project?.prototype) notFound();
  // The shared layout supplies both views so switching never remounts the iframe.
  return null;
}
