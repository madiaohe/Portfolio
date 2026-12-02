import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WritingArticle } from './writing-article';
import { WritingShowcase } from './writing-showcase';
import {
  getWritingArticle,
  publishedWritingArticles,
} from '../../../lib/writing';
import { buildSocialMetadata } from '@/lib/site-metadata';
import '../../minimal.css';
import '../../detail.css';
import '../../showcase.css';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return publishedWritingArticles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getWritingArticle(slug);
  if (!article) return { title: 'Article not found — Xu Xianyu' };
  const title = `${article.title.en} — Xu Xianyu`;
  const description = article.description.en;
  const previewImage = article.cover
    ? { url: article.cover.src, alt: article.cover.alt }
    : article.gallery?.[0]
      ? { url: article.gallery[0].src, alt: article.gallery[0].alt }
      : undefined;

  return {
    title,
    description,
    ...buildSocialMetadata({
      title,
      description,
      path: `/writing/${article.slug}`,
      type: 'article',
      publishedTime: article.publishedAt,
      image: previewImage,
    }),
  };
}

export default async function WritingPage({ params }: Props) {
  const { slug } = await params;
  const article = getWritingArticle(slug);
  if (!article) notFound();
  return article.layout === 'showcase' ? (
    <WritingShowcase article={article} />
  ) : (
    <WritingArticle article={article} />
  );
}
