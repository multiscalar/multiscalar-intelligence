import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf">
      <Link className="nf-brand" href="/">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/brand/wordmark.svg" alt="Multiscalar Intelligence" width={9063} height={1854} />
      </Link>
      <h1>This page doesn&rsquo;t exist</h1>
      <p>
        It may have moved. Try the <Link href="/research/">Research Blog</Link> or go{" "}
        <Link href="/">home</Link>.
      </p>
    </main>
  );
}
