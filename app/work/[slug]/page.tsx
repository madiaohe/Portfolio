import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProjectDetail } from './project-detail';
import { ProjectShowcase } from './project-showcase';
import { getProject, publishedProjects } from '../../../lib/projects';
import { buildSocialMetadata, SITE_DESCRIPTION } from '@/lib/site-metadata';
import '../../minimal.css';
import '../../detail.css';
import '../../showcase.css';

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
      path: `/work/${project.slug}`,
      image: previewImage,
    }),
  };
}

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  if (project.prototype) return null;
  return project.layout === 'showcase' ? (
    <ProjectShowcase project={project} />
  ) : (
    <ProjectDetail project={project} />
  );
}
