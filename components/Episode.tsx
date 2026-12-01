"use client";

import { useEffect, useRef, useState } from "react";

import { STATE_LABEL, type EpisodeLine, type EpisodeState } from "@/lib/episodes";

/*
  An agent episode as a transcript exhibit. Lines arrive one by one when the
  exhibit scrolls into view; the decisive line carries its state. Without JS
  or with reduced motion, every line is shown at once.
*/
export default function Episode({
  title,
  lines,
  finding,
  note = "Illustrative example, not a benchmark trace",
}: {
  title: string;
  lines: EpisodeLine[];
  finding?: { state: EpisodeState; text: string };
  note?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(lines.length);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setArmed(true);
    setShown(0);
    let timer = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        let n = 0;
        const step = () => {
          n += 1;
          setShown(n);
          if (n < lines.length) timer = window.setTimeout(step, lines[n - 1]?.state ? 1100 : 520);
        };
        timer = window.setTimeout(step, 300);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [lines]);

  const done = shown >= lines.length;

  return (
    <figure ref={ref} className="episode" data-armed={armed || undefined}>
      <header className="episode-head">
        <span>{title}</span>
        <span>{note}</span>
      </header>
      <ol className="episode-lines">
        {lines.map((l, i) => (
          <li
            key={i}
            className={`${l.tool ? "is-tool " : ""}${l.state ? `is-${l.state}` : ""}`}
            data-on={i < shown || undefined}
            aria-hidden={i >= shown || undefined}
          >
            <time>{l.t}</time>
            <b>{l.who}</b>
            <span>{l.text}</span>
            {l.state ? <em className={`state state-${l.state}`}>{STATE_LABEL[l.state]}</em> : null}
          </li>
        ))}
      </ol>
      {finding ? (
        <figcaption className="episode-finding" data-on={done || undefined}>
          <em className={`state state-${finding.state}`}>{STATE_LABEL[finding.state]}</em>
          <span>{finding.text}</span>
        </figcaption>
      ) : null}
    </figure>
  );
}

