// Chụp lại danh mục từ Airtable vào data/snapshot/. Chạy `npm run cap-nhat-san-pham` mỗi khi đổi
// sản phẩm, giá, ảnh "Thiết kế riêng" hoặc video trang chủ, rồi commit + push để lên web.
// Đừng chạy khi `next dev` đang mở (build sẽ đè lên thư mục của nó).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const TABLES = ['variants', 'custom-designs', 'site-media'];
for (const t of TABLES) fs.rmSync(`.cache/airtable-${t}.json`, { force: true });

const run = spawnSync('npx', ['next', 'build'], {
  env: { ...process.env, AIRTABLE_REFRESH: '1' },
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
});
const log = `${run.stdout}${run.stderr}`;

// Chỉ ghi đè bản chụp khi cả ba bảng đọc được trọn vẹn — không để một lượt lỗi làm hỏng nó.
const failed = run.status !== 0 || /\[airtable\]|\[cloudinary\]/.test(log)
  || TABLES.some((t) => !fs.existsSync(`.cache/airtable-${t}.json`));
if (failed) {
  const why = log.split('\n').find((l) => /\[airtable\]|\[cloudinary\]|rror/.test(l)) || 'build lỗi';
  console.error(`KHÔNG cập nhật, bản chụp cũ giữ nguyên.\n${why.slice(0, 300)}`);
  process.exit(1);
}

for (const t of TABLES) fs.copyFileSync(`.cache/airtable-${t}.json`, `data/snapshot/${t}.json`);
const { data } = JSON.parse(fs.readFileSync('data/snapshot/variants.json', 'utf8'));
console.log('Đã cập nhật:', Object.entries(data).map(([k, v]) => `${k} ${v.length} mẫu`).join(', '));
console.log('Kiểm tra bằng `git diff data/snapshot`, rồi commit và push.');
