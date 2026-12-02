"use client";

import { useEffect, useState } from "react";

// Development only: switch the page between Archivo and trial fonts kept in
// public/_trial-fonts/ (git-ignored). Renders nothing in production.

const FONTS = [
  { id: "archivo", label: "Archivo" },
  { id: "diatype", label: "Diatype" },
  { id: "gt-standard", label: "GT Standard" },
  // Free
  { id: "switzer", label: "Switzer" },
  { id: "instrument", label: "Instrument" },
  { id: "host", label: "Host" },
  { id: "hanken", label: "Hanken" },
];

const DEV = process.env.NODE_ENV === "development";

export default function FontTrial() {
  const [font, setFont] = useState("archivo");

  useEffect(() => {
    if (!DEV) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/_trial-fonts/trial.css";
    document.head.appendChild(link);
    const initial = new URLSearchParams(location.search).get("font");
    if (initial) setFont(initial);
    return () => link.remove();
  }, []);

  useEffect(() => {
    if (!DEV) return;
    document.documentElement.dataset.font = font;
    const url = new URL(location.href);
    if (font === "archivo") url.searchParams.delete("font");
    else url.searchParams.set("font", font);
    history.replaceState(null, "", url);
  }, [font]);

  if (!DEV) return null;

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
    </div>
  );
}
