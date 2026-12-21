import { button, byId, node } from './elements';

export function initQuestions(es: boolean) {
  const boxes = [...document.querySelectorAll<HTMLInputElement>('#visit-topics input')];
  const language = byId<HTMLSelectElement>('visit-language');
  const list = byId('visit-list');
  const print = byId<HTMLButtonElement>('visit-print');
  const jump = byId('visit-jump');
  const jumpLabel = jump.textContent!;
  jump.onclick = () => language.focus();

  // Open the originating guide when available, without adding health topics to URLs.
  if (document.referrer) {
    const source = new URL(document.referrer);
    const topics = [...document.querySelectorAll<HTMLDetailsElement>('#visit-topics details')];
    const match = topics.find(t => source.pathname.endsWith('/' + t.dataset.guide + '/'));
    if (source.origin === location.origin && match) topics.forEach(t => { t.open = t === match; });
  }
  const selected: { box: HTMLInputElement; note: string }[] = [];

  function remove(box: HTMLInputElement) {
    const index = selected.findIndex(q => q.box === box);
    if (index < 0) return;
    if (selected[index].note && !confirm(es ? '¿Quitar esta pregunta y su respuesta?' : 'Remove this question and its answer?')) {
      box.checked = true;
      return;
    }
    box.checked = false;
    selected.splice(index, 1);
  }

  function render(focus?: number) {
    const count = selected.length;
    const mode = language.value;
    const languages = mode === 'both' ? ['en', 'es'] : [mode];
    print.disabled = !count;
    jump.textContent = jumpLabel + ' · ' + count + '/3';
    byId('visit-count').textContent = count + (es ? ' de 3 seleccionadas' : ' of 3 selected') +
      (count === 3 ? (es ? '. Quite una para elegir otra.' : '. Remove one to choose another.') : '');
    boxes.forEach(box => { box.disabled = count === 3 && !box.checked; });
    list.replaceChildren();
    for (const lang of languages) {
      const title = node('h2', lang === 'es' ? 'Mis preguntas para la consulta prenatal' : 'My Prenatal Visit Questions', 'pl-paper');
      title.lang = lang;
      list.append(title);
    }
    selected.forEach((item, i) => {
      const card = node('div', '', 'pl-item');
      const { box } = item;
      const number = node('h3', String(i + 1), 'pl-number');
      number.tabIndex = -1;
      card.append(number);
      for (const lang of languages) {
        const q = node('p', box.dataset[lang]);
        const source = node('p', lang === 'es' ? 'Guía · ' + box.dataset.sourceEs : 'Guide · ' + box.dataset.sourceEn, 'pl-source');
        q.lang = source.lang = lang;
        card.append(q, source);
      }
      const label = node('label', es ? 'Respuesta o notas' : 'Answer or notes', 'no-print');
      const area = node('textarea');
      area.rows = 2;
      area.maxLength = 600;
      area.autocomplete = 'off';
      area.spellcheck = false;
      area.value = item.note;
      label.append(area);
      const line = node('p', mode === 'both' ? 'Answer / Respuesta' : mode === 'es' ? 'Respuesta' : 'Answer', 'pl-paper');
      line.lang = languages[0];
      const answer = node('p', item.note, 'pl-paper pl-answer');
      area.oninput = () => { answer.textContent = item.note = area.value; };
      const move = (to: number) => {
        selected.splice(to, 0, ...selected.splice(i, 1));
        render(to);
      };
      const actions = node('div', '', 'pl-actions no-print');
      const up = button(es ? '↑ Subir' : '↑ Move up', () => move(i - 1));
      const down = button(es ? '↓ Bajar' : '↓ Move down', () => move(i + 1));
      up.disabled = i === 0;
      down.disabled = i === count - 1;
      actions.append(up, down, button(es ? 'Quitar' : 'Remove', () => {
        remove(box);
        render(Math.min(i, selected.length - 1));
      }));
      card.append(label, line, answer, actions);
      list.append(card);
    });
    if (focus !== undefined) (list.querySelectorAll('h3')[focus] ?? language).focus();
  }

  boxes.forEach(box => {
    box.onchange = () => {
      if (!box.checked) remove(box);
      else if (selected.length < 3) selected.push({ box, note: '' });
      else box.checked = false;
      render();
    };
  });
  language.onchange = () => render();
  print.onclick = () => window.print();
  function clear() {
    selected.length = 0;
    boxes.forEach(box => { box.checked = false; });
    language.value = es ? 'es' : 'en';
    render();
  }
  clear();
  return clear;
}
