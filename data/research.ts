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
    name: "Security of economic agents",
    question: "What does it take to turn an AI agent against the business it works for?",
    body: "EconSec Bench puts agents inside simulated businesses with an adversary: forged invoices, impersonated suppliers, instructions hidden in documents. We measure how often agents hold, refuse, escalate or get exploited.",
    href: "/research/econsec/",
    topic: "EconSec Bench",
  },
];
