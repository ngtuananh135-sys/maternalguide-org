// The page has no form action or network requests. Only stable item IDs are persisted.
type Answer = { checked: boolean; note?: string };
type Snapshot = Record<string, Answer>;

export function startPlanner(root: HTMLElement) {
  const slug = root.dataset.planner!;
  const key = `maternalguide:es:${slug}:v1`;
  const groups = Array.from(root.querySelectorAll<HTMLElement>('[data-group]'), (section) => ({
    title: section.querySelector('h2')!.textContent!,
    counters: root.querySelectorAll<HTMLElement>(`[data-count-for="${section.dataset.group}"]`),
    rows: Array.from(section.querySelectorAll<HTMLElement>('[data-item]'), (row) => ({
      id: row.dataset.item!,
      text: row.querySelector('[data-text]')!.textContent!,
      check: row.querySelector('input')!,
      note: row.querySelector('textarea'),
      paper: row.querySelector<HTMLElement>('.paper-answer'),
    })),
  }));
  const rows = groups.flatMap((g) => g.rows);
  const meter = root.querySelector('progress')!;
  const percent = root.querySelector<HTMLElement>('[data-percent]')!;
  const total = root.querySelector<HTMLElement>('[data-total]')!;
  const storage = root.querySelector<HTMLElement>('[data-storage]')!;
  const clear = root.querySelector<HTMLButtonElement>('[data-clear]')!;
  const confirm = root.querySelector<HTMLElement>('[data-confirm]')!;
  const cancel = root.querySelector<HTMLButtonElement>('[data-cancel]')!;
  const download = root.querySelector<HTMLButtonElement>('[data-download]');
  const local = 'Solo se guarda en este navegador. No recibimos sus respuestas.';
  const temporary = 'No se puede guardar en este navegador. Los cambios solo duran mientras permanezca en esta página. Imprima antes de salir.';

  function render() {
    let done = 0;
    for (const group of groups) {
      const n = group.rows.filter(({check}) => check.checked).length;
      done += n;
      group.counters.forEach((node) => {
        node.textContent = `${n}/${group.rows.length}`;
        node.classList.toggle('is-done', n === group.rows.length);
      });
    }
    for (const {note, paper} of rows) {
      if (paper && note) paper.textContent = note.value;
    }
    meter.value = done;
    percent.textContent = `${Math.round(100 * done / rows.length)}%`;
    total.textContent = `${done} de ${rows.length} ${download ? 'preguntas respondidas' : 'tareas completadas'}`;
    clear.disabled = !done && !rows.some(({note}) => note?.value);
  }

  function restore(state: Snapshot) {
    for (const {id, check, note} of rows) {
      const entry = state?.[id];
      check.checked = entry?.checked === true;
      if (note) note.value = typeof entry?.note === 'string' ? entry.note.slice(0, note.maxLength) : '';
    }
    render();
  }

  function save() {
    const data: Snapshot = {};
    for (const {id, check, note} of rows) {
      if (check.checked || note?.value) data[id] = { checked: check.checked, note: note?.value };
    }
    try {
      if (Object.keys(data).length) localStorage.setItem(key, JSON.stringify(data));
      else localStorage.removeItem(key);
      if (storage.textContent !== local) storage.textContent = local;
    } catch {
      storage.textContent = temporary + ' Es posible que se conserven respuestas anteriores.';
    }
    render();
  }

  try {
    restore(JSON.parse(localStorage.getItem(key) ?? '{}'));
    storage.textContent = local;
  } catch {
    restore({});
    storage.textContent = temporary;
  }
  root.querySelector<HTMLElement>('.plan-actions')!.hidden = false;
  root.addEventListener('input', save);
  window.addEventListener('beforeprint', render);
  root.querySelector('[data-print]')!.addEventListener('click', () => window.print());

  clear.addEventListener('click', () => {
    clear.hidden = true;
    confirm.hidden = false;
    cancel.focus();
  });
  cancel.addEventListener('click', () => {
    confirm.hidden = true;
    clear.hidden = false;
    clear.focus();
  });
  root.querySelector('[data-erase]')!.addEventListener('click', () => {
    confirm.hidden = true;
    clear.hidden = false;
    restore({});
    save();
    root.querySelector<HTMLButtonElement>('[data-print]')!.focus();
  });

  download?.addEventListener('click', () => {
    const lines = [root.querySelector('h1')!.textContent!, 'MaternalGuide.org', total.textContent!];
    for (const group of groups) {
      lines.push('', group.title);
      for (const {check, text, note} of group.rows) {
        lines.push(`[${check.checked ? 'x' : ' '}] ${text}`, note?.value.trim() || 'Respuesta pendiente', '');
      }
    }
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${slug}-resumen.txt`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}
