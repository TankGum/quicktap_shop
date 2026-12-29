'use client';

// Sơ đồ "khách → standee → đánh giá": khách bên trái lần lượt chạm, chấm sáng chạy qua standee
// sang bảng đánh giá, sao và lượt khách tăng dần. Đây là hình minh hoạ, không phải số liệu của
// quán nào — đừng thêm tên khách hay tên quán thật vào đây.
//
// Chỉ chạy khi đang nằm trong màn hình; có nút tạm dừng; máy bật "giảm chuyển động" thì đứng yên.

import { useEffect, useRef, useState } from 'react';
import Standee3D from './Standee3D';
import { standeeModels } from '@/data/standee3d';
import { Star, ArrowUp, ArrowDown, Pause, Play } from 'lucide-react';

const REVIEWS = [
  'Cà phê ngon, ngồi rất thích',
  'Món ra nhanh, vị vừa miệng',
  'Nhân viên nhẹ nhàng, chu đáo',
  'Phòng sạch, chủ nhà nhiệt tình',
  'Cắt đúng ý, sẽ quay lại',
];
const ORDER = [0, 3, 1, 4, 2];
// Chân dung vẽ nét mực, không phải người thật (đừng dùng ảnh người thật cho đánh giá minh hoạ).
const avatar = (i) => `/assets/khach/avatar-${i + 1}.webp`;
const MODELS = [standeeModels[0]]; // standee Google, không kèm tên / nút chuyển mẫu
const POSE = [-7, -30]; // nhìn gần ngang tầm, xoay chéo cho dáng thon
const CLIMB = 18; // sau bấy nhiêu đánh giá thì biểu đồ lên hẳn
const X = [2, 18, 34, 50, 66, 82, 98];
// Mỗi ô: độ cao (y, càng nhỏ càng cao) lúc đầu và lúc đã nhiều đánh giá.
const CHARTS = [
  ['Đánh giá 5★', [8, 12, 10, 21, 24, 33, 39], [40, 35, 36, 26, 22, 12, 3]],
  ['Khách ghé', [10, 9, 18, 16, 28, 30, 38], [39, 37, 29, 31, 21, 16, 5]],
  ['Doanh thu', [7, 13, 15, 23, 21, 34, 37], [41, 36, 34, 28, 29, 17, 7]],
];
const COLORS = ['#4285f4', '#ea4335', '#fbbc04', '#34a853', '#4285f4'];

const START = 24;
const END = 60;
const Y = [10, 30, 50, 70, 90]; // tâm của 5 thẻ khách, tính theo % chiều cao (và bề ngang khi xếp dọc)

// Đường nối uốn một nhịp hình sin. Chấm chạy theo cùng công thức, viết sẵn trong keyframes rf-* ở
// globals.css — đổi số nhịp thì sửa cả hai. Nửa trên và nửa dưới uốn đối xứng nhau.
const WAVE = 2.5; // biên độ, tính theo % ô chứa
const amp = (from) => (from > 50 ? -WAVE : WAVE);
const wave = (from, tall) =>
  Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    const along = +(t * 100).toFixed(1);
    const across = +(from + (50 - from) * t + amp(from) * Math.sin(2 * Math.PI * t)).toFixed(2);
    return `${i ? 'L' : 'M'}${tall ? `${across} ${along}` : `${along} ${across}`}`;
  }).join(' ');

export default function ReviewFlow() {
  const rootRef = useRef(null);
  const [step, setStep] = useState(0); // số lượt chạm đã xảy ra
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const running = inView && !paused;

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    watch.observe(rootRef.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPaused(true);
    return () => watch.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return undefined;
    const t = setInterval(() => setStep((s) => (START + s >= END ? 0 : s + 1)), 850);
    return () => clearInterval(t);
  }, [running]);

  const count = START + step;
  const rating = Math.min(4.9, 4.5 + Math.floor(step / 4) * 0.1).toFixed(1);
  const feed = [0, 1, 2].map((back) => {
    const n = step - back + ORDER.length * 2;
    const who = ORDER[(n - 1) % ORDER.length];
    return { n: step - back, who, review: REVIEWS[who] };
  });
  // Biểu đồ đổi dần theo từng đánh giá: từ đỏ đi xuống, qua cam, tới xanh đi lên.
  const t = Math.min(1, step / CLIMB);
  const tone = `hsl(${Math.round(t * 140)} ${Math.round(75 - t * 5)}% ${Math.round(56 - t * 20)}%)`;

  return (
    <div className={running ? 'rf' : 'rf is-paused'} ref={rootRef}>
      <ul className="rf-guests">
        {Y.map((y, i) => (
          <li key={y}>
            <img className="rf-ico" src={avatar(i)} alt="" width="40" height="40" />
            <span className="rf-who"><b>Khách</b></span>
          </li>
        ))}
      </ul>

      {/* Đường nối trái: 5 khách chụm vào standee. Hai bộ vẽ sẵn cho ngang và dọc. */}
      <div className="rf-wires rf-in" aria-hidden="true">
        <svg className="rf-wide" viewBox="0 0 100 100" preserveAspectRatio="none">
          {Y.map((y) => <path key={y} d={wave(y, false)} />)}
        </svg>
        <svg className="rf-tall" viewBox="0 0 100 100" preserveAspectRatio="none">
          {Y.map((y) => <path key={y} d={wave(y, true)} />)}
        </svg>
        {Y.map((y, i) => (
          <i key={y} className="rf-dot" style={{ '--from': `${y}%`, '--amp': `${amp(y)}%`, background: COLORS[i], animationDelay: `${-ORDER[i] * 0.72}s` }} />
        ))}
      </div>

      <div className="rf-hub">
        <Standee3D models={MODELS} still={POSE} depth={26} />
      </div>

      <div className="rf-wires rf-out" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path className="rf-wide" d={wave(50, false)} />
          <path className="rf-tall" d={wave(50, true)} />
        </svg>
        {[0, 1, 2].map((i) => (
          <i key={i} className="rf-dot" style={{ '--from': '50%', '--amp': `${WAVE}%`, animationDelay: `${-i * 1.2}s` }} />
        ))}
      </div>

      <div className="rf-panel">
        {/* Phỏng theo trang đánh giá của Google Maps: tên quán, các tab, biểu đồ phân bố sao,
            điểm trung bình và từng bài đánh giá. Tên quán và người đánh giá để chung chung. */}
        <p className="rf-panel-title">Quán của bạn</p>
        <p className="rf-tabs" aria-hidden="true"><span>Tổng quan</span><span className="is-on">Bài đánh giá</span><span>Giới thiệu</span></p>
        <div className="rf-score">
          <ul className="rf-dist" aria-hidden="true">
            {[Math.round(55 + 40 * t), Math.round(30 - 18 * t), Math.round(18 - 14 * t), Math.round(12 - 10 * t), Math.round(16 - 14 * t)].map((w, i) => (
              <li key={i}>{5 - i}<i><em style={{ width: `${w}%` }} /></i></li>
            ))}
          </ul>
          <span className="rf-avg">
            <b>{rating.replace('.', ',')}</b>
            <span className="rf-stars" aria-label={`${rating} trên 5 sao`}>
              {[0, 1, 2, 3, 4].map((i) => <Star key={i} size={13} fill="currentColor" strokeWidth={0} />)}
            </span>
            <small>{count} bài đánh giá</small>
          </span>
        </div>
        <ul className="rf-feed">
          {feed.slice(0, 2).map((r, i) => (
            <li key={r.n}>
              <img className="rf-ava" src={avatar(r.who)} alt="" width="32" height="32" />
              <b>Khách</b>
              <span className="rf-meta"><span className="rf-stars" aria-hidden="true">★★★★★</span>{i ? '2 phút trước' : 'Vừa xong'}</span>
              <p>{r.review}</p>
            </li>
          ))}
        </ul>
        <ul className="rf-gains">
          {CHARTS.map(([label, from, to]) => {
            const line = X.map((x, i) => `${i ? 'L' : 'M'}${x} ${(from[i] + (to[i] - from[i]) * t).toFixed(1)}`).join(' ');
            const area = `${line} L100 44 L0 44 Z`;
            const Arrow = t < 0.5 ? ArrowDown : ArrowUp;
            return (
              <li key={label} style={{ '--tone': tone }}>
                <svg className="rf-line" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true">
                  {/* `d` đặt cả trong style để trình duyệt chuyển mượt giữa hai lượt. */}
                  <path className="rf-area" d={area} style={{ d: `path("${area}")` }} />
                  <path d={line} style={{ d: `path("${line}")` }} />
                </svg>
                <b>
                  <Arrow size={13} strokeWidth={3} aria-hidden="true" />
                  {label}
                </b>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="rf-note">
        <button type="button" onClick={() => setPaused((p) => !p)} aria-label={paused ? 'Chạy hình minh hoạ' : 'Tạm dừng hình minh hoạ'}>
          {paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}
        </button>
      </p>
    </div>
  );
}
