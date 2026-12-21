import { button, byId, node } from './elements';

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
type Entry = { when: string; period: string; values: Record<string, string>; uid?: string };

// Work with calendar dates, independent of time zone and daylight saving.
// A typed time is always a local wall-clock time, including on the printout.
function dayOffset(date: string, offset: number) {
  const day = new Date(date + 'T00:00:00Z');
  day.setUTCDate(day.getUTCDate() + offset);
  return day.toISOString().split('T')[0];
}

function monday(date: string) {
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay();
  return dayOffset(date, -((weekday + 6) % 7));
}

// Only the confirmed local date/time is copied from the form. Never serialize
// the record, page URL, medical terms, location or contact into a calendar.
function downloadCalendar(when: string, uid: string, es: boolean) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(when)) return;
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const title = es ? 'Cita' : 'Appointment';
  const file = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Personal Calendar//Reminder//EN',
    'BEGIN:VEVENT', 'UID:' + uid, 'DTSTAMP:' + stamp,
    'DTSTART:' + when.replace(/[-:]/g, '') + '00',
    'SUMMARY:' + title, 'CLASS:PRIVATE',
    'BEGIN:VALARM', 'TRIGGER:PT0S', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
  const link = node('a');
  const url = URL.createObjectURL(new Blob([file], { type: 'text/calendar;charset=utf-8' }));
  link.href = url;
  link.download = es ? 'cita.ics' : 'appointment.ics';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function initDiary(es: boolean) {
  const editor = byId('diary-fields');
  const activity = editor.dataset.kind === 'activity-log';
  const visit = editor.dataset.kind === 'postpartum-follow-up-planner';
  const fields = [...editor.querySelectorAll<Field>('input,textarea,select')];
  const time = byId<HTMLInputElement>('diary-time');
  const period = document.querySelector<HTMLSelectElement>('#diary-period');
  const count = byId('diary-count');
  const list = byId('diary-list');
  const error = byId('diary-error');
  const print = byId<HTMLButtonElement>('diary-print');
  const save = byId('diary-add');
  const reset = byId('diary-reset');
  const addLabel = save.textContent!;
  const resetLabel = reset.textContent!;
  const entries: Entry[] = [];
  let editing: Entry | undefined;
  let dirty = false;
  const calendar = new Intl.DateTimeFormat(es ? 'es-US' : 'en-US', {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
  });
  const dateText = (date: string) => calendar.format(new Date(date + 'T00:00:00Z'));
  const periodText = (date: string) => activity
    ? dateText(date) + ' – ' + dateText(dayOffset(date, 6)) : dateText(date);
  const optionText = (id: string, value: string) =>
    [...byId<HTMLSelectElement>(id).options].find(o => o.value === value)!.text;

  function load(entry?: Entry) {
    editing = entry;
    dirty = false;
    for (const field of fields) {
      field.value = entry?.values[field.id] ?? (field instanceof HTMLSelectElement ? field.options[0].value : '');
      field.removeAttribute('aria-invalid');
    }
    error.textContent = '';
    save.textContent = entry ? (es ? 'Guardar cambios' : 'Save changes') : addLabel;
    reset.textContent = entry ? (es ? 'Cancelar' : 'Cancel') : resetLabel;
  }

  function showEntry(entry: Entry) {
    const v = entry.values;
    const stamp = dateText(entry.when.slice(0, 10)) + ' · ' + entry.when.slice(11);
    const row = node('div', '', 'pl-item');
    const line = (name: string, value: string) => {
      if (value) row.append(node('p', name + ' · ' + value));
    };
    const actions = node('div', '', 'pl-actions no-print');
    if (activity) {
      row.append(node('h3', v['activity-name'] + ' · ' + v['activity-minutes'] + ' min'));
      row.append(node('p', optionText('activity-stage', v['activity-stage'])));
      line(es ? 'Límites' : 'Limits', v['activity-limits']);
    } else if (visit) {
      row.append(node('h3', stamp), node('p', v['visit-name']));
      line(es ? 'Contacto' : 'Contact', v['visit-contact']);
      line(es ? 'Estado' : 'Status', optionText('visit-state', v['visit-state']));
      if (v['visit-state'] === 'confirmed') {
        actions.append(button(es ? 'Descargar cita (.ics)' : 'Download reminder (.ics)', () => {
          entry.uid ??= crypto.randomUUID();
          downloadCalendar(entry.when, entry.uid, es);
        }));
      }
      const done = v['visit-state'] === 'done';
      actions.append(button(done ? (es ? 'Reabrir' : 'Reopen') : (es ? 'Marcar completada' : 'Mark complete'), () => {
        v['visit-state'] = done ? 'pending' : 'done';
        if (entry === editing) byId<HTMLSelectElement>('visit-state').value = v['visit-state'];
        render();
        focusEntry(entry);
      }));
    } else {
      row.append(node('h3', stamp));
      line(es ? 'Deposiciones' : 'Bowel movement', v['diaper-stool']);
      line(es ? 'Piel' : 'Skin', v['diaper-skin']);
      line(es ? 'Cambios' : 'Changes', v['diaper-change']);
    }
    if (activity || visit) line(es ? 'Notas' : 'Notes', v['diary-notes']);
    actions.append(
      button(es ? 'Editar' : 'Edit', () => {
        if (editing !== entry) {
          if (dirty && !confirm(es ? '¿Reemplazar los datos sin guardar?' : 'Replace unsaved fields?')) return;
          load(entry);
        }
        fields[0].focus();
      }),
      button(es ? 'Quitar' : 'Remove', () => {
        if (!confirm(es ? '¿Quitar este registro?' : 'Remove this entry?')) return;
        if (editing === entry) load();
        entries.splice(entries.indexOf(entry), 1);
        render();
        save.focus();
      }),
    );
    row.append(actions);
    list.append(row);
  }

  function visibleEntries() {
    return entries.filter(e => !period || e.period === period.value);
  }

  function focusEntry(entry: Entry) {
    const card = list.querySelectorAll<HTMLElement>('.pl-item')[visibleEntries().indexOf(entry)];
    if (card) {
      card.tabIndex = -1;
      card.focus();
    }
  }

  function render(target?: string) {
    list.replaceChildren();
    entries.sort((a, b) => a.when.localeCompare(b.when));
    if (period) {
      const previous = target ?? period.value;
      const keys = [...new Set(entries.map(e => e.period))].reverse();
      period.replaceChildren(...keys.map(key => new Option(periodText(key), key)));
      if (keys.includes(previous)) period.value = previous;
      period.disabled = !keys.length;
      byId('diary-period-title').textContent = period.value ? periodText(period.value) : '';
    }
    const visible = visibleEntries();
    print.disabled = !visible.length;
    if (!visible.length) {
      count.textContent = es ? 'Su resumen aparecerá aquí al añadir un registro.' : 'Add an entry to see your summary here.';
      return;
    }
    if (activity) {
      const sum = (rows: Entry[]) => rows.reduce((n, e) => n + Number(e.values['activity-minutes']), 0);
      count.textContent = (es ? 'Total registrado' : 'Logged total') + ' · ' + sum(visible) + ' min';
      for (let i = 0; i < 7; i++) {
        const date = dayOffset(visible[0].period, i);
        const day = visible.filter(e => e.when === date);
        const label = dateText(date) + ' · ' + (day.length ? sum(day) + ' min' : (es ? 'Sin registros' : 'No entries'));
        list.append(node('p', label, 'diary-day'));
        day.forEach(showEntry);
      }
    } else {
      const completed = visible.filter(e => e.values['visit-state'] === 'done').length;
      count.textContent = visit
        ? (es ? 'Citas completadas' : 'Completed') + ' · ' + completed + '/' + visible.length
        : (es ? 'Cambios registrados' : 'Changes logged') + ' · ' + visible.length;
      visible.forEach(showEntry);
    }
  }

  function invalid(field: Field, message: string) {
    error.textContent = message;
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }

  editor.oninput = event => {
    dirty = true;
    error.textContent = '';
    (event.target as Field).removeAttribute('aria-invalid');
  };
  save.onclick = () => {
    for (const field of fields) {
      if (!field.validity.valid || (field.required && !field.value.trim())) {
        invalid(field, field.id === 'activity-minutes'
          ? (es ? 'Indique minutos enteros dentro de un solo día.' : 'Enter whole minutes within a single day.')
          : (es ? 'Complete el campo indicado.' : 'Complete the highlighted field.'));
        return;
      }
    }
    const when = time.value;
    const pattern = activity ? /^\d{4}-\d\d-\d\d$/ : /^\d{4}-\d\d-\d\dT\d\d:\d\d$/;
    if (!pattern.test(when) || when.startsWith('0000')) {
      invalid(time, es ? 'Use un año de cuatro cifras.' : 'Use a four-digit year.');
      return;
    }
    const values = Object.fromEntries(fields.map(f => [f.id, f.value.trim()]));
    if (activity) {
      const sum = entries.filter(e => e !== editing && e.when === when)
        .reduce((n, e) => n + Number(e.values['activity-minutes']), Number(values['activity-minutes']));
      if (sum > 24 * 60) {
        invalid(byId<HTMLInputElement>('activity-minutes'), es ? 'El total supera un día completo.' : 'The total exceeds one full day.');
        return;
      }
      values['activity-minutes'] = String(Number(values['activity-minutes']));
    }
    const entry = { when, values, period: activity ? monday(when) : when.slice(0, 10) };
    if (editing) entries[entries.indexOf(editing)] = entry;
    else entries.push(entry);
    load();
    render(entry.period);
    focusEntry(entry);
  };
  reset.onclick = () => { load(); fields[0].focus(); };
  if (period) period.onchange = () => render();
  print.onclick = () => window.print();
  function clear() {
    entries.length = 0;
    load();
    render();
  }
  clear();
  return clear;
}
