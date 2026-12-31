import { ogImages } from '@/lib/siteConfig';
import Link from 'next/link';
import TitleArt from '@/components/TitleArt';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import ProductVariants from '@/components/ProductVariants';
import { getProduct } from '@/data/products';
import { getVariantsByProduct } from '@/lib/airtable';
import { localBusinessSchema, faqSchema, breadcrumbSchema, itemListSchema } from '@/lib/schema';

// "Bảng NFC 10x10cm" là cách MÌNH gọi sản phẩm, không phải cách khách gõ vào Google — không ai
// tìm theo kích thước cả. Cụm thật sự có người tìm là "bảng NFC đánh giá Google Maps" / "bảng
// QR review Google" (xem các trang đang đứng top cho nhóm từ khoá này). Kích thước lùi xuống
// phần mô tả, nơi nó vẫn giúp khách quyết định nhưng không chiếm chỗ của từ khoá trong tiêu đề.
const ogTitle = 'Bảng NFC đánh giá Google Maps 10x10cm';
const ogDescription =
  'Bảng NFC + QR dán tường, quầy thu ngân. Khách chạm hoặc quét là mở thẳng trang đánh giá Google Maps. Freeship Hà Nội, đặt 1 cái cũng giao.';

export const metadata = {
  title: ogTitle,
  description:
    'Bảng NFC đánh giá Google Maps 10x10cm, freeship Hà Nội — tích hợp cả chip NFC và mã QR ngay trên mặt bảng, chống nước, mặt sau có keo dán chắc. Dán lên tường, quầy thu ngân hay mặt bàn, khách chạm hoặc quét QR là mở thẳng trang đánh giá Google Maps, Booking.com, TripAdvisor.',
  alternates: { canonical: '/san-pham/bang-nfc' },
  openGraph: { url: '/san-pham/bang-nfc', title: ogTitle, description: ogDescription, images: ogImages },
  twitter: { title: ogTitle, description: ogDescription },
};

const product = getProduct('bang-nfc');

const faqs = [
  {
    q: 'Bảng NFC có hoạt động qua ốp lưng điện thoại không?',
    a: 'Hầu hết ốp lưng thường không cản NFC. Với ốp quá dày hoặc có tấm chống từ, khách chỉ cần bỏ ốp ra hoặc quét mã QR in sẵn ngay trên bảng thay thế.',
  },
  {
    q: 'Bảng dán có bị bung khi lau chùi thường xuyên không?',
    a: 'Keo mặt sau được chọn để dính chắc trên tường, quầy, mặt bàn hay kính nhưng vẫn dễ bóc ra khi cần thay vị trí.',
  },
  {
    q: 'Đổi link đánh giá sau này có phải làm bảng mới không?',
    a: 'Không cần. Chúng tôi trỏ lại đích đến cho bạn, chiếc bảng đang dán tại quán vẫn dùng bình thường.',
  },
];

export default async function NfcPlatePage() {
  const airtableVariants = await getVariantsByProduct();
  const variants = [...product.variants, ...(airtableVariants['bang-nfc'] || [])];

  return (
    <>
      <section className="page-hero">
        <div className="hero-glow" aria-hidden="true" />
        <div className="container">
          <Reveal as="p" className="kicker">Sản phẩm · Kiểu 1</Reveal>
          <Reveal as="h1">Bảng NFC 10x10cm</Reveal>
          <Reveal as="p" className="page-hero-sub">
            Dán lên tường hay quầy, khách chạm hoặc quét là đánh giá.
          </Reveal>
          <TitleArt name="title-bang-nfc" eager />
        </div>
      </section>

      <section className="section" id="bang-nfc">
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
              { name: 'Bảng NFC đánh giá Google Maps', href: product.href },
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
