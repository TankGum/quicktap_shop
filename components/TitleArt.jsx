// Tranh dưới tiêu đề — mọi section dùng chung một cỡ, một vị trí. Chỉ để trang trí nên alt trống.
export default function TitleArt({ name, eager = false }) {
  return (
    <img
      className="title-art"
      src={`/assets/img/${name}.webp`}
      alt=""
      width="1280"
      height="720"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
    />
  );
}
