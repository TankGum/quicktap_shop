// Đọc bài blog từ content/blog/*.md LÚC BUILD (server-only, không chạy trong trình duyệt).
//
// Vì sao file Markdown trong repo chứ không phải Airtable: bài viết là nội dung dài, sửa theo
// từng câu, cần xem lại lịch sử sửa — đúng thứ git làm tốt. Thêm bài = thêm một file .md rồi
// build lại; không có dịch vụ ngoài nào để hỏng lúc build.
//
// Mỗi file có khối frontmatter ở đầu:
//
//   ---
//   title: Cách lấy link đánh giá Google Maps của quán
//   description: Câu tóm tắt 1–2 dòng — dùng cho <meta description>, thẻ bài và JSON-LD.
//   date: 2026-12-02
//   updated: 2026-12-02        (không bắt buộc)
//   tags: google maps, review  (không bắt buộc, cách nhau bằng dấu phẩy)
//   draft: true                (không bắt buộc — có dòng này thì bài KHÔNG được build)
//   cover: /assets/blog/ten-anh.webp   (ảnh bìa — file trong public/ hoặc link Cloudinary)
//   coverAlt: Mô tả ảnh bìa cho người khiếm thị và Google Images
//   ---
//
// Ảnh trong bài: cú pháp Markdown thường, chữ trong ngoặc kép là chú thích hiện dưới ảnh:
//   ![mô tả ảnh](/assets/blog/ten-anh.webp "Chú thích dưới ảnh")
//
// NGUỒN ẢNH: chỉ dùng ảnh mình chụp (sản phẩm thật trên Cloudinary) hoặc ảnh giấy phép cho dùng
// thương mại (CC0 từ StockSnap/Rawpixel…). Ghi nguồn từng ảnh vào content/blog-image-credits.json.
// Không lấy ảnh tìm thấy trên Google Images — phần lớn có bản quyền.
//
// Tên file (bỏ đuôi .md) là slug: content/blog/the-nfc-la-gi.md -> /blog/the-nfc-la-gi.

import fs from 'node:fs';
import path from 'node:path';
import { marked } from 'marked';

const BLOG_DIR = path.join(process.cwd(), 'content', 'blog');

// Frontmatter dạng "khoá: giá trị" mỗi dòng — cố ý KHÔNG kéo cả thư viện YAML vào chỉ để đọc
// năm sáu trường chữ. Giá trị bọc nháy kép/đơn thì bỏ nháy.
function parseFrontmatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw);
  if (!m) return { data: {}, body: raw };
  const data = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z][\w-]*)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    data[kv[1]] = kv[2].trim().replace(/^(['"])(.*)\1$/, '$2');
  }
  return { data, body: raw.slice(m[0].length) };
}

// Bỏ dấu để làm id cho tiêu đề mục (mục lục và link #...). Cùng cách với slugify ở airtable.js.
function headingId(text) {
  return String(text)
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd').replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// Ảnh Cloudinary thì xin bản đã nén đúng cỡ (cùng cách ProgressiveImg làm), ảnh trong public/
// thì để nguyên — đã thu nhỏ sẵn lúc thêm vào repo.
export function sizedImage(src, width = 1200) {
  const marker = '/image/upload/';
  const at = String(src).indexOf(marker);
  if (at === -1) return src;
  return `${src.slice(0, at + marker.length)}f_auto,q_auto,c_limit,w_${width}/${src.slice(at + marker.length)}`;
}

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

function render(body) {
  const toc = [];
  const renderer = new marked.Renderer();
  // Ảnh -> <figure> có chú thích. Lazy-load vì ảnh trong bài nằm dưới màn hình đầu tiên.
  renderer.image = function ({ href, title, text }) {
    const img = `<img src="${esc(sizedImage(href))}" alt="${esc(text)}" loading="lazy" decoding="async">`;
    return `<figure class="blog-figure">${img}${title ? `<figcaption>${esc(title)}</figcaption>` : ''}</figure>`;
  };
  // Đoạn văn chỉ chứa đúng một ảnh thì bỏ thẻ <p> bọc ngoài — <figure> nằm trong <p> là HTML
  // sai, trình duyệt tự đóng <p> sớm và vỡ khoảng cách.
  renderer.paragraph = function ({ tokens }) {
    const only = tokens.filter((t) => !(t.type === 'text' && !t.text.trim()));
    if (only.length === 1 && only[0].type === 'image') return this.parser.parseInline(tokens) + '\n';
    return `<p>${this.parser.parseInline(tokens)}</p>\n`;
  };
  // ## có id để mục lục nhảy tới được; ### giữ nguyên. Link ra ngoài site mở tab mới.
  renderer.heading = function ({ tokens, depth }) {
    const text = this.parser.parseInline(tokens);
    if (depth === 2) {
      const id = headingId(text);
      // `text` là HTML (marked đã escape " & < >). Mục lục render qua React — React tự escape
      // lần nữa — nên phải trả về chữ thuần, không thì hiện nguyên "&quot;" ra màn hình.
      const plain = text
        .replace(/<[^>]+>/g, '')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&amp;/g, '&');
      toc.push({ id, text: plain });
      return `<h2 id="${id}">${text}</h2>\n`;
    }
    return `<h${depth}>${text}</h${depth}>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const text = this.parser.parseInline(tokens);
    const external = /^https?:\/\//.test(href);
    const t = title ? ` title="${title}"` : '';
    return external
      ? `<a href="${href}"${t} target="_blank" rel="noopener">${text}</a>`
      : `<a href="${href}"${t}>${text}</a>`;
  };
  const html = marked.parse(body, { renderer, gfm: true });
  return { html, toc };
}

// Đếm chữ để ước thời gian đọc (~200 chữ/phút cho tiếng Việt đọc lướt trên điện thoại).
function readingMinutes(body) {
  const words = body.replace(/[#>*_`\-|[\]()]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

let cache = null;

/** Mọi bài đã đăng (bỏ bài draft), mới nhất trước. */
export function getAllPosts() {
  if (cache) return cache;
  let files = [];
  try {
    files = fs.readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
  } catch {
    return (cache = []);
  }
  const posts = files
    .map((file) => {
      const slug = file.replace(/\.md$/, '');
      const { data, body } = parseFrontmatter(fs.readFileSync(path.join(BLOG_DIR, file), 'utf8'));
      if (String(data.draft).toLowerCase() === 'true') return null;
      if (!data.title || !data.date) {
        // Thiếu tiêu đề hoặc ngày thì không đăng — báo to lúc build thay vì ra trang hỏng.
        console.warn(`[blog] ${file}: thiếu title hoặc date trong frontmatter — bỏ qua.`);
        return null;
      }
      const { html, toc } = render(body);
      return {
        slug,
        href: `/blog/${slug}`,
        title: data.title,
        description: data.description || '',
        date: data.date,
        updated: data.updated || data.date,
        tags: data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [],
        cover: data.cover || null,
        coverAlt: data.coverAlt || data.title,
        minutes: readingMinutes(body),
        html,
        toc,
      };
    })
    .filter(Boolean)
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.title.localeCompare(b.title)));
  return (cache = posts);
}

export function getPost(slug) {
  return getAllPosts().find((p) => p.slug === slug) || null;
}

/** '2026-12-02' -> '02/12/2026' (hiển thị). Không đi qua Date để khỏi lệch múi giờ. */
export function formatDate(iso) {
  const [y, m, d] = String(iso).split('-');
  return d && m && y ? `${d}/${m}/${y}` : String(iso);
}
