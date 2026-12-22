import Link from 'next/link';
import { notFound } from 'next/navigation';
import StoryBlocks from '@/components/StoryBlocks';
import JsonLd from '@/components/JsonLd';
import { stories, getStory } from '@/data/kham-pha';
import { breadcrumbSchema, localBusinessSchema, ORG_ID } from '@/lib/schema';
import { siteConfig } from '@/lib/siteConfig';

export const dynamicParams = false;

export function generateStaticParams() {
  return stories.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const s = getStory(slug);
  if (!s) return {};
  const url = `/kham-pha/${s.slug}`;
  return {
    title: s.title,
    description: s.lead,
    alternates: { canonical: url },
    openGraph: { type: 'article', url, title: s.title, description: s.lead, images: [{ url: s.cover, alt: s.coverAlt }] },
    twitter: { title: s.title, description: s.lead },
  };
}

export default async function StoryPage({ params }) {
  const { slug } = await params;
  const s = getStory(slug);
  if (!s) notFound();
  // 3 bài liên quan: ưu tiên cùng nhóm (kicker), còn lại lấy theo thứ tự.
  const rest = stories.filter((x) => x.slug !== s.slug);
  const others = [...rest.filter((x) => x.kicker === s.kicker), ...rest.filter((x) => x.kicker !== s.kicker)].slice(0, 3);
  const url = `${siteConfig.siteUrl}/kham-pha/${s.slug}`;

  return (
    <article className="section section-tight kp-article">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            localBusinessSchema,
            {
              '@type': 'Article',
              '@id': `${url}#article`,
              headline: s.title,
              description: s.lead,
              image: `${siteConfig.siteUrl}${s.cover}`,
              datePublished: s.date,
              dateModified: s.date,
              inLanguage: 'vi',
              mainEntityOfPage: url,
              author: { '@id': ORG_ID },
              publisher: { '@id': ORG_ID },
            },
            breadcrumbSchema([
              { name: 'Trang chủ', href: '/' },
              { name: 'Khám phá', href: '/kham-pha' },
              { name: s.title, href: `/kham-pha/${s.slug}` },
            ]),
          ],
        }}
      />
      <div className="container kp-wrap">
        <p className="kp-crumb"><Link href="/kham-pha">← Khám phá</Link></p>
        <p className="kicker">{s.kicker}</p>
        <h1 className="kp-title">{s.title}</h1>
        <p className="kp-lead">{s.lead}</p>
        <img className="kp-cover" src={s.cover} alt={s.coverAlt} width="900" height="1200" decoding="async" />
        <StoryBlocks blocks={s.blocks} />

        <aside className="kp-more">
          <h2 className="kp-h">Khám phá thêm</h2>
          <ul>
            {others.map((o) => (
              <li key={o.slug}><Link href={`/kham-pha/${o.slug}`}><span>{o.kicker}</span>{o.title}</Link></li>
            ))}
          </ul>
        </aside>
      </div>
    </article>
  );
}
