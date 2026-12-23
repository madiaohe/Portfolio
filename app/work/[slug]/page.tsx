import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectEditorial } from './project-editorial';
import { ProjectNarrative } from './project-narrative';
import { getHeroSlide } from '@/lib/home-gallery';
import { getProject, publishedProjects } from '@/lib/projects';
import { buildSocialMetadata, SITE_DESCRIPTION } from '@/lib/site-metadata';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedProjects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return { title: 'Project not found — Xu Xianyu' };
  const title = `${project.title.en} — Xu Xianyu`;
  const overviewParagraph = project.chapters?.[0]?.blocks.find(
    (block) => block.type === 'paragraph',
  );
  const description =
    project.description?.en ||
    (overviewParagraph?.type === 'paragraph'
      ? overviewParagraph.text.en
      : '') ||
    SITE_DESCRIPTION;
  const heroSlide = getHeroSlide(project.slug);
  const previewImage = heroSlide
    ? { url: heroSlide.image, alt: heroSlide.alt.en }
    : project.cover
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
      path: `/work/${project.slug}`,
      image: previewImage,
    }),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  if (project.layout === 'editorial') {
    return (
      <ProjectEditorial
        project={project}
        canEditHighlights={process.env.NODE_ENV === 'development'}
      />
    );
  }
  return <ProjectNarrative project={project} />;
}
