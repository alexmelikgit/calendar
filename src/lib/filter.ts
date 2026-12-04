/**
 * Which feast types are shown. When the page opens, only the folk feasts are
 * visible; the others are switched on with the chips. The choice lives in the
 * URL as "?hide=<ids>" ("none" = show everything; no parameter = the default).
 */
const DEFAULT_VISIBLE = "folk";

type WithId = { id: string };

/** The categories hidden when no "?hide" is given. */
export function defaultHidden(categories: WithId[]): string[] {
  return categories.filter((c) => c.id !== DEFAULT_VISIBLE).map((c) => c.id);
}

export function parseHidden(param: string | null, categories: WithId[]): string[] {
  if (param === null) return defaultHidden(categories);
  if (param === "none") return [];
  return param.split(",").filter((id) => categories.some((c) => c.id === id));
}

/** The "?hide" value for this choice, or null when it is the default. */
export function serializeHidden(hidden: Set<string>, categories: WithId[]): string | null {
  const def = defaultHidden(categories);
  if (hidden.size === def.length && def.every((id) => hidden.has(id))) return null;
  return hidden.size ? [...hidden].join(",") : "none";
}
