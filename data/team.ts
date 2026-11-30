type Logo = { name: string; src: string; height: number; partner?: boolean };

// Where the founding team worked and studied before Multiscalar. Entries with
// `partner: true` are also current research partners and affiliations
// (ESA, Oxford, Stanford, Together AI, ARIA; confirmed by the founders).
export const LOGOS: Logo[] = [
  { name: "European Space Agency", src: "/logos/esa.svg", height: 22, partner: true },
  { name: "University of Oxford", src: "/logos/oxford.svg", height: 30, partner: true },
  { name: "Stanford University", src: "/logos/stanford.svg", height: 17, partner: true },
  { name: "Together AI", src: "/logos/together-ai.png", height: 22, partner: true },
  { name: "ARIA, Advanced Research and Invention Agency", src: "/logos/aria.png", height: 30, partner: true },
  { name: "Ethereum Foundation", src: "/logos/ethereum-foundation.svg", height: 32 },
  { name: "Microsoft", src: "/logos/microsoft.svg", height: 19 },
  { name: "Lyft", src: "/logos/lyft.svg", height: 24 },
  { name: "Translated", src: "/logos/translated.svg", height: 24 },
];
