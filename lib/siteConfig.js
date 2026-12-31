// Cấu hình trung tâm của toàn site — sửa các placeholder ở ĐÂY, không cần lục qua từng trang.
export const siteConfig = {
  brandName: 'QuickTapReview',
  brandFirst: 'QuickTap',
  brandLast: 'Review',

  // Điện thoại là kênh liên hệ duy nhất — site không dùng email.
  phoneDisplay: '0388 102 842',
  phoneHref: 'tel:0388102842',

  // Zalo dùng chính số điện thoại trên — zalo.me/<số> mở thẳng khung chat với tài khoản đó
  // (trên máy có app Zalo thì mở app, không có thì mở bản web). Số phải viết liền, không
  // dấu cách, không +84, nếu không link sẽ ra trang "không tìm thấy người dùng".
  zaloHref: 'https://zalo.me/0388102842',

  // Domain thật đang deploy (Cloudflare Pages) — trước đây để .vn nhưng domain đó chưa từng
  // đăng ký DNS (NXDOMAIN), khiến sitemap/canonical/OG/JSON-LD toàn trỏ vào chỗ không tồn
  // tại. Đổi lại nếu sau này chuyển hẳn sang domain khác.
  siteUrl: 'https://quicktapreview.shop',

  // Mã xác minh Google Search Console. Vào search.google.com/search-console, thêm tài sản
  // dạng "Tiền tố URL" cho https://quicktapreview.shop, chọn cách xác minh "Thẻ HTML", rồi
  // dán riêng phần content="..." vào đây (chỉ chuỗi mã, không dán cả thẻ <meta>).
  // Để rỗng thì site không in thẻ nào ra cả — an toàn, không phải thẻ rỗng vô nghĩa.
  //
  // Cách xác minh qua bản ghi DNS TXT trên Cloudflare cũng được và bền hơn (không phụ thuộc
  // vào việc deploy lại); nếu chọn cách đó thì cứ để ô này rỗng.
  googleSiteVerification: '',
  locale: 'vi_VN',
  defaultOgImage: '/assets/img/og-cover.jpg',

  // Chính sách giao hàng, khai MỘT chỗ vì hai nơi cần đọc nó: kb.json (để chatbot trả lời
  // được) và dữ liệu có cấu trúc `shippingDetails` trong JSON-LD của từng mẫu. Sửa ở đây là
  // cả hai cùng đổi — chép tay sang từng chỗ thì sớm muộn cũng lệch nhau.
  //
  // Cả hai vùng đều có con số cố định kể từ khi có giỏ hàng. Trước đây tỉnh khác cố ý để ngỏ
  // ("báo lúc xác nhận đơn"), nhưng giỏ hàng bắt buộc phải hiện một tổng tiền dứt khoát, và
  // chuyển khoản thì càng không thể yêu cầu khách chuyển một số tiền chưa chốt.
  shippingFreeRegion: 'Hà Nội',
  // Mã tỉnh/thành theo danh mục đơn vị hành chính (Hà Nội = 01). Giỏ hàng so bằng MÃ chứ không
  // bằng tên: ô địa chỉ tự do trước đây khách viết "Hà Nôi", "HN", "hà nội" đủ kiểu, dò chữ là
  // có ngày thu nhầm 30k của khách Hà Nội hoặc miễn nhầm cho khách tỉnh.
  shippingFreeProvinceCode: '01',
  // Phí giao cố định cho các tỉnh còn lại. Có con số cố định thì tổng tiền trong giỏ mới là số
  // CUỐI CÙNG — điều kiện bắt buộc để gắn số tiền sẵn vào mã QR chuyển khoản.
  shippingFlatFee: 30000,
  shippingPolicy:
    'Miễn phí giao hàng tại Hà Nội, kể cả khi chỉ đặt 1 cái — không có mức đơn tối thiểu. Các tỉnh thành khác phí giao 30.000đ, giao toàn quốc.',

  // Bậc giảm theo TỔNG số lượng của cả đơn (không phải theo từng mẫu). Khai ở đây rồi chảy ra
  // kb.json cho giỏ hàng và chatbot cùng đọc — xem lib/cartPricing.mjs.
  quantityTiers: [
    { minQty: 10, rate: 0.12 },
    { minQty: 2, rate: 0.05 },
  ],

  // Tài khoản nhận chuyển khoản. ĐỂ TRỐNG thì trang thanh toán chỉ hiện COD và ẩn hẳn lựa chọn
  // chuyển khoản — cố ý như vậy: thà thiếu một cách trả tiền còn hơn hiện mã QR trỏ vào tài
  // khoản rỗng rồi khách chuyển tiền đi đâu không ai biết.
  //
  // `bin` là mã ngân hàng 6 chữ số theo Napas (vd Vietcombank 970436, Techcombank 970407,
  // MB 970422, VietinBank 970415, BIDV 970418, ACB 970416, VPBank 970432, TPBank 970423).
  // `accountName` viết KHÔNG DẤU, in hoa — đúng cách ngân hàng hiển thị.
  bank: {
    bin: '970407',
    accountNo: '19033219529011',
    accountName: 'TRAN TIEN ANH',
    bankName: 'TECHCOMBANK',
  },

  // Câu mô tả bậc giảm cho người đọc (trang sản phẩm + chatbot). Con số ở đây PHẢI khớp với
  // quantityTiers bên trên — lệch nhau là chatbot báo một đằng, giỏ hàng tính một nẻo.
  quantityPricing: 'Từ 2 cái giảm 5%, từ 10 cái giảm 12% — giỏ hàng tự tính, không cần hỏi giá.',

  // VIDEO/ẢNH LỚN Ở ĐẦU TRANG CHỦ (hero) và VIDEO DEMO ở mục "Cách hoạt động"
  // KHÔNG còn khai báo link ở đây nữa — upload thẳng vào bảng "media trang chủ" trên
  // Airtable (xem getSiteMedia trong lib/airtable.js), site tự đưa lên Cloudinary lúc build.
  // Trước đây link Cloudinary bị hardcode ở file này, xoá ảnh trên Cloudinary là trang gãy
  // mà không ai biết.
  //
  // Hai câu dưới chỉ là alt mặc định, dùng khi cột Alt trong Airtable để trống.
  heroImageAlt: 'Standee QR đặt trên bàn, khách chạm điện thoại là mở trang đánh giá quán',
  demoVideoAlt: 'Video demo: khách chạm điện thoại vào standee, trang đánh giá mở ra ngay',

  // Thông tin dùng cho 3 trang pháp lý (/phap-ly, /chinh-sach-bao-mat, /dieu-khoan-su-dung).
  //
  // TODO: điền 4 ô trong ngoặc vuông bằng thông tin đăng ký kinh doanh thật. Chưa điền thì
  // trang vẫn chạy và vẫn nói đúng sự thật về cách site xử lý dữ liệu — chỉ riêng phần danh
  // tính đơn vị là còn để trống, và để trống thì rõ ràng hơn là bịa một cái tên công ty.
  //
  // `email` để rỗng là cố ý: site không dùng email, mọi liên hệ qua hotline/Zalo. Điền vào
  // thì các trang pháp lý tự hiện thêm dòng email, không cần sửa code.
  legal: {
    companyName: 'QuickTapReview',
    taxCode: '015099002883',
    address: 'Từ Liêm, Hà Nội',
    owner: 'Trần Tiến Anh',
    email: 'trantienanh99@outlook.com',
    // Ngày sửa nội dung 3 trang pháp lý gần nhất. Sửa nội dung thì nhớ sửa ngày ở đây —
    // một chính sách không ghi ngày thì người đọc không biết nó còn hiệu lực hay không.
    updatedAt: '29/12/2026',
  },

  // Các sản phẩm khác cùng nhà QuickTap — hiện ở footer (mọi trang) và llms.txt. Link thường
  // (không nofollow): cùng chủ sở hữu, liên kết qua lại giúp Google và AI hiểu các site là một
  // hệ sinh thái. Mô tả viết theo đúng nội dung site đích (đã xem ngày 02/12/2026).
  sisterSites: [
    {
      name: 'QuickTap Hospitality',
      url: 'https://quicktaphospitality.com/',
      img: '/assets/eco/bang-goi-dich-vu.webp',
      desc: 'Bảng QR/NFC gọi dịch vụ cho khách sạn, homestay, có trợ lý AI Tapi',
    },
    {
      name: 'QuickDesk',
      url: 'https://quickdesk.click/',
      img: '/assets/eco/quickdesk.webp',
      desc: 'App ghi chú, clipboard và quản lý port cho máy tính — miễn phí, mã nguồn mở',
    },
  ],

  // Sản phẩm cùng nhà liệt kê trong menu "Sản phẩm" (tên + mô tả theo menu của
  // quicktaphospitality.com, xem 29/12/2026).
  familyMenu: [
    {
      name: 'QuickTap Hospitality',
      items: [
        { label: 'Bảng mica QR/NFC', desc: 'Khách chạm là gọi dịch vụ tại phòng', img: '/assets/eco/menu/mica.webp', href: 'https://quicktaphospitality.com/san-pham/bang-mica-qr-nfc' },
        { label: 'Trợ lý AI Tapi', desc: 'Trả lời khách bằng 3 ngôn ngữ', img: '/assets/eco/menu/tapi.webp', href: 'https://quicktaphospitality.com/san-pham/tro-ly-ai-tapi' },
        { label: 'Bảng điều khiển lễ tân', desc: 'Mọi yêu cầu trên một màn hình', img: '/assets/eco/menu/desk.webp', href: 'https://quicktaphospitality.com/san-pham/bang-dieu-khien-le-tan' },
      ],
    },
    {
      name: 'QuickDesk',
      items: [
        { label: 'Trợ lý bàn làm việc', desc: 'Ghi chú, clipboard, quản lý cổng. Miễn phí', img: '/assets/eco/menu/quickdesk.webp', href: 'https://quickdesk.click/' },
      ],
    },
  ],

  // Mạng xã hội hiện ở footer (logo + tên). `icon` khớp tên trong components/SocialIcons.jsx.
  socials: [
    { icon: 'facebook', label: 'QuickTap Review trên Facebook', short: 'Facebook', handle: 'QuickTap Review', url: 'https://www.facebook.com/profile.php?id=61593421251228' },
    { icon: 'instagram', label: 'QuickTap Review trên Instagram', short: 'Instagram Review', handle: '@quicktap.review', url: 'https://www.instagram.com/quicktap.review/' },
    { icon: 'instagram', label: 'QuickTap Hospitality trên Instagram', short: 'Instagram Hospitality', handle: '@quicktaphospitality', url: 'https://www.instagram.com/quicktaphospitality/' },
    { icon: 'threads', label: 'QuickTap Review trên Threads', short: 'Threads', handle: '@quicktapreview.shop', url: 'https://www.threads.com/@quicktapreview.shop' },
    { icon: 'tiktok', label: 'QuickTap Review trên TikTok', short: 'TikTok', handle: '@quicktapreview', url: 'https://www.tiktok.com/@quicktapreview' },
  ],

  // TODO: thay bằng số liệu thật khi có, hoặc bỏ hẳn khối thống kê nếu chưa có dữ liệu.
  stats: [
    { value: '[SỐ QUÁN]+', label: 'Quán đang sử dụng' },
    { value: '[SỐ LƯỢT]+', label: 'Lượt chạm mỗi tháng' },
    { value: '[SỐ TỈNH]+', label: 'Tỉnh, thành đã giao hàng' },
  ],
};

// Trang nào tự khai `openGraph` thì Next thay TOÀN BỘ khối của layout, kể cả ảnh — phải gắn lại
// `images: ogImages`, không thì link chia sẻ không có ảnh và nền tảng tự nhặt đại một tấm.
export const ogImages = [
  { url: siteConfig.defaultOgImage, width: 1200, height: 630, alt: 'Bảng NFC và standee QR đánh giá của QuickTap Review' },
];
