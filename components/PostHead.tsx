import Link from "next/link";
import { formatDate, type Post } from "@/lib/posts";

export default function PostHead({ post }: { post: Post }) {
  return (
    <header className="phead">
      <Link className="crumb" href="/research/">
        Research Blog
      </Link>
      <p className="pmeta">
        {post.kind} · <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
      <h1 className="rtitle">{post.title}</h1>
      <p className="pdek">{post.dek}</p>
    </header>
  );
}
