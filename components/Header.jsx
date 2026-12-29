'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import CartLink from '@/components/CartLink';
import { PRODUCTS_HREF } from '@/data/products';
import { siteConfig } from '@/lib/siteConfig';
import { products } from '@/data/products';
import ProgressiveImg from './ProgressiveImg';
import { Menu, X } from 'lucide-react';
import { ChevronDownIcon } from './icons';

// Lấy tên trực tiếp từ data/products.js (nguồn duy nhất của tên sản phẩm) thay vì hardcode
// lại ở đây — trước đây header tự chép tay 'Bảng NFC'/'Standee', sửa tên sản phẩm ở
// data/products.js không tự cập nhật vào đây, phải sửa 2 chỗ.
//
// Dùng khi không được truyền `productLinks` (ảnh mẫu do app/layout.js đọc từ Airtable rồi
// truyền xuống — xem chú thích ở đó). Không có ảnh thì menu vẫn chạy, chỉ thiếu ô ảnh.
const FALLBACK_PRODUCT_LINKS = products.map((p) => ({ href: p.href, label: p.title, image: null }));

// Các mục dẫn tới từng khối nội dung trên trang chủ. BẮT BUỘC có "/" ở đầu chứ không phải
// mỗi "#loi-ich": bấm từ trang con (vd /san-pham/standee) thì "#loi-ich" chỉ tìm khối đó
// trong chính trang con — không có, nên chẳng đi đâu cả. Có "/" thì về trang chủ rồi mới cuộn.
const SECTION_LINKS = [
  { href: '/#cach-hoat-dong', label: 'Cách hoạt động' },
  // `hot` = mục được làm nổi trong nav bằng chữ đậm hơn một nấc (xem .nav-hot trong globals.css).
  { href: '/thiet-ke-rieng', label: 'Thiết kế riêng', hot: true },
  { href: '/#loi-ich', label: 'Lợi ích' },
  { href: '/#faq', label: 'Câu hỏi' },
  { href: '/kham-pha', label: 'Khám phá' },
  { href: '/blog', label: 'Blog' },
  // Trang riêng, không phải khối trên trang chủ — sáng lên qua isActive() như "Thiết kế riêng".
  { href: '/lien-he', label: 'Liên hệ' },
];

// Đích của mục "Sản phẩm": khối giới thiệu 2 dòng sản phẩm ngoài trang chủ.


// "/#loi-ich" -> "loi-ich". Trả null cho link không phải dạng neo tới khối trên trang chủ.
const hashId = (href) => (href.startsWith('/#') ? href.slice(2) : null);

// Các khối trên trang chủ mà menu trỏ tới — dùng để biết khách đang xem khối nào.
const TRACKED_IDS = [PRODUCTS_HREF, ...SECTION_LINKS.map((l) => l.href)].map(hashId);

// "Liên hệ" là một mục thường trong nav (cuối SECTION_LINKS), không còn nút xanh nổi bật riêng
// ở header / nút to trong menu mobile: nó chỉ dẫn sang trang /lien-he như mọi mục khác, và
// hành động thật (nhắn Zalo, gọi) nằm ngay trên trang đó.

export default function Header({ productLinks }) {
  const PRODUCT_LINKS = productLinks?.length ? productLinks : FALLBACK_PRODUCT_LINKS;
  const [stuck, setStuck] = useState(false);
  // Ẩn khi cuộn xuống để nhường chỗ cho nội dung, hiện lại ngay khi cuộn lên.
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  // Dropdown "Sản phẩm" trên desktop: mở bằng CLICK, không phải rê chuột (rê chuột làm mũi tên
  // xoay qua lại liên tục mỗi lần con trỏ lướt ngang header).
  const [productsOpen, setProductsOpen] = useState(false);
  const productsRef = useRef(null);
  const pathname = usePathname();

  // Mục đang xem: khớp chính xác, hoặc đang ở trang con của nó (vd trang chi tiết
  // một mẫu /san-pham/standee/standee-google-map-... vẫn tính là đang ở "Standee").
  const isActive = (href) => pathname === href || pathname.startsWith(`${href}/`);

  // Mục "Sản phẩm" sáng lên khi đang ở bất kỳ trang sản phẩm nào. Không dùng isActive được:
  // nó trỏ tới '/#san-pham' — một khối trên TRANG CHỦ, không phải một trang riêng.
  const onProductPage = pathname.startsWith('/san-pham');

  // Id khối đang xem trên trang chủ (null = còn ở trên cùng, chưa tới khối nào).
  const [activeId, setActiveId] = useState(null);

  // Các mục dẫn tới khối trên trang chủ chỉ đổi phần #hash chứ KHÔNG đổi pathname, nên không
  // thể suy ra mục đang xem từ pathname: bấm "Lợi ích" xong pathname vẫn là "/" và mục
  // "Trang chủ" cứ sáng mãi. Phải tự bám theo vị trí cuộn.
  useEffect(() => {
    if (pathname !== '/') { setActiveId(null); return; }

    let raf = 0;
    const update = () => {
      raf = 0;
      // Mốc so sánh nằm ngay dưới thanh header dính, khớp với scroll-margin-top của các khối.
      const line = 90;
      let current = null;
      let best = -Infinity;
      // Chọn khối có mép trên gần mốc nhất mà CHƯA vượt qua nó — tức khối đang chiếm màn hình.
      // Cách này không phụ thuộc thứ tự mảng, nên đảo thứ tự khối trong trang cũng không sai.
      for (const id of TRACKED_IDS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= line && top > best) { best = top; current = id; }
      }
      setActiveId(current);
    };

    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pathname]);

  // Mục neo tới khối: sáng khi đang xem đúng khối đó.
  //
  // Phải loại trường hợp href KHÔNG phải dạng neo (hashId trả null): "Thiết kế riêng" giờ
  // trỏ tới một TRANG thật (/thiet-ke-rieng), mà ở đầu trang chủ thì activeId cũng là null —
  // thiếu chốt chặn này thì null === null và mục đó sáng lên ngay khi khách vừa mở trang chủ.
  const isSectionActive = (href) => {
    const id = hashId(href);
    return id !== null && pathname === '/' && activeId === id;
  };

  // Một mục trong SECTION_LINKS có thể là neo tới khối trên trang chủ HOẶC là một trang
  // riêng — gộp cả hai phép kiểm tra để chỗ nào cũng dùng chung một hàm.
  const isNavActive = (href) => isActive(href) || isSectionActive(href);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setStuck(y > 8);
      // Bỏ qua rung lắc vài pixel; gần đầu trang thì luôn hiện.
      if (y < 80) setHidden(false);
      else if (Math.abs(y - last) < 6) return;
      else setHidden(y > last);
      last = y;
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Đổi trang thì đóng menu — nếu không, bấm một link xong menu vẫn nằm đè lên trang mới.
  useEffect(() => { setMenuOpen(false); setProductsOpen(false); }, [pathname]);

  // Dropdown đang mở: click / chạm bất kỳ đâu NGOÀI cụm "Sản phẩm" thì đóng, Esc cũng đóng
  // (và trả focus về nút để người dùng bàn phím không bị lạc).
  useEffect(() => {
    if (!productsOpen) return undefined;
    const onDown = (e) => {
      if (productsRef.current && !productsRef.current.contains(e.target)) setProductsOpen(false);
    };
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setProductsOpen(false);
      productsRef.current?.querySelector('.nav-trigger')?.focus();
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [productsOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    // Khoá cuộn nền để chỉ cuộn được trong menu.
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => { if (e.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', onKeyDown);

    // Màn hình xoay ngang / phóng to qua ngưỡng desktop thì menu mobile không còn nghĩa.
    const mq = window.matchMedia('(min-width: 860px)');
    const onChange = (e) => { if (e.matches) setMenuOpen(false); };
    mq.addEventListener('change', onChange);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', onChange);
    };
  }, [menuOpen]);

  return (
    // Fragment chứ không bọc tất cả trong <header>: .site-header có backdrop-filter, mà phần
    // tử có backdrop-filter trở thành khối chứa cho con `position: fixed`. Nếu để lớp nền mờ
    // và menu trượt bên trong header, chúng sẽ bị nhốt trong khung header cao ~52px —
    // menu chỉ hiện một mẩu và nền mờ không phủ được trang.
    <>
      <header
        className={`site-header${stuck ? ' is-stuck' : ''}${hidden && !menuOpen && !productsOpen ? ' is-hidden' : ''}`}
        id="siteHeader"
      >
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label={`${siteConfig.brandName} — về trang chủ`}>
          {/* Logo gốc xếp dọc, chữ REVIEW nhỏ quá nếu nhét vào header: tách phần QUICK TAP làm
              biểu trưng, đặt REVIEW bên cạnh bằng chữ thật. */}
          <img className="brand-mark" src="/assets/img/logo-mark.png" alt="" width="550" height="243" />
          <span className="brand-sub" aria-hidden="true">Review</span>
        </Link>

        <nav className="site-nav" aria-label="Điều hướng chính">
          {/* Dropdown mở bằng CLICK (state productsOpen), đóng khi click ra ngoài / Esc / chọn
              một mục / chuyển trang. "Sản phẩm" giờ là <button> chứ không còn là link — đường
              tới khối sản phẩm ở trang chủ chuyển thành dòng "Xem tất cả sản phẩm" cuối danh
              sách. (Trước đây mở bằng :hover thuần CSS.) */}
          <div className={`nav-item${productsOpen ? ' is-open' : ''}`} ref={productsRef}>
            <button
              type="button"
              className="nav-trigger"
              aria-expanded={productsOpen}
              aria-controls="nav-products"
              aria-current={onProductPage || isSectionActive(PRODUCTS_HREF) ? 'page' : undefined}
              onClick={() => setProductsOpen((v) => !v)}
            >
              Sản phẩm
              <ChevronDownIcon className="nav-caret" aria-hidden="true" />
            </button>

            <div className="nav-dropdown" id="nav-products">
              <div className="nav-mega">
                <div>
                  <p className="nav-mega-title">QuickTap Review</p>
                  <ul>
                    {PRODUCT_LINKS.map((p) => (
                      <li key={p.href}>
                        <Link
                          href={p.href}
                          aria-current={isActive(p.href) ? 'page' : undefined}
                          onClick={() => setProductsOpen(false)}
                        >
                          {/* alt rỗng: tên sản phẩm nằm ngay bên cạnh, đặt alt nữa thì trình đọc
                              màn hình đọc đúng một cái tên hai lần cho mỗi mục. */}
                          {p.image && (
                            <ProgressiveImg className="nav-thumb" src={p.image} alt="" sizes="44px" />
                          )}
                          <span className="nav-dropdown-title">{p.label}</span>
                        </Link>
                      </li>
                    ))}
                    <li>
                      <Link href="/thiet-ke-rieng" onClick={() => setProductsOpen(false)}>
                        <img className="nav-thumb" src="/assets/eco/menu/logo.webp" alt="" loading="lazy" />
                        <span className="nav-dropdown-title">In theo logo của quán</span>
                      </Link>
                    </li>
                  </ul>
                </div>

                {siteConfig.familyMenu.map((g) => (
                  <div key={g.name}>
                    <p className="nav-mega-title">{g.name}</p>
                    <ul>
                      {g.items.map((i) => (
                        <li key={i.href}>
                          <a href={i.href} target="_blank" rel="noopener" onClick={() => setProductsOpen(false)}>
                            <img className="nav-thumb" src={i.img} alt="" loading="lazy" />
                            <span className="nav-dropdown-title">
                              {i.label}
                              <small>{i.desc}</small>
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}

                <div className="nav-dropdown-all">
                  <Link href={PRODUCTS_HREF} onClick={() => setProductsOpen(false)}>
                    Xem tất cả sản phẩm
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {SECTION_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={l.hot ? 'nav-hot' : undefined}
              aria-current={isNavActive(l.href) ? 'page' : undefined}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Luôn hiện, kể cả giỏ trống — xem components/CartLink.jsx. */}
        <CartLink />

        <button
          type="button"
          className="nav-toggle"
          aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
          aria-expanded={menuOpen}
          aria-controls="mobileMenu"
          onClick={() => setMenuOpen((v) => !v)}
        >
          <Menu strokeWidth={1.8} aria-hidden="true" />
        </button>
        </div>
      </header>

      {/* Lớp nền mờ — bấm ra ngoài để đóng. */}
      <div
        className={`nav-scrim${menuOpen ? ' is-open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />

      <nav
        id="mobileMenu"
        className={`mobile-nav${menuOpen ? ' is-open' : ''}`}
        aria-label="Điều hướng trên điện thoại"
        // Khi đóng thì ẩn hẳn khỏi trình đọc màn hình và thứ tự tab, tránh việc
        // người dùng bàn phím tab vào các link vô hình nằm ngoài màn hình.
        inert={!menuOpen}
      >
        {/* Nút đóng nằm TRONG sidebar: sidebar phủ lên cả header nên nút trên header
            sẽ bị che, không bấm được. */}
        <div className="mobile-nav-head">
          <img className="mobile-nav-brand" src="/assets/img/logo-mark.png" alt="" width="550" height="243" />
          <button
            type="button"
            className="nav-toggle mobile-nav-close"
            aria-label="Đóng menu"
            onClick={() => setMenuOpen(false)}
          >
            <X strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        {/* Sidebar mobile có thêm mục Trang chủ ở đầu — logo trong header cũng dẫn về "/",
            nhưng khi sidebar mở thì nó phủ lên cả header (z-index cao hơn) nên logo bị che,
            không bấm được. Nav desktop thì không cần vì logo luôn lộ ra, thêm vào sẽ bị trùng.

            Mọi link đều phải tự đóng menu bằng onClick: các mục section chỉ đổi phần #hash chứ
            KHÔNG đổi pathname, nên useEffect theo dõi pathname ở trên không hề chạy — thiếu
            onClick là bấm xong menu vẫn nằm chình ình đè lên chỗ vừa cuộn tới. */}
        <ul className="mobile-nav-list">
          {/* Đặt NGAY ĐẦU danh sách, tách riêng bằng style: đây là một HÀNH ĐỘNG (đi làm việc),
              khác với các mục còn lại vốn chỉ để ĐỌC/xem nội dung. Header đã có icon giỏ riêng,
              nhưng nó nằm cạnh nút hamburger nên bị che khi sidebar mở — không có mục này thì
              từ trong sidebar không có đường nào quay lại giỏ ngoài việc đóng menu ra lại. */}
          <li>
            {/* Chỉ sáng khi thực sự đang ở đầu trang chủ. Trước đây chỉ xét pathname nên bấm
                sang khối nào ở trang chủ thì "Trang chủ" vẫn sáng, còn khối vừa chọn thì không. */}
            <Link
              href="/"
              aria-current={pathname === '/' && !activeId ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              Trang chủ
            </Link>
          </li>

          {/* Danh sách mẫu luôn mở, không bung/thu — chỉ có 2 mẫu, giấu đi rồi bắt bấm thêm
              một nhịp nữa là thừa. Chỉ hiện TÊN mẫu, bỏ câu mô tả: cột sidebar rộng chừng
              240px nên mỗi câu tagline xuống 3 dòng, hai mục gộp lại thành một khối chữ lổn
              nhổn — đó mới là thứ làm khối này xấu, không phải chuyện đóng hay mở.

              Xếp thành 2 THẺ cạnh nhau chứ không phải danh sách dòng: kiểu dòng cũ để ảnh
              44px bên trái, tên dài thì xuống 2 dòng còn tên ngắn 1 dòng nên hai hàng cao
              thấp so le. Dạng thẻ cho ảnh vuông to gấp ba, hai ô luôn bằng nhau, và khách
              chọn sản phẩm bằng cách NHÌN ảnh chứ không phải đọc tên. */}
          <li>
            <Link
              href={PRODUCTS_HREF}
              aria-current={onProductPage || isSectionActive(PRODUCTS_HREF) ? 'page' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              Sản phẩm
            </Link>
            <ul className="mobile-nav-sub">
              {PRODUCT_LINKS.map((p) => (
                <li key={p.href}>
                  <Link
                    href={p.href}
                    aria-current={isActive(p.href) ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {p.image && (
                      <ProgressiveImg
                        className="mobile-nav-sub-img"
                        src={p.image}
                        alt=""
                        // Ô ảnh rộng ~125px trên màn hình 390px; 44px của bản danh sách cũ
                        // giờ sẽ khiến trình duyệt tải bản quá nhỏ rồi kéo giãn ra vỡ nét.
                        sizes="130px"
                      />
                    )}
                    <span className="mobile-nav-sub-title">{p.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </li>

          {SECTION_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={l.hot ? 'nav-hot' : undefined}
                aria-current={isNavActive(l.href) ? 'page' : undefined}
                onClick={() => setMenuOpen(false)}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="mobile-nav-family">
          {siteConfig.familyMenu.map((g) => (
            <div key={g.name}>
              <p className="nav-mega-title">{g.name}</p>
              {g.items.map((i) => (
                <a key={i.href} href={i.href} target="_blank" rel="noopener" onClick={() => setMenuOpen(false)}>
                  <img className="nav-thumb" src={i.img} alt="" loading="lazy" />
                  <span className="nav-dropdown-title">
                    {i.label}
                    <small>{i.desc}</small>
                  </span>
                </a>
              ))}
            </div>
          ))}
        </div>

        {/* Ghim đáy menu: hai cách liên hệ nhanh nhất, khỏi phải cuộn xuống chân trang. */}
        <div className="mobile-nav-contact">
          <a className="btn btn-primary" href={siteConfig.phoneHref}>Gọi {siteConfig.phoneDisplay}</a>
          <a className="btn btn-outline" href={siteConfig.zaloHref} target="_blank" rel="noopener noreferrer">Nhắn Zalo</a>
        </div>
      </nav>
    </>
  );
}
