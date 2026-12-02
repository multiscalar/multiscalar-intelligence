export const EMAIL = "info@multiscalar.ai";

// "partner": a current research partner or affiliation (confirmed by the
// founders). "background": where the founding team worked before Multiscalar.
// Fulcrum has no group yet: its relationship isn't recorded, so the company
// page leaves it out until it's confirmed.
export type Logo = {
  name: string;
  src: string;
  height: number;
  group?: "partner" | "background";
};

// Logos in public/logos/. Heights balance wide wordmarks against compact marks.
export const LOGOS: Logo[] = [
  { name: "University of Oxford", src: "/logos/oxford.svg", height: 26, group: "partner" },
  { name: "Stanford University", src: "/logos/stanford.svg", height: 16, group: "partner" },
  { name: "ARIA, Advanced Research and Invention Agency", src: "/logos/aria.png", height: 24, group: "partner" },
  { name: "Ethereum Foundation", src: "/logos/ethereum-foundation.svg", height: 28, group: "background" },
  { name: "Microsoft", src: "/logos/microsoft.svg", height: 18, group: "background" },
  { name: "European Space Agency", src: "/logos/esa.svg", height: 20, group: "partner" },
  { name: "Lyft", src: "/logos/lyft.svg", height: 22, group: "background" },
  { name: "Translated", src: "/logos/translated.svg", height: 22, group: "background" },
  { name: "Together AI", src: "/logos/together-ai.png", height: 22, group: "partner" },
  { name: "Fulcrum", src: "/logos/fulcrum.svg", height: 15 },
];
