import { siteConfig } from '@/lib/siteConfig';
import { FacebookIcon, InstagramIcon, ThreadsIcon, TikTokIcon } from './SocialIcons';

const ICONS = { facebook: FacebookIcon, instagram: InstagramIcon, threads: ThreadsIcon, tiktok: TikTokIcon };

// Link mạng xã hội, dùng chung. variant="round": nút tròn có logo (footer). variant="card":
// thẻ logo + tên + tài khoản (trang Khám phá). Mở tab mới, không nofollow (tài khoản của mình).
export default function SocialLinks({ variant = 'round' }) {
  return (
    <ul className={`soc soc-${variant}`} aria-label="Mạng xã hội">
      {siteConfig.socials.map((s) => {
        const Icon = ICONS[s.icon];
        return (
          <li key={s.url}>
            <a className={`soc-link soc-${s.icon}`} href={s.url} target="_blank" rel="noopener" aria-label={s.label} title={s.label}>
              <span className="soc-badge"><Icon className="i" /></span>
              {variant === 'round' && <span className="soc-cap">{s.short.replace('Instagram ', 'IG ')}</span>}
              {variant === 'card' && (
                <span className="soc-text">
                  <b>{s.short}</b>
                  <span>{s.handle}</span>
                </span>
              )}
            </a>
          </li>
        );
      })}
    </ul>
  );
}
