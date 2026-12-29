// Nội dung trang chi tiết 1 mẫu cụ thể (điền từ Airtable).
// Bố cục 2 cột: ảnh + video bên trái, tên/mô tả/giá dính (sticky) bên phải khi cuộn.

import Link from 'next/link';
import Reveal from '@/components/Reveal';
import JsonLd from '@/components/JsonLd';
import VariantGallery from '@/components/VariantGallery';
// Server Component render được Client Component — AddToCartButton cần localStorage nên nó
// mang 'use client', còn trang này vẫn dựng sẵn lúc build.
import AddToCartButton from '@/components/AddToCartButton';
import { siteConfig } from '@/lib/siteConfig';
import { Truck, Nfc, RefreshCw } from 'lucide-react';
import { toPlainText } from '@/lib/airtable';
import { parsePrice } from '@/lib/cartPricing.mjs';
import { localBusinessSchema, breadcrumbSchema, ORG_ID, availabilityOf } from '@/lib/schema';

// Mô tả trong Airtable là chữ tự do: đoạn giới thiệu rồi các dòng "- Nhãn: giá trị", ngăn bằng
// <br> hoặc xuống dòng thật. Tách thành đoạn văn, bảng thông số (dòng có "Nhãn:") và danh sách
// gạch đầu dòng. Chỉ dựng phần tử React, không dangerouslySetInnerHTML: dữ liệu từ Airtable.
function parseDescription(text) {
  const intro = [];
  const specs = [];
  const points = [];
  for (const raw of text.replace(/<br\s*\/?>/gi, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (!/^[-•]\s*/.test(line)) {
      intro.push(line);
      continue;
    }
    const item = line.replace(/^[-•]\s*/, '');
    const spec = item.match(/^([^:]{2,24}):\s*(.+)$/);
    if (spec) specs.push([spec[1].trim(), spec[2].trim()]);
    else points.push(item);
  }
  return { intro, specs, points };
}

const PERKS = [
  { Icon: Truck, text: 'Freeship Hà Nội' },
  { Icon: Nfc, text: 'Chạm NFC hoặc quét QR' },
  { Icon: RefreshCw, text: 'Đổi link bất cứ lúc nào' },
];

export default function VariantDetail({ variant, product, FallbackArt }) {
  // Dùng parsePrice thay vì bóc mọi chữ số: ô Price trên Airtable cho gõ text tự do, và
  // "Liên hệ 0388102842" mà bóc số sẽ khai vào JSON-LD một mức giá 388.102.842đ — Google đọc
  // được, khách thì không, nên kiểu sai này không ai phát hiện ra.
  const priceNumber = parsePrice(variant.price) ?? '';
  const { intro, specs, points } = parseDescription(variant.description || '');

  return (
    <>
      <section className="section variant-detail-section">
        <div className="container">
          <Reveal as="p" className="kicker">
            <Link href={product.href} className="variant-back">← {product.title}</Link>
          </Reveal>

          {/* Không bọc Reveal: ảnh sản phẩm phải hiện ngay, và cột ảnh dính (sticky) khi cuộn. */}
          <div className="pdp" id={variant.slug}>
            <div className="pdp-media">
              <VariantGallery
                images={variant.images || []}
                video={variant.video}
                alt={variant.name}
                fallback={FallbackArt ? <FallbackArt aria-label={product.artLabel} /> : null}
              />
            </div>

            <div className="pdp-info">
              <p className="pdp-kicker">{product.title}</p>
              <h1 className="pdp-title">{variant.name}</h1>
              {variant.price && <p className="pdp-price">{variant.price}</p>}

              <ul className="pdp-perks">
                {PERKS.map(({ Icon, text }) => (
                  <li key={text}><Icon size={16} aria-hidden="true" />{text}</li>
                ))}
              </ul>

              <AddToCartButton variant={variant} />

              <p className="pdp-links">
                <Link href={product.href}>Xem các mẫu khác</Link>
                <Link href="/lien-he">Gọi đặt trực tiếp</Link>
              </p>

              {(intro.length > 0 || specs.length > 0 || points.length > 0) && (
                <div className="pdp-about">
                  <h2>Mô tả sản phẩm</h2>
                  {intro.map((line) => <p key={line}>{line}</p>)}
                  {specs.length > 0 && (
                    <dl className="pdp-specs">
                      {specs.map(([label, value]) => (
                        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
                      ))}
                    </dl>
                  )}
                  {points.length > 0 && (
                    <ul className="pdp-points">
                      {points.map((line) => <li key={line}>{line}</li>)}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            // Phải có mặt ở ĐÂY, không chỉ ở trang chủ: `brand` bên dưới trỏ tới '#org' bằng
            // @id, mà mỗi trang là một tài liệu JSON-LD độc lập — Google không ghép @id giữa
            // các trang. Trước đây trang chi tiết mẫu trỏ tới một thực thể không tồn tại trên
            // chính nó, nên trường `brand` coi như không có.
            localBusinessSchema,
            breadcrumbSchema([
              { name: 'Trang chủ', href: '/' },
              { name: product.title, href: product.href },
              { name: variant.name, href: variant.href },
            ]),
            {
              '@type': 'Product',
              name: variant.name,
              // Mã bản ghi Airtable làm sku: bền qua mọi lần đổi tên mẫu, nhờ đó Google nối
              // đúng một thực thể khi cùng mẫu xuất hiện ở cả trang danh mục lẫn trang này.
              sku: variant.id,
              description: variant.description ? toPlainText(variant.description) : product.body,
              ...(variant.images?.length ? { image: variant.images } : {}),
              brand: { '@id': ORG_ID },
              category: product.title,
              ...(priceNumber
                ? {
                    offers: {
                      '@type': 'Offer',
                      priceCurrency: 'VND',
                      price: priceNumber,
                      availability: availabilityOf(variant),
                      itemCondition: 'https://schema.org/NewCondition',
                      // Google bỏ qua cả khối Offer nếu thiếu url — không có nó thì giá không
                      // bao giờ hiện kèm kết quả tìm kiếm, tức mất đúng phần đáng giá nhất.
                      url: `${siteConfig.siteUrl}${variant.href}`,
                      // Hai mục: Hà Nội 0đ và phần còn lại của Việt Nam theo phí cố định. Mục
                      // Hà Nội hẹp hơn (có addressRegion) nên Google áp nó cho người tìm ở Hà
                      // Nội, còn mục kia phủ các tỉnh — nhờ vậy nhãn "Miễn phí vận chuyển" chỉ
                      // hiện đúng nơi được miễn, không hứa nhầm với khách tỉnh.
                      //
                      // Trước đây chỉ có mục Hà Nội vì phí tỉnh khác chưa chốt con số. Nay giỏ
                      // hàng bắt buộc phải hiện tổng tiền dứt khoát nên phí đã cố định — xem
                      // siteConfig.shippingFlatFee.
                      shippingDetails: [
                        {
                          '@type': 'OfferShippingDetails',
                          shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'VND' },
                          shippingDestination: {
                            '@type': 'DefinedRegion',
                            addressCountry: 'VN',
                            addressRegion: siteConfig.shippingFreeRegion,
                          },
                        },
                        {
                          '@type': 'OfferShippingDetails',
                          shippingRate: {
                            '@type': 'MonetaryAmount',
                            value: siteConfig.shippingFlatFee,
                            currency: 'VND',
                          },
                          shippingDestination: {
                            '@type': 'DefinedRegion',
                            addressCountry: 'VN',
                          },
                        },
                      ],
                    },
                  }
                : {}),
            },
          ],
        }}
      />
    </>
  );
}
