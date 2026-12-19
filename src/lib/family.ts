import { projects } from "../content";
import type { Project } from "../types";

/** All works that share a series name, in list order. */
export const familyOf = (p: Project) => (p.family ? projects.filter((x) => x.family === p.family) : [p]);

/** The first work of a series stands for the whole series in lists. */
export const isLead = (p: Project) => !p.family || familyOf(p)[0].slug === p.slug;

/** Works with each series folded into its first work. */
export const collapse = (list: Project[]) => list.filter(isLead);

/** Two other works to suggest after a case study: same group first, starting after this one, so every page suggests different works. */
export function nextWorks(p: Project, n = 2): Project[] {
  const leads = collapse(projects).filter((x) => !(p.family && x.family === p.family) && x.slug !== p.slug);
  const lead = familyOf(p)[0];
  const order = collapse(projects);
  const at = order.findIndex((x) => x.slug === lead.slug);
  const rotated = [...order.slice(at + 1), ...order.slice(0, Math.max(at, 0))].filter((x) => leads.includes(x));
  const same = rotated.filter((x) => x.category === p.category);
  const rest = rotated.filter((x) => x.category !== p.category);
  return [...same, ...rest].slice(0, n);
}
