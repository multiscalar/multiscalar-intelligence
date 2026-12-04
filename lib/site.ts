export const EMAIL = "info@multiscalar.ai";
// Where applications go: info@ for now. Point it at its own address (a
// Google Group, like info@) when hiring outgrows the shared inbox.
export const CAREERS_EMAIL = EMAIL;

// "partner": a current research partner or affiliation (confirmed by the
// founders). "background": where the founding team worked before Multiscalar.
// Lametus has no group yet: its relationship isn't recorded, so the company
// page leaves it out until it's confirmed.
// photo: a square portrait in public/ (shown in black and white), or
// "placeholder" for a gray square until there is one. Leave it out for none.
export type Quote = { text: string; name: string; role: string; photo?: string };

export type Logo = {
  name: string;
  src: string;
  height: number;
  group?: "partner" | "background";
  // What someone there says about working with us: shown on the home page
  // behind a + in the logo's cell.
  quote?: Quote;
};

// PLACEHOLDER quotes, to build the pattern against. Replace each with a real,
// approved quote, or delete it; never publish these.
const placeholder = (org: string): Quote => ({
  text: `Placeholder. A sentence or two from someone at ${org} about working with Multiscalar goes here.`,
  name: "Name Surname",
  role: `Role, ${org}`,
  photo: "placeholder",
});

// Logos in public/logos/. Heights balance wide wordmarks against compact marks.
export const LOGOS: Logo[] = [
  {
    name: "University of Oxford",
    src: "/logos/oxford.svg",
    height: 26,
    group: "partner",
    quote: placeholder("University of Oxford"),
  },
  { name: "Stanford University", src: "/logos/stanford.svg", height: 16, group: "partner" },
  {
    name: "ARIA, Advanced Research and Invention Agency",
    src: "/logos/aria.png",
    height: 24,
    group: "partner",
    quote: placeholder("ARIA"),
  },
  { name: "Ethereum Foundation", src: "/logos/ethereum-foundation.svg", height: 28, group: "background" },
  { name: "Microsoft", src: "/logos/microsoft.svg", height: 18, group: "background" },
  {
    name: "European Space Agency",
    src: "/logos/esa.svg",
    height: 20,
    group: "partner",
    quote: placeholder("ESA"),
  },
  { name: "Lyft", src: "/logos/lyft.svg", height: 22, group: "background" },
  { name: "Translated", src: "/logos/translated.svg", height: 22, group: "background" },
  {
    name: "Together AI",
    src: "/logos/together-ai.png",
    height: 22,
    group: "partner",
    // PLACEHOLDER text and role: the portrait and name are real.
    quote: {
      ...placeholder("Together AI"),
      name: "Federico Bianchi",
      photo: "/people/federico-bianchi.webp",
    },
  },
  // From lametus.it, the only size the site serves (191 x 144).
  { name: "Lametus", src: "/logos/lametus.png", height: 36 },
];
