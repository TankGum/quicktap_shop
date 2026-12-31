import { ogImages } from '@/lib/siteConfig';
import Link from 'next/link';
import TitleArt from '@/components/TitleArt';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import ProductVariants from '@/components/ProductVariants';
import { getProduct } from '@/data/products';
import { getVariantsByProduct } from '@/lib/airtable';
import { localBusinessSchema, faqSchema, breadcrumbSchema, itemListSchema } from '@/lib/schema';

// "A6" là khổ giấy, không phải từ khoá — khách tìm "standee QR review Google Maps" hoặc
// "standee đánh giá google map để bàn". Khổ giấy lùi xuống mô tả (xem ghi chú cùng loại ở
// trang bảng NFC).
const ogTitle = 'Standee QR review Google Maps để bàn';
const ogDescription =
  'Standee để bàn QR + NFC, đứng vững trên quầy thu ngân. Khách quét hoặc chạm là mở thẳng trang đánh giá. Freeship Hà Nội.';

export const metadata = {
  title: ogTitle,
  description:
    'Standee QR review Google Maps để bàn (khổ A6), freeship Hà Nội — tích hợp QR + NFC, đứng vững trên quầy thu ngân, khách quét QR hoặc chạm NFC là mở thẳng trang đánh giá Google Maps, Booking.com, TripAdvisor. In theo logo quán, giao toàn quốc.',
  alternates: { canonical: '/san-pham/standee' },
  openGraph: { url: '/san-pham/standee', title: ogTitle, description: ogDescription, images: ogImages },
  twitter: { title: ogTitle, description: ogDescription },
};

const product = getProduct('standee');

const faqs = [
  {
    q: 'Standee có bị đổ khi khách va vào không?',
    a: 'Chân đế được thiết kế thấp và rộng, giữ vững trên quầy thu ngân hay mặt bàn. Nếu bị va mạnh xô đổ cũng không vỡ vì chất liệu nhẹ, dễ dựng lại.',
  },
  {
    q: 'Khách cần tới gần mới quét được mã QR không?',
    a: 'Mã QR in rõ nét và tương phản cao, quét thoải mái từ khoảng 30–50 cm bằng camera điện thoại.',
  },
  {
    q: 'Đổi link đánh giá sau này có phải làm standee mới không?',
    a: 'Không cần. Chúng tôi trỏ lại đích đến cho bạn, standee đang đặt trên quầy vẫn dùng bình thường.',
  },
];

export default async function StandeePage() {
  const airtableVariants = await getVariantsByProduct();
  const variants = [...product.variants, ...(airtableVariants.standee || [])];

  return (
    <>
      <section className="page-hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container">
          <Reveal as="p" className="kicker">Sản phẩm · Kiểu 2</Reveal>
          <Reveal as="h1">Standee để bàn A6</Reveal>
          <Reveal as="p" className="page-hero-sub">
            Đặt trên quầy hay từng bàn, khách chạm hoặc quét là đánh giá.
          </Reveal>
          <TitleArt name="title-standee" eager />
        </div>
      </section>

      <section className="section" id="standee">
        <div className="container">
          {/* Vào trang là thấy ngay các mẫu thật. Trước đây chỗ này còn một thẻ giới thiệu
              (ảnh + tên + mô tả + nút đặt hàng) nhưng nó chỉ nhắc lại đúng những gì hero ngay
              trên vừa nói, đẩy lưới mẫu — thứ khách vào đây để xem — xuống dưới màn hình. */}
          <Reveal as="div">
            <ProductVariants variants={variants} />
          </Reveal>

          <Reveal as="p" className="products-note">
            Đặt 1 cái cũng nhận — đặt từ 2 cái được giá tốt hơn.{' '}
            <Link href="/lien-he">Liên hệ để báo giá theo số lượng</Link>.
          </Reveal>
        </div>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            localBusinessSchema,
            breadcrumbSchema([
              { name: 'Trang chủ', href: '/' },
              { name: 'Standee QR review Google Maps', href: product.href },
            ]),
            itemListSchema(variants, {
              name: ogTitle,
              category: 'Thiết bị marketing tại điểm bán',
            }),
            faqSchema(faqs),
          ],
        }}
      />
    </>
  );
}