import { instagramFeeds } from '@/data/instagram';
import TitleArt from '@/components/TitleArt';
import { InstagramIcon } from './SocialIcons';

// Lưới bài Instagram của hai tài khoản cùng nhà. Không nhúng script của Instagram: ảnh tĩnh +
// link thường, trang không nặng thêm và không bị theo dõi.
export default function InstagramFeed() {
  return (
    <section className="section" id="instagram">
      <div className="container">
        <header className="section-head">
          <p className="kicker">Instagram</p>
          <h2>Trên Instagram của QuickTap</h2>
          <TitleArt name="title-instagram" />
        </header>
        {instagramFeeds.map(({ handle, name, posts }) => (
          <div className="ig-feed" key={handle}>
            <div className="ig-feed-head">
              <h3>{name}</h3>
              <a className="ig-follow" href={`https://www.instagram.com/${handle}/`} target="_blank" rel="noopener">
                <InstagramIcon className="i" />
                Theo dõi @{handle}
              </a>
            </div>
            <ul className="ig-grid">
              {posts.map(([code, img, alt]) => (
                <li key={code}>
                  <a href={`https://www.instagram.com/p/${code}/`} target="_blank" rel="noopener">
                    <img src={`/assets/ig/${img}.webp`} alt={alt} width="540" height="675" loading="lazy" decoding="async" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
