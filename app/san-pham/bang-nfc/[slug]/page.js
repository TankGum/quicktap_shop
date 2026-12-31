import { ogImages } from '@/lib/siteConfig';
import { notFound } from 'next/navigation';
import VariantDetail from '@/components/VariantDetail';
import { NfcPlateArt } from '@/components/illustrations';
import { getProduct } from '@/data/products';
import { getVariantBySlug, getVariantSlugs, toPlainText } from '@/lib/airtable';

const PRODUCT_ID = 'bang-nfc';
const product = getProduct(PRODUCT_ID);

export async function generateStaticParams() {
  return getVariantSlugs(PRODUCT_ID);
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const variant = await getVariantBySlug(PRODUCT_ID, slug);
  if (!variant) return {};

  const title = `${variant.name} — ${product.title}`;
  // <meta description>/OG bắt buộc văn bản thuần — <br> gõ tay trong Airtable phải bỏ đi,
  // không thì hiện thành chữ "<br>" xấu xí trên kết quả tìm kiếm Google.
  const description = variant.description ? toPlainText(variant.description) : product.body;

  return {
    title,
    description,
    alternates: { canonical: variant.href },
    openGraph: { url: variant.href, title, description, images: variant.image ? [{ url: variant.image }] : ogImages },
    twitter: { title, description },
  };
}

export default async function BangNfcVariantPage({ params }) {
  const { slug } = await params;
  const variant = await getVariantBySlug(PRODUCT_ID, slug);
  if (!variant) notFound();

  return <VariantDetail variant={variant} product={product} FallbackArt={NfcPlateArt} />;
}
