import Link from 'next/link';
import Reveal from './Reveal';
import { siteConfig } from '@/lib/siteConfig';

// Khối "Liên hệ đặt hàng" đứng ngay trước footer, có mặt trên MỌI trang (gắn trong
// app/layout.js) — thay cho bốn khối chữ "Sẵn sàng chưa? / Gửi tên và địa chỉ cho chúng tôi"
// từng lặp lại ở trang chủ, hai trang dòng sản phẩm và trang chi tiết mẫu.
//
// Trước đây là video motion graphic nền xanh (ctaVideo trên Airtable); đã bỏ vì lệch hẳn kiểu
// nét mực của cả web. Muốn dựng lại video thì lấy từ lịch sử git.
export default function CtaBand() {
  const actions = (
    <div className="cta-band-actions">
      <a className="btn btn-primary btn-lg" href={siteConfig.zaloHref} target="_blank" rel="noopener noreferrer">
        Nhắn Zalo ngay
      </a>
      <a className="btn btn-outline btn-lg" href={siteConfig.phoneHref}>
        Gọi {siteConfig.phoneDisplay}
      </a>
    </div>
  );

  return (
    <section className="section cta-band" id="lien-he-nhanh">
      <div className="container">
        <Reveal as="div" className="cta-card">
          <p className="kicker">Sẵn sàng chưa?</p>
          <h2>Gửi tên và địa chỉ cho chúng tôi</h2>
          <p className="contact-sub">
            Chỉ cần tên và địa chỉ, chúng tôi lo phần còn lại và giao tận nơi. Trả lời trong vòng 2 phút.
          </p>
          {actions}
        </Reveal>
      </div>
    </section>
  );
}
