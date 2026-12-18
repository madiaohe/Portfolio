import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectPrototypeOverlay } from '../project-prototype-overlay';
import { getProject, publishedProjects } from '@/lib/projects';
import { buildSocialMetadata, SITE_DESCRIPTION } from '@/lib/site-metadata';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedProjects
    .filter((project) => project.prototype)
    .map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.prototype) return { title: 'Project not found — Xu Xianyu' };
  const title = `${project.title.en} — Interactive Prototype — Xu Xianyu`;
  const description = project.description?.en || SITE_DESCRIPTION;
  const previewImage = project.prototype.previewImage
    ? {
        url: project.prototype.previewImage,
        alt: `${project.title.en} interactive prototype`,
      }
    : undefined;

  return {
    title,
    description,
    ...buildSocialMetadata({
      title,
      description,
      path: `/work/${project.slug}/prototype`,
      image: previewImage,
    }),
  };
}

export default async function ProjectPrototypePage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project?.prototype) notFound();
  return (
    <ProjectPrototypeOverlay
      slug={project.slug}
      title={project.title}
      prototype={project.prototype}
      mode="page"
    />
  );
}
