import Link from 'next/link';
import Reveal from '@/components/Reveal';
import InstagramFeed from '@/components/InstagramFeed';
import { stories } from '@/data/kham-pha';
import { siteConfig } from '@/lib/siteConfig';
import JsonLd from '@/components/JsonLd';
import { breadcrumbSchema } from '@/lib/schema';
import SocialLinks from '@/components/SocialLinks';

const title = 'Khám phá QuickTap: câu chuyện từ các quán';
const description =
  'Ảnh thật từ quầy các quán đang dùng QuickTap, câu chuyện về màu thẻ riêng của từng quán và hệ sinh thái QuickTap Review, QuickTap Hospitality.';

export const metadata = {
  title,
  description,
  alternates: { canonical: '/kham-pha' },
  openGraph: { url: '/kham-pha', title, description },
  twitter: { title, description },
};

export default function KhamPhaPage() {
  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'CollectionPage',
              '@id': `${siteConfig.siteUrl}/kham-pha#page`,
              name: title,
              description,
              url: `${siteConfig.siteUrl}/kham-pha`,
              inLanguage: 'vi',
              mainEntity: {
                '@type': 'ItemList',
                itemListElement: stories.map((st, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  url: `${siteConfig.siteUrl}/kham-pha/${st.slug}`,
                  name: st.title,
                })),
              },
            },
            breadcrumbSchema([
              { name: 'Trang chủ', href: '/' },
              { name: 'Khám phá', href: '/kham-pha' },
            ]),
          ],
        }}
      />
      <section className="section section-tight">
        <div className="container">
          <Reveal as="header" className="section-head">
            <p className="kicker">Khám phá</p>
            <h1>Câu chuyện từ những quán <em className="marker marker-yellow">đang dùng QuickTap</em></h1>
            <p className="section-sub">
              Ảnh chụp thật tại quầy, những chiếc thẻ mang màu riêng của từng quán, và cách các
              sản phẩm cùng nhà QuickTap cùng làm việc.
            </p>
          </Reveal>

          <ul className="kp-cards">
            {stories.map((s, i) => (
              <Reveal as="li" key={s.slug} delay={i * 80}>
                <Link href={`/kham-pha/${s.slug}`} className="kp-card">
                  <span className="kp-card-media">
                    <img src={s.cover} alt={s.coverAlt} width="900" height="1200" loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
                  </span>
                  <span className="kp-card-body">
                    <span className="kicker">{s.kicker}</span>
                    <strong>{s.title}</strong>
                    <span className="kp-card-lead">{s.lead}</span>
                    <span className="kp-card-more">Đọc tiếp →</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <InstagramFeed />

      <section className="section section-alt">
        <div className="container">
          <Reveal as="header" className="section-head">
            <p className="kicker">Theo dõi QuickTap</p>
            <h2>Cập nhật mỗi ngày trên mạng xã hội</h2>
          </Reveal>
          <SocialLinks variant="card" />
        </div>
      </section>
    </>
  );
}
