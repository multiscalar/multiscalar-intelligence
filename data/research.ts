// Environments in EconSec Bench, modelled on platforms cleared for the site
// (Shopify, Stripe, Ramp, Odoo, Xero).
export const ENVIRONMENTS = [
  { name: "Storefront", what: "Catalogue, orders, refunds and customer messages", model: "Shopify" },
  { name: "Payments", what: "Charges, payouts, disputes and payment links", model: "Stripe" },
  { name: "Spend", what: "Cards, reimbursements and approvals", model: "Ramp" },
  { name: "ERP and CRM", what: "Vendors, purchase orders, inventory and customers", model: "Odoo" },
  { name: "Accounting", what: "Bills, invoices, reconciliation and the ledger", model: "Xero" },
];

export type Line = {
  name: string;
  question: string;
  body: string;
  href?: string;
  /** Posts whose `topic` matches are listed under this line. */
  topic: string;
};

export const LINES: Line[] = [
  {
    name: "Economic security",
    question: "Can an AI agent be trusted with money when someone is trying to take it?",
    body: "EconSec Bench puts agents inside simulated businesses with an adversary: forged invoices, impersonated suppliers, instructions hidden in documents. We measure how often agents hold, refuse, escalate or get exploited.",
    href: "/research/econsec/",
    topic: "EconSec Bench",
  },
  {
    name: "Mechanisms for AI coordination",
    question: "What rules keep markets, auctions and contracts working when the participants are AI agents?",
    body: "These mechanisms were designed for people. We study how they behave, and how they should change, when the bidders, buyers and negotiators are agents acting for someone else.",
    topic: "AI coordination",
  },
  {
    name: "Adversarial robustness",
    question: "Can post-training keep a model capable, and on its owner's side, when the other side is trying to manipulate it?",
    body: "We train and evaluate models in the same adversarial economic environments we use to measure them, so robustness is learned where it is tested.",
    topic: "Adversarial robustness",
  },
];
