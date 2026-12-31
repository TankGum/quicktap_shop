import fs from 'node:fs';
import path from 'node:path';

// Đọc logo trong public/assets/khach-hang/ lúc build; tên file là tên quán. File "mau-*" là logo
// mẫu nên bị bỏ qua — chưa có logo thật thì cả khối không hiện.
export default function CustomerLogos() {
  const files = fs
    .readdirSync(path.join(process.cwd(), 'public/assets/khach-hang'))
    .filter((f) => /\.(png|jpe?g|webp|svg)$/i.test(f) && !f.startsWith('mau-'))
    .sort((a, b) => a.localeCompare(b, 'vi'));
  if (!files.length) return null;

  // Hai hàng trôi ngược chiều. Mỗi hàng chép đôi danh sách để vòng lặp liền mạch.
  const rows = [files, [...files.slice(files.length >> 1), ...files.slice(0, files.length >> 1)]];

  // Điện thoại: cả cụm 4 cột trôi chéo. Một "ô gạch" là mọi logo (bù cho tròn hàng), lát 2×2
  // rồi dịch đúng một ô gạch thì vòng lặp liền mạch.
  const rowCount = Math.ceil(files.length / 4);
  const cloud = Array.from({ length: rowCount * 2 * 8 }, (_, i) => {
    const r = Math.floor(i / 8) % rowCount;
    return files[(r * 4 + (i % 4)) % files.length];
  });

  return (
    <section className="section customers" id="khach-hang" aria-label="Khách hàng">
      {rows.map((row, r) => (
        <ul className="customers-row" key={r} aria-hidden={r > 0 || undefined}>
          {[...row, ...row].map((f, i) => (
            <li key={i} aria-hidden={i >= row.length || undefined} style={{ animationDelay: `${-(i % 5) * 0.8}s` }}>
              <img fetchPriority="low" src={`/assets/khach-hang/${encodeURIComponent(f)}`} alt={f.replace(/\.\w+$/, '')} decoding="async" />
            </li>
          ))}
        </ul>
      ))}
      <div className="customers-cloud" style={{ '--rows': rowCount }} aria-hidden="true">
        <ul>
          {cloud.map((f, i) => (
            <li key={i}>
              <img src={`/assets/khach-hang/${encodeURIComponent(f)}`} alt="" fetchPriority="low" decoding="async" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
