/**
 * English values for the contact form's dropdowns. Every language shows its own
 * labels (same order, same length) but submits these, so enquiries reach the
 * team in English whatever language the visitor used.
 */
export const SERVICES = ['Android App Development', 'iOS App Development', 'Cross-Platform App Development', 'Custom Mobile Application', 'AI-Powered Application', 'CRM / Enterprise Application', 'E-commerce Application', 'Existing App Modernization', 'Other'];
export const INDUSTRIES = ['Real Estate', 'Manufacturing', 'Education', 'Healthcare', 'E-commerce / Retail', 'Professional Services', 'Technology / SaaS', 'Logistics', 'Other'];

/**
 * Budget tiers by the country code picked in the form, as the three break
 * points between four ranges (under a, a – b, b – c, c+). Shown in the visitor's
 * language; submitted in English with the currency, e.g. "₹3L – ₹8L".
 * Confirm these with sales before launch.
 */
/** Budget tiers in Indian rupees (lakhs), the same for every country code. */
export const BUDGETS: [string, string][] = [['₹1L', '₹2L'], ['₹2L', '₹5L'], ['₹5L', '₹10L'], ['₹10L', '₹25L']];

type BudgetText = {range: string; unsure: string};
const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

/** English wording for submitted values; keep in step with contact.budget in ./en.ts. */
const BUDGET_EN: BudgetText = {range: '{a} – {b}', unsure: 'Not sure yet'};

/** Budget options: [submitted English value, label in `t`]. */
export function budgetOptions(t: BudgetText): [string, string][] {
  const make = (x: BudgetText) => [...BUDGETS.map(([a, b]) => fill(x.range, {a, b})), x.unsure];
  const labels = make(t);
  return make(BUDGET_EN).map((v, i) => [v, labels[i]]);
}
