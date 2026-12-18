import checklist from '../../../../content/es/tools/preconception-checklist.json';
import worksheet from '../../../../content/es/tools/insurance-readiness.json';

export const stage = '/es/stage-1-before-pregnancy/';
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
      ? 'Guarde las respuestas de Recursos Humanos o de su aseguradora.'
      : 'Organice sus preparativos por mes e imprima la lista para su consulta.',
  };
});

export type PlanningTool = (typeof tools)[number];
