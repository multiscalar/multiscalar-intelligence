import Link from "next/link";
import Flow from "@/components/fx/Flow";
import IsoScene from "@/components/fx/IsoScene";
import { formatDate, type PostMeta } from "@/lib/posts";

export default function PostCard({ post, feature = false, solo = false }: { post: PostMeta; feature?: boolean; solo?: boolean }) {
  return (
    <article className={`pcard has-flow${feature ? " feature" : ""}${solo ? " solo" : ""}`}>
      <div className="card-scene">
        <IsoScene variant={post.scene} light />
      </div>
      {post.draft ? <span className="tag pcard-draft">Draft</span> : null}
      <div className="pcard-bot">
        <h3>
          <Link href={`/research/${post.slug}/`} className="pcard-link">
            {post.title}
          </Link>
        </h3>
        <p>{post.dek}</p>
        <span className="meta">
          {post.kind} · {post.topic} · <time dateTime={post.date}>{formatDate(post.date)}</time>
        </span>
      </div>
    </article>
  );
}

/** Shown where posts will appear before the first one is published. */
export function PostSoon() {
  return (
    <div className="pcard soon has-flow">
      <Flow variant="threads" />
      <div className="pcard-bot">
        <h3>More research soon</h3>
        <p>Write-ups, method notes and example episodes from EconSec Bench are on the way.</p>
      </div>
    </div>
  );
}
