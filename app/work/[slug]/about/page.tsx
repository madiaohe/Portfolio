import { notFound, redirect } from 'next/navigation';
import { getProject, publishedProjects } from '@/lib/projects';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedProjects
    .filter((project) => project.prototype)
    .map(({ slug }) => ({ slug }));
}

export default async function LegacyProjectAboutPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  redirect(`/work/${project.slug}`);
}
