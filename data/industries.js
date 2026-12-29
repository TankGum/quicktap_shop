// Các loại hình phù hợp, cho mục "Phù hợp với" ở trang chủ (và danh sách ngành trong kb.json
// cho chatbot). Mỗi `id` có một tranh tương ứng ở public/assets/img/nganh-<id>.webp —
// thêm ngành mới thì thêm tranh cùng tên, thiếu tranh thì ô hiện ảnh lỗi.

export const industries = [
  {
    id: 'hotel',
    label: 'Khách sạn',
  },
  {
    id: 'homestay',
    label: 'Homestay',
  },
  {
    id: 'restaurant',
    label: 'Nhà hàng',
  },
  {
    id: 'cafe',
    label: 'Quán cà phê',
  },
  {
    id: 'spa',
    label: 'Spa & làm đẹp',
  },
  {
    id: 'shop',
    label: 'Cửa hàng bán lẻ',
  },
];
