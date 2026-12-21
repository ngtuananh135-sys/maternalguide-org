import { button, byId, input, node } from './elements';

type Move = { time: string; place: string };
type Entry = { time: string } & (
  | { kind: 'recovery'; note: string; question: string }
  | { kind: 'breast' | 'formula'; bottle: string; moves: Move[]; handoff: string; recipient: string }
);

export function initLog(es: boolean) {
  const milk = !!document.getElementById('milk-type');
  const radios = [...document.querySelectorAll<HTMLInputElement>('#milk-type input')];
  const time = input('entry-time');
  const add = byId('entry-add');
  const addLabel = add.textContent!;
  const list = byId('entry-list');
  const error = byId('entry-error');
  const records: Entry[] = [];
  let editing: Entry | undefined;

  const started = (formula: boolean) => formula
    ? (es ? 'Fecha y hora de preparación' : 'Prepared at')
    : (es ? 'Fecha y hora de extracción' : 'Expressed at');
  const syncType = () => {
    byId('when-label').textContent = radios.some(r => r.checked)
      ? started(radios[1].checked) : (es ? 'Fecha y hora' : 'Date and time');
  };
  radios.forEach(radio => { radio.onchange = syncType; });

  // All times are wall-clock values in the user's chosen location. Never apply
  // timezone/DST conversions to an entered time or infer storage deadlines.
  const calendar = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
  function stamp(raw: string) {
    const [date, clock] = raw.split('T');
    return calendar.format(new Date(date + 'T00:00:00Z')) + ' · ' + clock;
  }

  function addMove(move?: Move) {
    const row = node('div', '', 'pl-item');
    const when = node('label', es ? 'Fecha y hora del cambio' : 'Moved at');
    const at = node('input');
    at.type = 'datetime-local';
    at.autocomplete = 'off';
    at.required = true;
    at.value = move?.time ?? '';
    when.append(at);
    const where = node('label', es ? 'Nuevo lugar' : 'New location');
    const place = node('input');
    place.required = true;
    place.autocomplete = 'off';
    place.spellcheck = false;
    place.maxLength = 70;
    place.value = move?.place ?? '';
    where.append(place);
    row.append(when, where, button(es ? 'Quitar cambio' : 'Remove move', () => {
      row.remove();
      error.textContent = '';
      byId('move-add').focus();
    }));
    byId('moves').append(row);
    if (!move) at.focus();
  }

  function reset(entry?: Entry) {
    editing = entry;
    time.value = entry?.time ?? '';
    error.textContent = '';
    add.textContent = entry ? (es ? 'Guardar cambios' : 'Save changes') : addLabel;
    byId('entry-reset').textContent = entry ? (es ? 'Cancelar' : 'Cancel') : (es ? 'Restablecer campos' : 'Reset fields');
    if (milk) {
      const bottle = entry?.kind !== 'recovery' ? entry : undefined;
      radios.forEach(r => { r.checked = r.value === bottle?.kind; });
      syncType();
      input('bottle').value = bottle?.bottle ?? '';
      input('handoff').value = bottle?.handoff ?? '';
      input('recipient').value = bottle?.recipient ?? '';
      byId('moves').replaceChildren();
      bottle?.moves.forEach(addMove);
    } else {
      input('entry-note').value = entry?.kind === 'recovery' ? entry.note : '';
      input('entry-ask').value = entry?.kind === 'recovery' ? entry.question : '';
    }
  }

  function invalid(el: HTMLInputElement | HTMLTextAreaElement, msg: string) {
    error.textContent = msg;
    el.focus();
  }

  function read(): Entry | undefined {
    error.textContent = '';
    if (milk && !radios.some(r => r.checked)) {
      invalid(radios[0], es ? 'Seleccione el contenido del biberón.' : 'Choose the bottle contents.');
      return;
    }
    for (const field of byId('entry-fields').querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input, textarea')) {
      const fullYear = field.type !== 'datetime-local' || !field.value || /^\d{4}-/.test(field.value);
      if (!fullYear || !field.validity.valid || (field.required && !field.value.trim())) {
        invalid(field, es ? 'Complete el campo indicado con un valor válido.' : 'Complete the highlighted field with a valid value.');
        return;
      }
    }
    if (!milk) return {
      kind: 'recovery', time: time.value,
      note: input('entry-note').value.trim(), question: input('entry-ask').value.trim(),
    };

    const moves: Move[] = [];
    let previous = time.value;
    for (const row of byId('moves').children) {
      const [at, place] = row.querySelectorAll('input');
      if (at.value < previous) {
        invalid(at, es ? 'El cambio no puede ser anterior al registro previo.' : 'A move cannot be earlier than the previous time.');
        return;
      }
      previous = at.value;
      moves.push({ time: previous, place: place.value.trim() });
    }
    const handoff = input('handoff');
    if (handoff.value && handoff.value < previous) {
      invalid(handoff, es ? 'La entrega no puede ser anterior al último registro.' : 'Handoff cannot be earlier than the last recorded time.');
      return;
    }
    return {
      kind: radios[1].checked ? 'formula' : 'breast', time: time.value,
      bottle: input('bottle').value.trim(), moves, handoff: handoff.value, recipient: input('recipient').value.trim(),
    };
  }

  function render() {
    list.replaceChildren();
    const count = records.length;
    byId('entry-count').textContent = count
      ? (milk ? (es ? 'Biberones · ' : 'Bottles · ') : (es ? 'Entradas · ' : 'Entries · ')) + count
      : (milk ? (es ? 'Añada su primer biberón.' : 'Add your first bottle.') :
        (es ? 'Añada una entrada para iniciar el registro.' : 'Add an entry to start your log.'));
    byId<HTMLButtonElement>('print-log').disabled = !count;
    if (milk) byId<HTMLButtonElement>('print-labels').disabled = !count;

    records.sort((a, b) => a.time.localeCompare(b.time));
    for (const entry of records) {
      const row = node('div', '', 'pl-item');
      if (entry.kind === 'recovery') {
        row.append(node('h3', stamp(entry.time)), node('p', entry.note));
        if (entry.question) row.append(node('p', (es ? 'Pregunta · ' : 'Question · ') + entry.question));
      } else {
        const formula = entry.kind === 'formula';
        const type = formula ? (es ? 'Fórmula infantil' : 'Infant formula') : (es ? 'Leche materna' : 'Breast milk');
        row.append(node('h3', type + ' · ' + entry.bottle), node('p', started(formula) + ' · ' + stamp(entry.time)));
        for (const move of entry.moves) row.append(node('p', '→ ' + move.place + ' · ' + stamp(move.time)));
        const handoff = entry.handoff ? stamp(entry.handoff) : '________________';
        row.append(node('p', (es ? 'Entrega · ' : 'Handoff · ') + handoff));
        if (entry.recipient) row.append(node('p', (es ? 'Para · ' : 'For · ') + entry.recipient));
      }
      const actions = node('div', '', 'pl-actions no-print');
      actions.append(
        button(es ? 'Editar' : 'Edit', () => {
          if (editing === entry) return;
          if (Array.from(byId('entry-fields').querySelectorAll<HTMLInputElement>('input:not([type=radio]), textarea'))
            .some(field => field.value) &&
            !confirm(es ? '¿Reemplazar los datos sin guardar?' : 'Replace unsaved fields?')) return;
          reset(entry);
          (milk ? input('bottle') : time).focus();
        }),
        button(es ? 'Quitar' : 'Remove', () => {
          if (!confirm(es ? '¿Quitar este registro?' : 'Remove this entry?')) return;
          if (editing === entry) reset();
          records.splice(records.indexOf(entry), 1);
          render();
          add.focus();
        }),
      );
      row.append(actions);
      list.append(row);
    }
  }

  add.onclick = () => {
    const entry = read();
    if (!entry) return;
    if (editing) records[records.indexOf(editing)] = entry;
    else records.push(entry);
    reset();
    render();
    list.scrollIntoView({ block: 'nearest' });
  };
  byId('entry-reset').onclick = () => reset();

  const sheet = byId('planner');
  function print(mode: string) {
    sheet.dataset.print = mode;
    window.print();
  }
  window.addEventListener('afterprint', () => { delete sheet.dataset.print; });
  byId('print-log').onclick = () => print('log');
  if (milk) {
    byId('move-add').onclick = () => addMove();
    byId('print-labels').onclick = () => print('labels');
  } else {
    byId('print-card').onclick = () => print('card');
    const card = byId('card-copy');
    const updateCard = () => {
      card.replaceChildren();
      for (const i of [0, 1]) {
        const contact = input('contact-' + i);
        card.append(node('h3', contact.labels![0].textContent!),
          node('p', contact.value.trim() || '________________'),
          node('p', input('phone-' + i).value.trim() || '________________'));
      }
    };
    byId('contacts').oninput = updateCard;
  }

  function clear() {
    records.length = 0;
    delete sheet.dataset.print;
    if (!milk) {
      byId('contacts').querySelectorAll('input').forEach(field => { field.value = ''; });
      byId('contacts').dispatchEvent(new Event('input'));
    }
    reset();
    render();
  }
  clear();
  return clear;
}
