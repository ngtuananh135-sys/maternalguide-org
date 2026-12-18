import checklist from '../../../../content/tools/preconception-checklist.json';
import worksheet from '../../../../content/tools/insurance-readiness.json';

export const stage = '/stage-1-before-pregnancy/';
export const tools = [checklist, worksheet].map((tool) => {
  const sources = new Map(tool.sources.map((s) => [s.id, s]));
  const ids = new Set<string>();
  const insurance = tool.slug === 'insurance-readiness';
  const groups = tool.groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      const source = sources.get(item.source);
      const hint = 'hint' in item ? item.hint : undefined;
      if (!source || ids.has(item.id) || (insurance && !hint)) {
        throw new Error(`Invalid item or source in ${tool.slug}: ${item.id}`);
      }
      ids.add(item.id);
      return { ...item, hint, source };
    }),
  }));
  if (!ids.size || sources.size !== tool.sources.length ||
      new Set(groups.map((g) => g.id)).size !== groups.length) {
    throw new Error(`Missing items or duplicate IDs in ${tool.slug}`);
  }
  return {
    ...tool, insurance, groups, count: ids.size,
    path: `${stage}tools/${tool.slug}/`,
    teaser: insurance
      ? 'Take questions to HR or your insurer and save your answers in one place.'
      : 'Track preparations by month and print a copy for your next visit.',
  };
});

export type PlanningTool = (typeof tools)[number];
