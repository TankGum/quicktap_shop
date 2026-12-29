'use client';

// Bộ ảnh + video của một mẫu trên cùng MỘT dải trượt: vuốt (điện thoại, trackpad), kéo chuột,
// mũi tên hoặc bấm ảnh nhỏ. Dải dùng scroll-snap của trình duyệt nên vuốt mượt như ứng dụng,
// không cần thư viện. Bấm vào ảnh thì mở popup phóng to (Lightbox.jsx).

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import ProgressiveImg from './ProgressiveImg';
import Lightbox from './Lightbox';

// Cloudinary tự dựng ảnh bìa từ khung hình đầu nếu đổi đuôi .mp4 thành .jpg. Video ở nơi khác
// thì không có ảnh bìa.
function posterOf(video) {
  if (!video?.includes('/video/upload/')) return null;
  return video.replace('/video/upload/', '/video/upload/so_0,q_auto,w_960/').replace(/\.\w+$/, '.jpg');
}

export default function VariantGallery({ images, video, alt, fallback }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(null); // vị trí ảnh đang phóng to, null = đóng
  const trackRef = useRef(null);
  const thumbsRef = useRef(null);
  const videoRef = useRef(null);
  const drag = useRef(null);
  const dragged = useRef(false);
  const openerRef = useRef(null);
  // Đang trượt tới đâu theo lệnh bấm — để khung không co giãn theo các ảnh lướt qua giữa đường.
  const targetRef = useRef(null);

  // Video đứng ngay sau ảnh đầu: ảnh đầu vẫn là mặt hàng, mà video không bị chôn cuối dải.
  const slides = images.map((src, i) => ({ type: 'image', src, i }));
  if (video) slides.splice(Math.min(1, slides.length), 0, { type: 'video', src: video });
  const count = slides.length;
  const poster = posterOf(video);

  const goTo = (i) => {
    const track = trackRef.current;
    if (!track) return;
    const next = Math.max(0, Math.min(count - 1, i));
    targetRef.current = next;
    setActive(next);
    track.scrollTo({ left: next * track.clientWidth });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track.clientWidth) return;
    // Chỉ nhận vị trí đã nằm gần một điểm dừng, để khung không đổi cỡ giữa lúc đang vuốt.
    const at = track.scrollLeft / track.clientWidth;
    if (targetRef.current !== null) {
      if (Math.abs(at - targetRef.current) < 0.02) targetRef.current = null;
      return;
    }
    if (Math.abs(at - Math.round(at)) < 0.08) setActive(Math.round(at));
  };

  useEffect(() => {
    // Video tự phát khi trượt tới, dừng khi trượt đi. Phải tắt tiếng thì trình duyệt mới cho tự
    // phát (khách bật tiếng ở thanh điều khiển). Máy bật tiết kiệm pin có thể chặn — kệ nó,
    // nút phát vẫn đó.
    const v = videoRef.current;
    if (v && slides[active]?.type === 'video') {
      v.muted = true;
      v.play()?.catch(() => {});
    } else v?.pause();
    // Cuộn riêng dải ảnh nhỏ (không dùng scrollIntoView: nó kéo cả trang theo).
    const strip = thumbsRef.current;
    const thumb = strip?.children[active];
    if (thumb) strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.clientWidth) / 2, behavior: 'smooth' });
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kéo bằng chuột. Cảm ứng đã có vuốt sẵn của trình duyệt.
  const onPointerDown = (e) => {
    dragged.current = false;
    targetRef.current = null; // khách tự vuốt thì theo tay khách
    if (e.pointerType === 'mouse' && e.button === 0 && slides[active]?.type === 'image') drag.current = e.clientX;
  };
  const onPointerUp = (e) => {
    if (drag.current === null) return;
    const dx = e.clientX - drag.current;
    drag.current = null;
    if (Math.abs(dx) < 40) return;
    dragged.current = true;
    goTo(active + (dx < 0 ? 1 : -1));
  };

  if (count === 0) {
    return fallback ? <div className="pg-slide pg-fallback">{fallback}</div> : null;
  }

  const zoomable = images.length;

  return (
    <div className="pg">
      <div className="pg-stage">
        <div
          className="pg-track"
          ref={trackRef}
          onScroll={onScroll}
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerUp}
          onDragStart={(e) => e.preventDefault()}
        >
          {slides.map((s, n) => (
            <div className="pg-slide" key={s.src} aria-hidden={n !== active}>
              {s.type === 'video' ? (
                <video
                  ref={videoRef}
                  src={s.src}
                  poster={poster || undefined}
                  controls
                  muted
                  loop
                  playsInline
                  preload="metadata"
                />
              ) : (
                <button
                  type="button"
                  className="pg-zoom"
                  tabIndex={n === active ? 0 : -1}
                  onClick={(e) => {
                    if (dragged.current) return;
                    openerRef.current = e.currentTarget;
                    setZoom(s.i);
                  }}
                  aria-haspopup="dialog"
                  aria-label={`Xem ảnh lớn — ${alt}`}
                >
                  <ProgressiveImg
                    src={s.src}
                    alt={alt}
                    loading={s.i === 0 ? 'eager' : 'lazy'}
                    sizes="(min-width: 860px) 600px, 100vw"
                  />
                </button>
              )}
            </div>
          ))}
        </div>
        {count > 1 && (
          <>
            <button type="button" className="pg-arrow pg-prev" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Ảnh trước">
              <ChevronLeft size={20} />
            </button>
            <button type="button" className="pg-arrow pg-next" onClick={() => goTo(active + 1)} disabled={active === count - 1} aria-label="Ảnh sau">
              <ChevronRight size={20} />
            </button>
            <span className="pg-count" aria-live="polite">{active + 1}/{count}</span>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="pg-thumbs" ref={thumbsRef}>
          {slides.map((s, n) => (
            <li key={s.src}>
              <button
                type="button"
                className={n === active ? 'pg-thumb is-active' : 'pg-thumb'}
                onClick={() => goTo(n)}
                aria-current={n === active ? 'true' : undefined}
                aria-label={s.type === 'video' ? 'Video' : `Ảnh ${s.i + 1}/${zoomable}`}
              >
                {s.type === 'video' ? (
                  <>
                    {poster && <ProgressiveImg src={poster} alt="" />}
                    <span className="pg-play"><Play size={16} fill="currentColor" /></span>
                  </>
                ) : (
                  <ProgressiveImg src={s.src} alt="" sizes="80px" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      <Lightbox
        items={images.map((src, i) => ({ key: src, src, alt: `${alt}${zoomable > 1 ? ` — ảnh ${i + 1}/${zoomable}` : ''}` }))}
        index={zoom}
        onClose={() => setZoom(null)}
        onPrev={() => setZoom((i) => (i - 1 + zoomable) % zoomable)}
        onNext={() => setZoom((i) => (i + 1) % zoomable)}
        returnFocusRef={openerRef}
      />
    </div>
  );
}
