'use client';

// Khung chat nổi ở góc phải dưới, có mặt trên MỌI trang (gắn trong app/layout.js). Đây là
// nút nổi duy nhất — nút Zalo nổi từng xếp dưới nó đã bỏ, chat chiếm luôn vị trí góc đó.
// Khách cần người thật thì chatbot mời gọi hotline/nhắn Zalo (xem lib/chatPrompt.mjs).
//
// Không có JS thì component này không render gì (nó là client component), khung chat biến mất
// — trang vẫn đọc và liên hệ được qua hotline ở footer và trang Liên hệ (gọi hoặc nhắn Zalo).
//
// Backend là functions/api/chat.js (Cloudflare Pages Function), phát về một luồng SSE với
// đúng ba dạng khung: {"t":"..."} một mẩu chữ, {"done":true} hết câu, {"error":"..."} đứt.

import { useCallback, useEffect, useRef, useState } from 'react';
// Icon lấy từ lucide-react (MIT) thay vì tự vẽ path SVG. Thư viện cài qua npm nên nó được
// đóng gói vào bundle của chính mình lúc build — KHÔNG có request nào ra CDN ngoài lúc chạy,
// vẫn đúng nguyên tắc của repo (xem README). Tree-shaking nên chỉ hai icon dưới đây được gói,
// không kéo theo cả bộ.
import { ArrowUp, Check, ChevronDown, ChevronsRight, Copy, Plus } from 'lucide-react';
import { splitSseEvents, sseData } from '@/lib/chatStream.mjs';
import { siteConfig } from '@/lib/siteConfig';
import ChatOrb, { useOrbReactions, greetOrb } from './ChatOrb';
import ChatEdge from './ChatEdge';
import { useGlide, useMedia } from './chatHooks';

// Lời chào là chữ TĨNH, không phải câu do model sinh: mở khung chat ra mà phải chờ (và tốn
// một lượt gọi model) chỉ để đọc "chào bạn" thì vừa chậm vừa tốn tiền cho zero thông tin.
// Từ WIDE trở lên khung chat là cột bên phải (không còn bong bóng nổi); từ PUSH trở lên cột
// đẩy trang sang trái thay vì đè lên — khớp với các @media cùng số trong globals.css.
const WIDE = '(min-width: 1024px)';
const PUSH = '(min-width: 1400px)';
const PHONE = '(max-width: 859px)';

// Tên linh vật của khung chat — quả cầu "Tapi" (components/ChatOrb.jsx). Prompt phía server
// (lib/chatPrompt.mjs) cũng xưng đúng tên này, để khách hỏi "bạn tên gì" thì câu trả lời khớp.
const BOT_NAME = 'Tapi';

const GREETING =
  `Chào bạn! Mình là ${BOT_NAME}, trợ lý của QuickTapReview. Bạn cần tư vấn bảng NFC / standee, hay muốn tra đơn đã đặt?`;

// Gợi ý bấm nhanh — đồng thời là cách nói cho khách biết khung chat này trả lời được gì.
const MAX_INPUT_CHARS = 500;

const SUGGESTIONS = [
  'Giá bao nhiêu 1 cái?',
  'Lợi ích sử dụng là gì?',
  'Cách sử dụng như nào?',
  // Lời chào đã mời khách "tra đơn đã đặt" nhưng trước đây không có mẫu nào để bấm, nên chỉ
  // ai tự nghĩ ra cách hỏi mới dùng tới. Bot trả lời được câu này mà không cần sửa prompt:
  // luật xin đủ mã đơn + số điện thoại đã nằm ở lib/chatPrompt.mjs.
  'Cách check đơn?',
];

// Giữ hội thoại trong sessionStorage chứ KHÔNG phải localStorage: khách có thể vừa gõ mã đơn
// và số điện thoại vào đây để tra đơn, đóng tab thì nên hết. localStorage giữ mãi trên máy
// dùng chung (quán cà phê, máy quầy) là chuyện khác hẳn.
const STORE_KEY = 'qtr-chat';

// Khoá RIÊNG cho trạng thái thu nhỏ, tách khỏi STORE_KEY vì hai thứ được ghi ở hai nhịp khác
// nhau: hội thoại chỉ ghi khi có tin nhắn, còn trạng thái thu nhỏ phải ghi ngay lúc khách bấm
// nút — kể cả khi họ chưa hỏi câu nào.
const MINIMIZED_KEY = 'qtr-chat-minimized';

function newSessionId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState(null);
  // Đã đọc xong sessionStorage chưa — trước đó chưa biết là màn chào hay hội thoại cũ.
  const [loaded, setLoaded] = useState(false);
  const wide = useMedia(WIDE);

  const sessionIdRef = useRef(null);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const panelRef = useRef(null);
  const fabOrbRef = useRef(null);
  const headOrbRef = useRef(null);
  const welcomeOrbRef = useRef(null);
  const edgeRef = useRef(null);
  // Chỉ lấy con trỏ / trả con trỏ khi CHÍNH KHÁCH đóng mở; khung tự mở lúc vào trang thì không.
  const byUserRef = useRef(false);

  const fresh = messages.length === 0;
  const glideRef = useGlide(!loaded ? 'loading' : fresh ? 'new' : 'chat');

  // Tapi phản ứng với cả trang: dõi theo con trỏ, nảy khi click, lắc khi cuộn, ngủ gật.
  useOrbReactions();

  // Vừa trả lời xong thì cười một lúc; đang gõ thì nhìn xuống ô nhập.
  const [justAnswered, setJustAnswered] = useState(false);
  const [typing, setTyping] = useState(false);

  // Đọc sessionStorage trong effect chứ không lúc render: bản HTML tĩnh dựng lúc build không
  // biết gì về máy khách, đọc lúc render là lệch hydrate.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) || 'null');
      if (saved?.sessionId) sessionIdRef.current = saved.sessionId;
      if (Array.isArray(saved?.messages)) setMessages(saved.messages);
    } catch {
      /* chế độ riêng tư chặn sessionStorage — chat vẫn chạy, chỉ là không nhớ giữa các trang */
    }
    if (!sessionIdRef.current) sessionIdRef.current = newSessionId();

    // Mặc định MỞ SẴN khi khách vào trang — nhưng chỉ khi họ chưa chủ động thu nhỏ nó trong
    // phiên này. Thu nhỏ rồi mà cứ chuyển trang là nó bật lại thì thành phiền, không phải
    // tiện. Trạng thái nằm ở sessionStorage nên đóng tab là quên, lần sau vào lại mở như mới.
    // Riêng khoảng 1024–1399px thì không tự mở: ở đó cột chat đè lên trang, che mất nội dung.
    // Điện thoại cũng không: khung chat phủ kín màn hình, chỉ mở khi khách bấm.
    //
    // Mở trong effect chứ không phải useState(true): bản HTML tĩnh dựng lúc build không biết
    // khách đã thu nhỏ hay chưa, để nó render sẵn trạng thái mở thì người đã thu nhỏ sẽ thấy
    // khung loé lên một nhịp rồi mới biến mất. Mở ở đây còn được hưởng luôn hiệu ứng trượt vào.
    let remembered = null;
    try {
      remembered = sessionStorage.getItem(MINIMIZED_KEY);
    } catch {
      /* xem trên */
    }
    const overlays = window.matchMedia(WIDE).matches && !window.matchMedia(PUSH).matches;
    const phone = window.matchMedia(PHONE).matches;
    if (!phone && (remembered === '0' || (remembered === null && !overlays))) setOpen(true);
    setLoaded(true);
  }, []);

  // Đổi trạng thái mở/thu nhỏ VÀ nhớ lựa chọn đó. Mọi nút đều đi qua đây, không gọi setOpen
  // trực tiếp — nếu không thì có đường thu nhỏ mà không được ghi nhớ, và khung sẽ bật lại ở
  // trang kế tiếp.
  const doiTrangThai = useCallback((next) => {
    byUserRef.current = true;
    document.documentElement.classList.add('chat-animate');
    setOpen(next);
    try {
      sessionStorage.setItem(MINIMIZED_KEY, next ? '0' : '1');
    } catch {
      /* chế độ riêng tư chặn sessionStorage — vẫn đóng/mở được, chỉ là không nhớ qua trang */
    }
  }, []);

  useEffect(() => {
    if (!messages.length) return;
    try {
      sessionStorage.setItem(
        STORE_KEY,
        JSON.stringify({ sessionId: sessionIdRef.current, messages })
      );
    } catch {
      /* xem trên */
    }
  }, [messages]);

  // Luôn cuộn xuống mẩu chữ mới nhất, kể cả lúc model đang gõ dần.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, streaming, open]);

  // Đợi một nhịp mới focus: ngay lúc khung còn đang ẩn thì lệnh focus không ăn.
  useEffect(() => {
    if (!byUserRef.current) return undefined;
    const t = setTimeout(() => {
      if (open) inputRef.current?.focus();
      else edgeRef.current?.focus();
    }, 60);
    return () => clearTimeout(t);
  }, [open]);

  // Màn rộng: class trên <html> để globals.css chừa chỗ cho cột chat (từ 1400px).
  useEffect(() => {
    if (!open || !wide) return undefined;
    document.documentElement.classList.add('chat-docked');
    return () => document.documentElement.classList.remove('chat-docked');
  }, [open, wide]);

  // Cuộc trò chuyện mới: quên hội thoại cũ và đổi mã phiên.
  const cuocMoi = () => {
    setMessages([]);
    setError(null);
    sessionIdRef.current = newSessionId();
    try {
      sessionStorage.removeItem(STORE_KEY);
    } catch {
      /* xem trên */
    }
    inputRef.current?.focus();
  };

  // Esc để đóng — khung chat che gần hết màn hình điện thoại, phải có đường thoát bằng bàn phím.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') doiTrangThai(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, doiTrangThai]);

  const send = useCallback(
    async (raw) => {
      const text = String(raw ?? '').trim();
      if (!text || streaming) return;

      setError(null);
      setInput('');
      setTyping(false);

      // Lịch sử gửi lên PHẢI là bản vừa thêm câu mới, không phải `messages` của lần render
      // trước — nếu không thì câu vừa gõ bị bỏ sót khỏi ngữ cảnh.
      const next = [...messages, { role: 'user', content: text }];
      setMessages(next);
      setStreaming(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({
            messages: next.map(({ role, content }) => ({ role, content })),
            sessionId: sessionIdRef.current,
          }),
        });

        if (!res.ok || !res.body) {
          // Endpoint luôn trả JSON kèm `message` cho mọi mã lỗi (429 kèm số phút phải chờ,
          // 503 lúc thiếu cấu hình) — hiện đúng câu đó thay vì một lỗi kỹ thuật cụt lủn.
          const data = await res.json().catch(() => ({}));
          throw new Error(data.message || 'Không kết nối được với trợ lý.');
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let got = false;

        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const { events, rest } = splitSseEvents(buffer);
          buffer = rest;

          for (const event of events) {
            const data = sseData(event);
            if (!data) continue;

            let frame;
            try {
              frame = JSON.parse(data);
            } catch {
              continue;
            }

            if (frame.error) throw new Error(frame.error);
            // Bong bóng trả lời chỉ tạo khi có chữ đầu tiên — trước đó là dấu "Đang suy nghĩ".
            if (typeof frame.t === 'string' && frame.t) {
              const first = !got;
              got = true;
              setMessages((prev) =>
                first
                  ? [...prev, { role: 'assistant', content: frame.t, done: false }]
                  : [...prev.slice(0, -1), { ...prev.at(-1), content: prev.at(-1).content + frame.t }]
              );
            }
            // Chỉ câu trả lời trọn vẹn mới có nút sao chép.
            if (frame.done && got) {
              setMessages((prev) => [...prev.slice(0, -1), { ...prev.at(-1), done: true }]);
            }
          }
        }

        if (!got) throw new Error('Trợ lý chưa trả lời được. Bạn thử hỏi lại giúp mình.');
      } catch (err) {
        setError(err.message || 'Có lỗi xảy ra.');
      } finally {
        setStreaming(false);
      }
    },
    [messages, streaming]
  );

  // Tâm trạng của Tapi theo cuộc trò chuyện: đang chờ câu trả lời thì "nghĩ" (vòng quỹ đạo
  // quay, mắt ngước lên), chữ đang chảy về thì "nói" (miệng mấp máy), xong thì cười.
  const thinking = streaming && messages[messages.length - 1]?.role === 'user';
  const mood = streaming
    ? (thinking ? 'thinking' : 'talking')
    : justAnswered ? 'happy' : typing ? 'listening' : 'idle';

  const wasStreaming = useRef(false);
  useEffect(() => {
    if (wasStreaming.current && !streaming && !error) {
      setJustAnswered(true);
      const t = setTimeout(() => setJustAnswered(false), 1600);
      wasStreaming.current = streaming;
      return () => clearTimeout(t);
    }
    wasStreaming.current = streaming;
    return undefined;
  }, [streaming, error]);

  // Mở khung chat ra (kể cả tự mở lúc vào trang) thì Tapi "chào" một cái.
  useEffect(() => {
    if (!open) return;
    // Quả nào đang ẩn thì không ai thấy, chào cả ba cho gọn.
    greetOrb(fabOrbRef.current);
    greetOrb(headOrbRef.current);
    greetOrb(welcomeOrbRef.current);
  }, [open]);

  const onSubmit = (e) => {
    e.preventDefault();
    send(input);
  };

  return (
    <>
      <button
        type="button"
        className={open ? 'chat-fab is-open' : 'chat-fab'}
        onClick={() => doiTrangThai(!open)}
        aria-expanded={open}
        aria-controls="chat-panel"
        aria-label={open ? 'Thu nhỏ khung chat' : `Mở khung chat với ${BOT_NAME}, trợ lý QuickTapReview`}
      >
        {/* Tapi LUÔN ngồi ở đây, kể cả khi khung chat mở: khung chat là bong bóng lời thoại
            mọc ra từ Tapi (có đuôi chĩa xuống), nên khi trả lời khách thấy chính nó đang nghĩ /
            mấp máy miệng ngay bên dưới. Bấm lại vào Tapi (hoặc nút "—" trên đầu khung) để thu
            nhỏ. (Trước đây khi mở, nút biến thành một khối đen có dấu "—".) */}
        <ChatOrb ref={fabOrbRef} size={56} mood={mood} />
      </button>

      {/* Dùng hidden thay vì bỏ hẳn khỏi DOM: giữ nguyên vị trí cuộn và ô nhập đang gõ dở khi
          khách đóng rồi mở lại khung chat. */}
      <ChatEdge
        ref={edgeRef}
        label={`Mở khung chat với ${BOT_NAME}, trợ lý QuickTapReview`}
        name={BOT_NAME}
        hidden={open || !wide}
        onOpen={() => doiTrangThai(true)}
      />

      {/* Dùng hidden thay vì bỏ hẳn khỏi DOM: giữ nguyên vị trí cuộn và ô nhập đang gõ dở khi
          khách đóng rồi mở lại khung chat. */}
      <div
        id="chat-panel"
        className={fresh ? 'chat-panel is-fresh' : 'chat-panel'}
        ref={(el) => {
          panelRef.current = el;
          glideRef.current = el;
        }}
        hidden={!open}
        role="dialog"
        aria-modal="false"
        aria-label={`${BOT_NAME} — trợ lý QuickTapReview`}
      >
        <header className="chat-head">
          {!fresh && (
            <>
              {/* Ẩn ở khoảng 860–1023px: ở đó Tapi đã ngồi ở nút nổi ngay dưới khung. */}
              <span className="chat-head-orb" data-glide="orb">
                <ChatOrb ref={headOrbRef} size={36} mood={mood} />
              </span>
              <div className="chat-head-text">
                <strong>{BOT_NAME}</strong>
                <span className="chat-head-sub">Trợ lý · trả lời ngay 24/7</span>
              </div>
              <button
                type="button"
                className="chat-head-btn"
                onClick={cuocMoi}
                disabled={streaming}
                aria-label="Cuộc trò chuyện mới"
                title="Cuộc trò chuyện mới"
              >
                <Plus size={20} strokeWidth={2.2} />
              </button>
            </>
          )}
          {/* "Thu nhỏ" chứ không phải "Đóng": bấm vào đây không mất gì — hội thoại vẫn còn
              nguyên trong sessionStorage. Icon X dễ hiểu nhầm là "xoá cuộc trò chuyện". */}
          <button
            type="button"
            className="chat-head-btn chat-close"
            onClick={() => doiTrangThai(false)}
            aria-label="Thu nhỏ khung chat"
            title="Thu nhỏ (Esc)"
          >
            {wide ? <ChevronsRight size={22} strokeWidth={2} /> : <ChevronDown size={24} strokeWidth={2.2} />}
          </button>
        </header>

        <div className="chat-list" ref={listRef}>
          {fresh && (
            <span className="chat-welcome-orb" data-glide="orb">
              <ChatOrb ref={welcomeOrbRef} size={76} mood={mood} />
            </span>
          )}
          <p className={fresh ? 'chat-greeting' : 'chat-msg chat-msg-bot'}>{GREETING}</p>

          {messages.map((m, i) =>
            m.role === 'user' ? (
              <p key={i} className="chat-msg chat-msg-me">{m.content}</p>
            ) : (
              <div key={i} className="chat-answer">
                <p className="chat-msg chat-msg-bot">
                  {m.content}
                  {/* Con trỏ nhấp nháy ở đúng bong bóng đang được bơm chữ. */}
                  {streaming && i === messages.length - 1 && (
                    <span className="chat-caret" aria-hidden="true" />
                  )}
                </p>
                {/* Hội thoại lưu từ bản cũ không có cờ done — coi như đã xong. */}
                {m.done !== false && <CopyButton text={m.content} />}
              </div>
            )
          )}

          {thinking && (
            <div className="chat-thinking" role="status">
              <span className="chat-shine">Đang suy nghĩ</span>
              <span className="chat-lines" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          )}

          {error && (
            <p className="chat-error" role="alert">
              {error}{' '}
              <a href={siteConfig.phoneHref}>Gọi {siteConfig.phoneDisplay}</a>
            </p>
          )}
        </div>

        <form className="chat-form" onSubmit={onSubmit} data-glide="form">
          <input
            ref={inputRef}
            className="chat-input"
            value={input}
            onChange={(e) => { setInput(e.target.value); setTyping(e.target.value.trim() !== ''); }}
            onBlur={() => setTyping(false)}
            placeholder="Bạn muốn hỏi gì?"
            maxLength={MAX_INPUT_CHARS}
            disabled={streaming}
            aria-label="Câu hỏi của bạn"
          />
          <button type="submit" className="chat-send" disabled={streaming || !input.trim()} aria-label="Gửi" title="Gửi">
            <ArrowUp size={19} strokeWidth={2.4} />
          </button>
        </form>

        {/* Lượt đầu: gợi ý sẵn vài câu, vừa đỡ phải nghĩ vừa cho biết chat này trả lời được gì. */}
        {fresh && (
          <div className="chat-chips">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chat-chip" onClick={() => send(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        <p className="chat-note">
          Trợ lý có thể trả lời sai. Cần chắc:{' '}
          <a href={siteConfig.phoneHref}>gọi {siteConfig.phoneDisplay}</a>
        </p>
      </div>
    </>
  );
}

function CopyButton({ text }) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!done) return undefined;
    const t = setTimeout(() => setDone(false), 1600);
    return () => clearTimeout(t);
  }, [done]);
  const label = done ? 'Đã sao chép' : 'Sao chép câu trả lời';
  return (
    <button
      type="button"
      className={done ? 'chat-copy is-done' : 'chat-copy'}
      aria-label={label}
      title={label}
      // Trình duyệt chặn clipboard thì thôi: khách vẫn bôi đen chép tay được.
      onClick={() => navigator.clipboard?.writeText(text).then(() => setDone(true), () => {})}
    >
      {done ? <Check size={15} strokeWidth={2.4} /> : <Copy size={15} strokeWidth={2} />}
    </button>
  );
}
