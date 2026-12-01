import Link from "next/link";
import { formatDate, type Post } from "@/lib/posts";

export default function PostHead({ post }: { post: Post }) {
  return (
    <header className="phead">
      <Link className="crumb" href="/research/">
        Research Blog
      </Link>
      <h1 className="rtitle">{post.title}</h1>
      <p className="pdek">{post.dek}</p>
      <p className="pmeta">
        <span>{post.kind}</span>
        <span>{post.line}</span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </p>
    </header>
  );
}
