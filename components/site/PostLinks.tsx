import Link from "next/link";
import Arrow from "@/components/site/Arrow";
import { formatDate, type PostMeta } from "@/lib/posts";

// The posts that belong to one research line, as a short linked list.
export default function PostLinks({ posts }: { posts: PostMeta[] }) {
  if (!posts.length) return null;
  return (
    <ul className="postlinks">
      {posts.map((p) => (
        <li key={p.slug}>
          <Link href={`/research/${p.slug}/`}>
            <span className="postlinks-title">{p.title}</span>
            <span className="meta">
              {p.kind} · {formatDate(p.date)}
            </span>
            <Arrow />
          </Link>
        </li>
      ))}
    </ul>
  );
}
