import { ogImages } from '@/lib/siteConfig';
import BlogCard from '@/components/BlogCard';
import TitleArt from '@/components/TitleArt';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import { siteConfig } from '@/lib/siteConfig';
import { getAllPosts } from '@/lib/blog';
import { localBusinessSchema, breadcrumbSchema, ORG_ID } from '@/lib/schema';

// Danh sách bài blog (/blog). Bài lấy từ content/blog/*.md — xem lib/blog.js.
//
// Mục đích là SEO và để trợ lý AI (ChatGPT, Perplexity…) có nội dung hữu ích để trích dẫn:
// người ta tìm "cách tăng đánh giá Google Maps" nhiều hơn hẳn tìm tên sản phẩm. Mỗi bài trả lời
// thật một câu hỏi, rồi mới dẫn sang sản phẩm.

const TITLE = 'Blog — Kinh nghiệm tăng đánh giá Google Maps cho quán';
const DESCRIPTION =
  'Hướng dẫn thực tế: lấy link đánh giá Google Maps, xin review đúng luật của Google, trả lời đánh giá xấu, dùng thẻ NFC và mã QR tại quán.';

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: '/blog' },
  openGraph: { url: '/blog', title: TITLE, description: DESCRIPTION, images: ogImages },
  twitter: { title: TITLE, description: DESCRIPTION },
};

export default function BlogIndex() {
  const posts = getAllPosts();

  return (
    <>
      <section className="page-hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container">
          <Reveal as="p" className="kicker">Blog</Reveal>
          <Reveal as="h1">Kinh nghiệm tăng đánh giá cho quán</Reveal>
          <Reveal as="p" className="page-hero-sub">
            Hướng dẫn ngắn, làm được ngay.
          </Reveal>
          <TitleArt name="title-blog" eager />
        </div>
      </section>

      <section className="section">
        <div className="container">
          {posts.length === 0 ? (
            <p className="blog-empty">Chưa có bài viết nào.</p>
          ) : (
            <ul className="blog-list">
              {posts.map((p, i) => (
                <Reveal as="li" key={p.slug} className="blog-card" delay={Math.min(i, 5) * 60}>
                  <BlogCard post={p} />
                </Reveal>
              ))}
            </ul>
          )}
        </div>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            localBusinessSchema,
            breadcrumbSchema([
              { name: 'Trang chủ', href: '/' },
              { name: 'Blog', href: '/blog' },
            ]),
            {
              '@type': 'Blog',
              '@id': `${siteConfig.siteUrl}/blog#blog`,
              name: TITLE,
              description: DESCRIPTION,
              url: `${siteConfig.siteUrl}/blog`,
              inLanguage: 'vi-VN',
              publisher: { '@id': ORG_ID },
              blogPost: posts.map((p) => ({
                '@type': 'BlogPosting',
                headline: p.title,
                url: `${siteConfig.siteUrl}${p.href}`,
                datePublished: p.date,
              })),
            },
          ],
        }}
      />
    </>
  );
}
