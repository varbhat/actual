/** A command-bar entry as handed to Mantine Spotlight. */
export type CommandAction = {
  id: string;
  group: string;
  label: string;
  onClick: () => void;
};

/** 3 = prefix match, 2 = substring, 1 = subsequence (or empty query), 0 = none. */
export function scoreCommand(label: string, query: string): number {
  const needle = query.trim().toLowerCase();
  const l = label.toLowerCase();
  if (!needle) return 1;
  if (l.startsWith(needle)) return 3;
  if (l.includes(needle)) return 2;
  let i = 0;
  for (const ch of l) if (ch === needle[i]) i++;
  return i === needle.length ? 1 : 0;
}

/**
 * Fuzzy-filters command actions (best matches first) and groups them by
 * section, in the order each section's best match appears.
 */
export function filterCommands(
  query: string,
  actions: CommandAction[],
): { group: string; actions: CommandAction[] }[] {
  const ranked = actions
    .map(a => ({ a, s: scoreCommand(a.label, query) }))
    .filter(x => x.s > 0)
    .sort((x, y) => y.s - x.s)
    .map(x => x.a);
  const groups = new Map<string, CommandAction[]>();
  for (const a of ranked) {
    groups.set(a.group, [...(groups.get(a.group) ?? []), a]);
  }
  return [...groups].map(([group, list]) => ({ group, actions: list }));
}
