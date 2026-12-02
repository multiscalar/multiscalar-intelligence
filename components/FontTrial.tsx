"use client";

import { useEffect, useState } from "react";

// Development only: switch the page between fonts. Renders nothing in
// production.
//
// Diatype is the chosen typeface and the default here, but only its trial
// files exist (public/_trial-fonts/, git-ignored, never deployed), so
// production stays in Space Grotesk until a web licence is bought. Without
// the trial files, the Diatype setting falls back to Space Grotesk.
//
// The swatches set the page background (the --bg variable read by
// site.module.css and globals.css); the choice goes in the URL as ?bg=.
//
// The × folds the switcher into a small "Aa" tab in the corner; clicking the
// tab opens it again. The choice is remembered (localStorage) across reloads.

const FONTS = [
  { id: "diatype", label: "Diatype" },
  { id: "space-grotesk", label: "Space Grotesk" },
  { id: "archivo", label: "Archivo" },
  { id: "gt-standard", label: "GT Standard" },
  // Free
  { id: "switzer", label: "Switzer" },
  { id: "instrument", label: "Instrument" },
  { id: "host", label: "Host" },
  { id: "hanken", label: "Hanken" },
];

// Background candidates. The first is the site's paper colour.
const BGS = ["#f6f6f4", "#f4f3ee", "#f1f2ef", "#ffffff"];

const DEFAULT = "diatype";
const HIDDEN_KEY = "font-trial-hidden";
const DEV = process.env.NODE_ENV === "development";

export default function FontTrial() {
  const [font, setFont] = useState(DEFAULT);
  const [hidden, setHidden] = useState(false);
  const [bg, setBg] = useState(BGS[0]);

  useEffect(() => {
    if (!DEV) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/_trial-fonts/trial.css";
    document.head.appendChild(link);
    const initial = new URLSearchParams(location.search).get("font");
    if (initial) setFont(initial);
    const initialBg = new URLSearchParams(location.search).get("bg");
    if (initialBg && /^[0-9a-f]{6}$/i.test(initialBg)) setBg(`#${initialBg.toLowerCase()}`);
    setHidden(localStorage.getItem(HIDDEN_KEY) === "1");
    return () => link.remove();
  }, []);

  useEffect(() => {
    if (!DEV) return;
    document.documentElement.dataset.font = font;
    const url = new URL(location.href);
    if (font === DEFAULT) url.searchParams.delete("font");
    else url.searchParams.set("font", font);
    history.replaceState(null, "", url);
  }, [font]);

  useEffect(() => {
    if (!DEV) return;
    const root = document.documentElement;
    const url = new URL(location.href);
    if (bg === BGS[0]) {
      root.style.removeProperty("--bg");
      url.searchParams.delete("bg");
    } else {
      root.style.setProperty("--bg", bg);
      url.searchParams.set("bg", bg.slice(1));
    }
    history.replaceState(null, "", url);
  }, [bg]);

  if (!DEV) return null;

  const toggle = (next: boolean) => {
    setHidden(next);
    if (next) localStorage.setItem(HIDDEN_KEY, "1");
    else localStorage.removeItem(HIDDEN_KEY);
  };

  if (hidden) {
    return (
      <button
        type="button"
        data-font-trial
        onClick={() => toggle(false)}
        aria-label="Show the font switcher"
        title="Show the font switcher"
        style={{
          all: "unset",
          position: "fixed",
          right: 16,
          bottom: 16,
          zIndex: 10,
          cursor: "pointer",
          padding: "6px 10px",
          background: "#fff",
          border: "1px solid #dfe2e0",
          color: "#141716",
          fontSize: 13,
          fontFamily: "system-ui, sans-serif",
          opacity: 0.7,
        }}
      >
        Aa
      </button>
    );
  }

  return (
    <div
      data-font-trial
      style={{
        position: "fixed",
        right: 16,
        bottom: 16,
        zIndex: 10,
        display: "flex",
        gap: 4,
        padding: 4,
        background: "#fff",
        border: "1px solid #dfe2e0",
        fontSize: 13,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {FONTS.map((f) => (
        <button
          key={f.id}
          type="button"
          onClick={() => setFont(f.id)}
          style={{
            all: "unset",
            cursor: "pointer",
            padding: "6px 10px",
            fontFamily: "system-ui, sans-serif",
            background: font === f.id ? "#141716" : "transparent",
            color: font === f.id ? "#fff" : "#141716",
          }}
        >
          {f.label}
        </button>
      ))}
      <span style={{ display: "flex", alignItems: "center", gap: 6, padding: "0 6px", marginLeft: 4, borderLeft: "1px solid #dfe2e0" }}>
        {BGS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setBg(c)}
            aria-label={`Background ${c}`}
            title={c.toUpperCase()}
            style={{
              all: "unset",
              cursor: "pointer",
              width: 18,
              height: 18,
              background: c,
              border: "1px solid #c9cdcb",
              outline: bg === c ? "2px solid #141716" : "none",
              outlineOffset: 1,
            }}
          />
        ))}
      </span>
      <button
        type="button"
        onClick={() => toggle(true)}
        aria-label="Hide the font switcher"
        title="Hide the font switcher"
        style={{
          all: "unset",
          cursor: "pointer",
          padding: "6px 10px",
          marginLeft: 4,
          borderLeft: "1px solid #dfe2e0",
          color: "#545b58",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        ×
      </button>
    </div>
  );
}
