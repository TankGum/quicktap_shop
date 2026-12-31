'use client';

// Máy tính, khung chat đang đóng: thẻ nút Tapi ở mép phải; đưa chuột ra sát mép thì hiện cột
// hẹp 56px. Bấm vào đâu cũng mở. Kiểu dáng ở .chat-edge trong globals.css.

import { forwardRef, useEffect, useLayoutEffect, useState } from 'react';
import ChatOrb from './ChatOrb';

const REACH = 12; // chuột cách mép bao nhiêu thì cột hiện ra
const COLUMN = 56; // bề ngang cột

const ChatEdge = forwardRef(function ChatEdge({ label, name, hidden, onOpen }, ref) {
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (hidden) {
      setNear(false);
      return undefined;
    }
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      // Tính từ mép trong của thanh cuộn; bản thân thanh cuộn là mép ngoài cùng.
      const left = document.documentElement.getBoundingClientRect().right - e.clientX;
      // Đang kéo / bôi đen thì không bật ra.
      setNear((was) => (was ? left < COLUMN + 8 : left < REACH && e.buttons === 0));
    };
    const onLeave = () => setNear(false);
    document.addEventListener('pointermove', onMove);
    document.documentElement.addEventListener('pointerleave', onLeave);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [hidden]);

  // Ẩn thanh cuộn trong lúc cột hiện, bù đúng bề ngang của nó để trang không giật.
  useLayoutEffect(() => {
    if (!near || hidden) return undefined;
    const page = document.documentElement;
    const bar = window.innerWidth - page.clientWidth;
    if (bar <= 0) return undefined;
    page.classList.add('chat-edge-near');
    page.style.paddingRight = `${bar}px`;
    return () => {
      page.classList.remove('chat-edge-near');
      page.style.paddingRight = '';
    };
  }, [near, hidden]);

  if (hidden) return null;
  return (
    <div className="chat-edge">
      <button ref={ref} type="button" className="chat-edge-tab" aria-label={label} title={name} onClick={onOpen}>
        <ChatOrb size={32} />
        <span className="chat-tab-name">{name}</span>
      </button>
      {/* Cùng một nút, to hơn: bàn phím và trình đọc màn hình đã có nút ở trên. */}
      <button
        type="button"
        className={near ? 'chat-edge-column is-near' : 'chat-edge-column'}
        aria-hidden="true"
        tabIndex={-1}
        onClick={onOpen}
      >
        <ChatOrb size={34} />
        <span>{name}</span>
      </button>
    </div>
  );
});

export default ChatEdge;
