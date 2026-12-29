'use client';

import { useCallback, useLayoutEffect, useRef, useSyncExternalStore } from 'react';

/** Theo dõi một media query. Bản HTML tĩnh dựng lúc build coi như không khớp. */
export function useMedia(query) {
  const subscribe = useCallback(
    (changed) => {
      const m = window.matchMedia(query);
      m.addEventListener('change', changed);
      return () => m.removeEventListener('change', changed);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/**
 * Cuộc trò chuyện mới để Tapi và ô nhập ở giữa khung; gửi câu đầu thì chúng trượt về chỗ.
 * Phần tử mang `data-glide` trong khung sẽ đi từ chỗ của phần tử cùng tên ở màn trước.
 * Không trượt ra từ trạng thái 'loading' (hội thoại cũ vào thẳng dạng chat).
 */
export function useGlide(stage) {
  const root = useRef(null);
  const last = useRef(null);
  useLayoutEffect(() => {
    if (!root.current) return;
    const home = root.current.getBoundingClientRect();
    const moved =
      last.current &&
      last.current.stage !== stage &&
      last.current.stage !== 'loading' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const at = new Map();
    for (const el of root.current.querySelectorAll('[data-glide]')) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue; // khung đang đóng, hoặc phần tử đang ẩn
      const now = { x: r.left - home.left, y: r.top - home.top, w: r.width };
      at.set(el.dataset.glide, now);
      const from = moved ? last.current.at.get(el.dataset.glide) : undefined;
      if (!from) continue;
      el.animate(
        [
          {
            transformOrigin: '0 0',
            transform: `translate(${from.x - now.x}px, ${from.y - now.y}px) scale(${from.w / now.w})`,
          },
          { transformOrigin: '0 0', transform: 'none' },
        ],
        { duration: 480, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
      );
    }
    last.current = { stage, at };
  });
  return root;
}
