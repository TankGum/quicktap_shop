import Link from 'next/link';
import ProgressiveImg from '@/components/ProgressiveImg';
import { formatDate } from '@/lib/blog';

// Thẻ một bài blog — dùng chung cho /blog, khối "Bài viết mới" ở trang chủ và "Bài viết khác"
// cuối mỗi bài. `as` để trang chủ/cuối bài dùng h3 (đã có h2 của khối), còn /blog dùng h2.
export default function BlogCard({ post, as: Heading = 'h2', showDate = true }) {
  return (
    <Link href={post.href} className="blog-card-link">
      {post.cover && (
        <span className="blog-card-media">
          <ProgressiveImg
            src={post.cover}
            alt=""
            sizes="(min-width: 1040px) 340px, (min-width: 720px) 45vw, 100vw"
          />
        </span>
      )}
      <span className="blog-card-body">
        <span className="blog-meta">
          {showDate && <><time dateTime={post.date}>{formatDate(post.date)}</time> · </>}
          {post.minutes} phút đọc
        </span>
        <Heading className="blog-card-title">{post.title}</Heading>
        {post.description && <span className="blog-card-desc">{post.description}</span>}
        <span className="blog-card-more">Đọc bài →</span>
      </span>
    </Link>
  );
}
