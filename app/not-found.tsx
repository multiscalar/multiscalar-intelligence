import Link from "next/link";
import Flow from "@/components/fx/Flow";
import Arrow from "@/components/site/Arrow";

export default function NotFound() {
  return (
    <section className="nf">
      <Flow variant="bloom" />
      <div className="wrap nf-inner">
        <h1 className="display">Out of focus</h1>
        <p className="lede">This page doesn&rsquo;t exist, or it moved when the site was rebuilt.</p>
        <Link className="btn" href="/">
          Back to the lab <Arrow />
        </Link>
      </div>
    </section>
  );
}
