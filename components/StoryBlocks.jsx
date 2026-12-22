import Link from 'next/link';
import { photo } from '@/data/kham-pha';
import { ArrowRightIcon } from './icons';

// Vẽ phần thân một bài trong mục Khám phá từ mảng `blocks` (xem data/kham-pha.js).
export default function StoryBlocks({ blocks }) {
  return blocks.map((b, i) => {
    if (b.t === 'h') return <h2 key={i} className="kp-h">{b.text}</h2>;
    if (b.t === 'p') return <p key={i} className="kp-p">{b.text}</p>;
    if (b.t === 'scene') {
      return (
        <figure key={i} className="kp-scene">
          <img src={`/assets/kham-pha/${b.src}.webp`} alt={b.alt} width="1400" height="900" loading="lazy" decoding="async" />
          {b.caption && <figcaption className="kp-caption">{b.caption}</figcaption>}
        </figure>
      );
    }
    if (b.t === 'photos') {
      return (
        <figure key={i} className="kp-photos">
          <div className={`kp-photo-grid kp-n${b.items.length}`}>
            {b.items.map((k, j) => {
              const v = photo(k);
              return (
                <div key={k} className="kp-photo">
                  <img src={`/assets/kham-pha/${v.img}.webp`} alt={v.alt} width="900" height="1200" loading="lazy" decoding="async" />
                  <figcaption>{b.colors ? <b>{b.colors[j]}</b> : null}{v.name}</figcaption>
                </div>
              );
            })}
          </div>
          {b.caption && <p className="kp-caption">{b.caption}</p>}
        </figure>
      );
    }
    if (b.t === 'steps') {
      return (
        <ol key={i} className="kp-steps">
          {b.items.map((s) => <li key={s}>{s}</li>)}
        </ol>
      );
    }
    if (b.t === 'cta') {
      const link = b.external
        ? <a className="btn btn-primary" href={b.href} target="_blank" rel="noopener">{b.label}<ArrowRightIcon className="i" /></a>
        : <Link className="btn btn-primary" href={b.href}>{b.label}<ArrowRightIcon className="i" /></Link>;
      return (
        <div key={i} className="kp-cta">
          <p>{b.text}</p>
          {link}
        </div>
      );
    }
    return null;
  });
}
