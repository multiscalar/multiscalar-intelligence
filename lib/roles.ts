// Open roles. The careers page, each role's page (app/careers/[slug]) and the
// company page all read from here. A role's page carries its application form
// and the data that lists it in Google's job search.
//
// PLACEHOLDER roles: titles, teams, dates and copy stand in for the real
// openings. Replace them before launch; remove a role when it's filled.

export type Role = {
  slug: string;
  title: string;
  team: string;
  // As shown, e.g. "London" or "London or remote".
  location: string;
  // Open to people working remotely (in the UK and Europe).
  remote: boolean;
  posted: string; // ISO
  // One or two sentences: the job, in plain words.
  summary: string;
  sections: { heading: string; items: string[] }[];
};

export const ROLES: Role[] = [
  {
    slug: "research-scientist-multi-agent-rl",
    title: "Research Scientist, Multi-Agent RL",
    team: "Research",
    location: "London",
    remote: false,
    posted: "2026-12-01",
    summary:
      "Train agents that trade, negotiate and pay inside simulated economies, and find out where they break.",
    sections: [
      {
        heading: "What you'll do",
        items: [
          "Design training setups where many agents compete and cooperate over money.",
          "Study how their behaviour changes with incentives, information and scale.",
          "Publish what you find, with the code and the environments.",
        ],
      },
      {
        heading: "What we look for",
        items: [
          "Research experience in reinforcement learning, game theory or a nearby field.",
          "Fluent Python and PyTorch or JAX; you run your own experiments end to end.",
          "Curiosity about markets and how people and machines behave in them.",
        ],
      },
    ],
  },
  {
    slug: "research-engineer-environments",
    title: "Research Engineer, Environments",
    team: "Research",
    location: "London",
    remote: false,
    posted: "2026-12-01",
    summary:
      "Build the simulated economies our agents live in: ledgers, banks, suppliers and the attacks against them.",
    sections: [
      {
        heading: "What you'll do",
        items: [
          "Build environments that model real financial work, fast enough to train in.",
          "Write the scenarios and attacks our benchmarks are made of.",
          "Keep the tooling that researchers use every day reliable.",
        ],
      },
      {
        heading: "What we look for",
        items: [
          "Strong software engineering, in Python and one systems language.",
          "Experience with simulation, distributed systems or ML infrastructure.",
          "Care for correctness: in money, small errors matter.",
        ],
      },
    ],
  },
  {
    slug: "member-of-technical-staff-evaluations",
    title: "Member of Technical Staff, Evaluations",
    team: "Evals",
    location: "London or remote",
    remote: true,
    posted: "2026-12-01",
    summary: "Measure whether AI agents can be trusted with money, and turn what we learn into open benchmarks.",
    sections: [
      {
        heading: "What you'll do",
        items: [
          "Design evaluations that tell a careful agent from a lucky one.",
          "Run frontier models through them and report the results.",
          "Maintain EconSec Bench and work with the labs and companies that use it.",
        ],
      },
      {
        heading: "What we look for",
        items: [
          "Experience building evaluations or benchmarks for ML systems.",
          "Statistical care: you know when a difference is real.",
          "Clear writing; much of the job is explaining results.",
        ],
      },
    ],
  },
  {
    slug: "forward-deployed-engineer",
    title: "Forward Deployed Engineer",
    team: "Deployment",
    location: "London",
    remote: false,
    posted: "2026-12-01",
    summary:
      "Work with the companies that run our models, from the first call to the model in production on their own systems.",
    sections: [
      {
        heading: "What you'll do",
        items: [
          "Understand a customer's financial workflows and where models can help.",
          "Adapt and deploy our models on their infrastructure.",
          "Bring what you learn in the field back to research.",
        ],
      },
      {
        heading: "What we look for",
        items: [
          "Several years shipping software that customers depend on.",
          "Comfort with both the technical work and the room it's discussed in.",
          "Experience in finance or fintech is a plus.",
        ],
      },
    ],
  },
];

export const findRole = (slug: string) => ROLES.find((r) => r.slug === slug);

export const roleHref = (role: Role) => `/careers/${role.slug}/`;

// How hiring goes, in order. PLACEHOLDER: confirm the steps and the times.
export const HIRING_STEPS = [
  { title: "Apply", text: "Send your CV and a line about why. We reply to everyone within two weeks." },
  { title: "First call", text: "Thirty minutes with someone on the team: your work, ours, and what you want next." },
  { title: "Technical round", text: "A problem close to the job, worked through together. No puzzles." },
  { title: "Meet the team", text: "Half a day with the people you'd work with, then a decision within a week." },
];
