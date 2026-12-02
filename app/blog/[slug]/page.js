import Link from 'next/link';
import { notFound } from 'next/navigation';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import { siteConfig } from '@/lib/siteConfig';
import { getAllPosts, getPost, formatDate, sizedImage } from '@/lib/blog';
import BlogCard from '@/components/BlogCard';
import ProgressiveImg from '@/components/ProgressiveImg';
import { localBusinessSchema, breadcrumbSchema, ORG_ID } from '@/lib/schema';
import { getVariantsByProduct } from '@/lib/airtable';
import { parsePrice } from '@/lib/cartPricing.mjs';
import { PRODUCTS_HREF } from '@/data/products';

// Trang một bài blog (/blog/<slug>). Nội dung là HTML do lib/blog.js dựng từ file Markdown
// TRONG REPO — nguồn tin cậy (mình tự viết, đi qua git), nên render bằng
// dangerouslySetInnerHTML là chấp nhận được. Tuyệt đối không dùng cách này cho dữ liệu khách
// nhập hay dữ liệu Airtable.

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return {};
  // Ảnh khi dán link lên Facebook/Zalo: ảnh bìa của bài (Cloudinary thì xin bản 1200px).
  const ogImages = post.cover ? [{ url: sizedImage(post.cover, 1200), alt: post.coverAlt }] : undefined;
  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: post.href },
    openGraph: {
      type: 'article',
      url: post.href,
      title: post.title,
      description: post.description,
      publishedTime: post.date,
      modifiedTime: post.updated,
      ...(ogImages ? { images: ogImages } : {}),
    },
    twitter: { title: post.title, description: post.description, ...(ogImages ? { images: ogImages } : {}) },
  };
}

// Giá trả theo tháng rẻ nhất đang bán — cho khối kêu gọi cuối bài. Lấy từ Airtable như mọi
// chỗ khác, không gõ tay vào bài viết (bài viết sống lâu hơn giá).
async function cheapestMonthly() {
  const all = Object.values(await getVariantsByProduct()).flat();
  return all
    .filter((v) => parsePrice(v.upfrontPrice) !== null && parsePrice(v.monthlyFee) !== null)
    .sort((a, b) => parsePrice(a.upfrontPrice) - parsePrice(b.upfrontPrice))[0] || null;
}

export default async function BlogPost({ params }) {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) notFound();

  const others = getAllPosts().filter((p) => p.slug !== slug).slice(0, 3);
  const monthly = await cheapestMonthly();

  return (
    <>
      <section className="page-hero blog-hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container">
          <Reveal as="p" className="kicker">
            <Link href="/blog" className="variant-back">← Blog</Link>
          </Reveal>
          <Reveal as="h1">{post.title}</Reveal>
          <Reveal as="p" className="blog-meta blog-meta-hero">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            {post.updated !== post.date && <> · cập nhật <time dateTime={post.updated}>{formatDate(post.updated)}</time></>}
            {' · '}{post.minutes} phút đọc
          </Reveal>
          {post.cover && (
            <Reveal as="figure" className="blog-cover" delay={80}>
              {/* Ảnh bìa nằm ở màn hình đầu tiên — tải ngay, không lazy. */}
              <ProgressiveImg src={post.cover} alt={post.coverAlt} loading="eager" sizes="(min-width: 980px) 920px, 100vw" />
            </Reveal>
          )}
        </div>
      </section>

      <section className="section blog-section">
        <div className="container blog-layout">
          {post.toc.length >= 3 && (
            <nav className="blog-toc" aria-label="Mục lục bài viết">
              <p className="blog-toc-title">Trong bài này</p>
              <ol>
                {post.toc.map((h) => (
                  <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>
                ))}
              </ol>
            </nav>
          )}

          <article className="blog-article">
            <div className="blog-body" dangerouslySetInnerHTML={{ __html: post.html }} />

            <aside className="blog-cta">
              <p className="blog-cta-title">Để khách để lại đánh giá chỉ bằng một chạm</p>
              <p>
                Bảng NFC và standee QR của {siteConfig.brandName} mở thẳng trang viết đánh giá
                Google Maps của quán — khách không phải tìm tên quán, không phải cài app.
                {monthly && (
                  <> Chỉ từ <b>{monthly.upfrontPrice}</b> lúc mua + {monthly.monthlyFee}/tháng.</>
                )}
              </p>
              <div className="blog-cta-actions">
                <Link className="btn btn-primary" href={PRODUCTS_HREF}>Xem sản phẩm</Link>
                <a className="btn btn-ghost" href={siteConfig.zaloHref} target="_blank" rel="noopener">Nhắn Zalo tư vấn</a>
              </div>
            </aside>
          </article>
        </div>
      </section>

      {others.length > 0 && (
        <section className="section section-alt">
          <div className="container">
            <h2 className="blog-more-title">Bài viết khác</h2>
            <ul className="blog-list">
              {others.map((p) => (
                <li key={p.slug} className="blog-card">
                  <BlogCard post={p} as="h3" showDate={false} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            localBusinessSchema,
            breadcrumbSchema([
              { name: 'Trang chủ', href: '/' },
              { name: 'Blog', href: '/blog' },
              { name: post.title, href: post.href },
            ]),
            {
              '@type': 'BlogPosting',
              headline: post.title,
              description: post.description,
              url: `${siteConfig.siteUrl}${post.href}`,
              mainEntityOfPage: `${siteConfig.siteUrl}${post.href}`,
              datePublished: post.date,
              dateModified: post.updated,
              inLanguage: 'vi-VN',
              ...(post.cover
                ? { image: post.cover.startsWith('http') ? sizedImage(post.cover, 1200) : `${siteConfig.siteUrl}${post.cover}` }
                : {}),
              ...(post.tags.length ? { keywords: post.tags.join(', ') } : {}),
              author: { '@id': ORG_ID },
              publisher: { '@id': ORG_ID },
              isPartOf: { '@id': `${siteConfig.siteUrl}/blog#blog` },
            },
          ],
        }}
      />
    </>
  );
}
