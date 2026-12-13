// Tasmota Timers card: what the timers inside the relays will do, per day and per week.

const DAY = 1440;

const TYPES = {
  water: { color: "#4fb3ff", icon: "mdi:water" },
  light: { color: "#ffc857", icon: "mdi:lightbulb" },
  pump: { color: "#6fd39a", icon: "mdi:pump" },
  other: { color: "#b39ddb", icon: "mdi:power" },
};

const TEXTS = {
  en: {
    days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    letters: ["M", "T", "W", "T", "F", "S", "S"],
    day: "Day",
    week: "Week",
    refresh: "Read again from the relays",
    loading: "Reading from the relays…",
    today: (name) => `Today, ${name}`,
    program: (name) => `Schedule for ${name}`,
    allDays: "all",
    everyDay: "every day",
    shortDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    more: "More",
    showIdle: (n) => (n === 1 ? "Show 1 idle relay" : `Show ${n} idle relays`),
    hideIdle: "Hide idle relays",
    allIdle: "No relay has anything scheduled.",
    weekHint: "The whole week. The highlighted row includes today.",
    nothing: "Nothing scheduled",
    suspended: "Timers suspended",
    legend: "Full dot: on. Empty dot: off. Line: now.",
    for: "for",
    on: "on",
    off: "off",
    toggle: "toggle",
    rule: "rule",
    until: "until",
    once: "once",
    sunrise: "sunrise",
    sunset: "sunset",
    noDays: (n) => (n === 1 ? "1 timer has no days: it will not run" : `${n} timers have no days: they will not run`),
    edit: {
      back: "All relays",
      active: "Timers on",
      paused: "Timers suspended",
      shared: "Applies to every output of this device.",
      band: "Band",
      single: "Single action",
      time: "Time",
      offset: "Offset, minutes",
      duration: "Duration",
      turnOn: "Turn on",
      turnOff: "Turn off",
      remove: "Delete",
      addBand: "+ Band",
      addSingle: "+ Single action",
      add: "+ Add",
      start: "Start",
      sunModes: "Sunrise or sunset…",
      copyTo: "Copy to other relays",
      save: "Save",
      saving: "Saving…",
      undo: "Cancel",
      read: "Read from the relay",
      dirty: "Changes not saved yet",
      saved: "Saved and read back from the relay",
      noDay: "No day selected: it will not run",
      empty: "No timers on this relay",
      readOnly: "Read only. To change the timers, allow it for this relay in the card editor (administrators only).",
      discard: "Discard the changes that are not saved?",
      errors: {
        changed: "The timers were changed elsewhere. Discard your changes and read them again.",
        no_space: "No free timers left on this device (16 in all).",
        offset_range: "With sunrise and sunset, start and end must be within 11:59 of the event.",
        invalid: "A value is not valid.",
        not_saved: "Saving did not complete: check the relay.",
        no_reply: "The device does not answer. Nothing was saved.",
        unauthorized: "Only administrators can change the timers.",
        failed: "Saving failed.",
      },
    },
    copy: {
      open: "⧉ Copy to…",
      saveFirst: "Save or discard your changes to copy them.",
      title: "Copy the schedule",
      from: (name) => `From ${name}`,
      to: "Copy to",
      how: "How",
      same: "Same times",
      sequence: "In sequence",
      sequenceHint: "Each relay starts when the previous one ends, in the order you tick them.",
      singles: "Single actions keep the same times.",
      together: (n) => `${n} relays would turn on together: check that the water pressure is enough.`,
      overlap: "Some bands overlap.",
      days: "The selected days are copied too: these relays will really run.",
      none: "no timers",
      replaced: (n) => (n === 1 ? "has 1 timer: it will be replaced" : `has ${n} timers: they will be replaced`),
      notAllowed: "changing is not allowed",
      run: (n) => (n === 1 ? "Copy to 1 relay" : `Copy to ${n} relays`),
      running: "Copying…",
      cancel: "Cancel",
      done: "Copy finished",
      saved: "saved and read back",
      retry: "Retry the failed ones",
      close: "Done",
    },
    programs: {
      loadOne: "Load a program",
      saveAs: "Save as a program",
      titleCard: "All the relays of this card",
      name: "Name of the new program",
      saveRelay: "Save these timers",
      saveCard: "Save the current state of all relays",
      none: "No program saved yet",
      load: "Load",
      remove: "Delete",
      count: (n) => (n === 1 ? "1 relay" : `${n} relays`),
      empty: "no timers",
      overwrite: (name) => `Replace the program "${name}"?`,
      confirmRemove: (name) => `Delete the program "${name}"?`,
      saved: "Program saved",
      missing: (n) => `${n} relays did not answer and were left out.`,
      loaded: (name) => `"${name}" loaded: check and save`,
      apply: (n) => (n === 1 ? "Apply to 1 relay" : `Apply to ${n} relays`),
      applyTitle: (name) => `Apply "${name}"`,
      cleared: "all timers will be removed",
      notIncluded: "not in this program: left as it is",
      failed: "The programs could not be read or saved.",
      back: "Back",
      applying: "Applying…",
      applied: "Program applied",
    },
    sunFar: "Sunrise and sunset are computed far from home: check Latitude and Longitude of the device.",
    empty: "Choose the relays in the card editor.",
    notLoaded: "Add the Tasmota Timers integration first.",
    failed: "Could not read the timers.",
    errors: {
      no_reply: "The device does not answer",
      unknown_device: "Device not found",
      mqtt: "MQTT is not available",
    },
    editor: {
      title: "Title",
      view: "First view",
      show_view_switch: "Show the Day / Week switch",
      show_legend: "Show the legend",
      hide_idle: "Start with idle relays hidden (suspended or without days)",
      relays: "Relays in this card",
      name: "Name",
      editable: "Allow changing the timers",
      type: "Type",
      icon: "Icon (optional)",
      color: "Colour (optional)",
      up: "Move up",
      types: { water: "Water", light: "Light", pump: "Pump", other: "Other" },
    },
  },
  it: {
    days: ["lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica"],
    letters: ["L", "M", "M", "G", "V", "S", "D"],
    day: "Giorno",
    week: "Settimana",
    refresh: "Rileggi dai relè",
    loading: "Lettura dai relè…",
    today: (name) => `Oggi, ${name}`,
    program: (name) => `Programma di ${name}`,
    allDays: "tutti",
    everyDay: "tutti i giorni",
    shortDays: ["lun", "mar", "mer", "gio", "ven", "sab", "dom"],
    more: "Altro",
    showIdle: (n) => (n === 1 ? "Mostra 1 relè fermo" : `Mostra ${n} relè fermi`),
    hideIdle: "Nascondi i relè fermi",
    allIdle: "Nessun relè ha qualcosa in programma.",
    weekHint: "Tutta la settimana. La riga chiara comprende oggi.",
    nothing: "Niente in programma",
    suspended: "Timer sospesi",
    legend: "Puntino pieno: accende. Puntino vuoto: spegne. Linea: adesso.",
    for: "per",
    on: "accende",
    off: "spegne",
    toggle: "inverte",
    rule: "regola",
    until: "fino alle",
    once: "una volta",
    sunrise: "alba",
    sunset: "tramonto",
    noDays: (n) => (n === 1 ? "1 timer senza giorni: non parte" : `${n} timer senza giorni: non partono`),
    edit: {
      back: "Tutti i relè",
      active: "Timer attivi",
      paused: "Timer sospesi",
      shared: "Vale per tutte le uscite di questo dispositivo.",
      band: "Fascia",
      single: "Azione singola",
      time: "Ora",
      offset: "Scarto, minuti",
      duration: "Durata",
      turnOn: "Accendi",
      turnOff: "Spegni",
      remove: "Elimina",
      addBand: "+ Fascia",
      addSingle: "+ Azione singola",
      add: "+ Aggiungi",
      start: "Inizio",
      sunModes: "Alba o tramonto…",
      copyTo: "Copia su altri relè",
      save: "Salva",
      saving: "Salvataggio…",
      undo: "Annulla",
      read: "Letto dal relè",
      dirty: "Modifiche non ancora salvate",
      saved: "Salvato e riletto dal relè",
      noDay: "Nessun giorno scelto: non parte",
      empty: "Nessun timer su questo relè",
      readOnly: "Sola lettura. Per cambiare i timer, consentilo per questo relè nell'editor della card (solo amministratori).",
      discard: "Scartare le modifiche non salvate?",
      errors: {
        changed: "I timer sono stati cambiati altrove. Annulla le modifiche e rileggili.",
        no_space: "Il dispositivo non ha più timer liberi (16 in tutto).",
        offset_range: "Con alba e tramonto, inizio e fine devono stare entro 11:59 dall'evento.",
        invalid: "Un valore non è valido.",
        not_saved: "Salvataggio non completato: controlla il relè.",
        no_reply: "Il dispositivo non risponde. Non è stato salvato nulla.",
        unauthorized: "Solo gli amministratori possono cambiare i timer.",
        failed: "Salvataggio non riuscito.",
      },
    },
    copy: {
      open: "⧉ Copia su…",
      saveFirst: "Per copiare, salva o annulla le modifiche.",
      title: "Copia la programmazione",
      from: (name) => `Da ${name}`,
      to: "Copia su",
      how: "Come",
      same: "Stessi orari",
      sequence: "In sequenza",
      sequenceHint: "Ogni relè parte quando finisce il precedente, nell'ordine in cui lo spunti.",
      singles: "Le azioni singole mantengono gli stessi orari.",
      together: (n) => `${n} relè si accenderebbero insieme: controlla che la pressione basti.`,
      overlap: "Alcune fasce si sovrappongono.",
      days: "Si copiano anche i giorni scelti: questi relè partiranno davvero.",
      none: "nessun timer",
      replaced: (n) => (n === 1 ? "ha 1 programma: verrà sostituito" : `ha ${n} programmi: verranno sostituiti`),
      notAllowed: "modifica non consentita",
      run: (n) => (n === 1 ? "Copia su 1 relè" : `Copia su ${n} relè`),
      running: "Copia in corso…",
      cancel: "Annulla",
      done: "Copia terminata",
      saved: "salvato e riletto",
      retry: "Riprova quelli non riusciti",
      close: "Fine",
    },
    programs: {
      loadOne: "Carica un programma",
      saveAs: "Salva come programma",
      titleCard: "Tutti i relè di questa card",
      name: "Nome del nuovo programma",
      saveRelay: "Salva queste fasce",
      saveCard: "Salva la situazione attuale di tutti i relè",
      none: "Nessun programma salvato",
      load: "Carica",
      remove: "Elimina",
      count: (n) => (n === 1 ? "1 relè" : `${n} relè`),
      empty: "nessun timer",
      overwrite: (name) => `Sostituire il programma "${name}"?`,
      confirmRemove: (name) => `Eliminare il programma "${name}"?`,
      saved: "Programma salvato",
      missing: (n) => `${n} relè non rispondono e non sono stati inclusi.`,
      loaded: (name) => `"${name}" caricato: controlla e salva`,
      apply: (n) => (n === 1 ? "Applica a 1 relè" : `Applica a ${n} relè`),
      applyTitle: (name) => `Applica "${name}"`,
      cleared: "tutti i timer verranno tolti",
      notIncluded: "non è in questo programma: resta com'è",
      failed: "Non è stato possibile leggere o salvare i programmi.",
      back: "Indietro",
      applying: "Applicazione in corso…",
      applied: "Programma applicato",
    },
    sunFar: "Alba e tramonto sono calcolati lontano da casa: controlla Latitude e Longitude del dispositivo.",
    empty: "Scegli i relè nell'editor della card.",
    notLoaded: "Aggiungi prima l'integrazione Tasmota Timers.",
    failed: "Lettura dei timer non riuscita.",
    errors: {
      no_reply: "Il dispositivo non risponde",
      unknown_device: "Dispositivo non trovato",
      mqtt: "MQTT non disponibile",
    },
    editor: {
      title: "Titolo",
      view: "Vista iniziale",
      show_view_switch: "Mostra il selettore Giorno / Settimana",
      show_legend: "Mostra la legenda",
      hide_idle: "All'apertura nascondi i relè fermi (sospesi o senza giorni)",
      relays: "Relè di questa card",
      name: "Nome",
      editable: "Consenti di modificare i timer",
      type: "Tipo",
      icon: "Icona (facoltativa)",
      color: "Colore (facoltativo)",
      up: "Sposta su",
      types: { water: "Acqua", light: "Luce", pump: "Pompa", other: "Altro" },
    },
  },
};

const textsOf = (hass) =>
  TEXTS[(hass?.locale?.language || hass?.language || "en").slice(0, 2)] || TEXTS.en;

const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );

const clock = (minutes) => {
  const m = ((minutes % DAY) + DAY) % DAY;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

const length = (minutes) => {
  if (minutes < 60) return `${minutes}′`;
  const rest = minutes % 60;
  return `${Math.floor(minutes / 60)}h${rest ? ` ${rest}′` : ""}`;
};

// Theme names come from the colour picker of HA; anything else is ignored.
const cssColor = (value, fallback) => {
  if (/^#[0-9a-f]{3,8}$/i.test(value || "")) return value;
  if (/^[a-z-]+$/i.test(value || "")) return `var(--${value}-color, ${fallback})`;
  return fallback;
};

// Time of day of an item on a weekday (0 = Monday), or null if it is not known.
const timeOn = (item, day, sun) => {
  if (item.mode === "time") return item.start;
  const event = sun?.[day]?.[item.mode];
  if (event === null || event === undefined) return null;
  return (((event + item.start) % DAY) + DAY) % DAY;
};

// What one output does on a weekday: bands (minutes from..to) and single actions.
const marksOf = (items, day, sun) => {
  const marks = [];
  const previous = (day + 6) % 7;
  for (const item of items) {
    if (item.kind === "band") {
      // A band started the day before may still be running after midnight.
      if (item.days[previous]) {
        const start = timeOn(item, previous, sun);
        if (start !== null && start + item.duration > DAY) {
          marks.push({ item, from: 0, to: start + item.duration - DAY, spill: true });
        }
      }
      if (item.days[day]) {
        const start = timeOn(item, day, sun);
        marks.push({
          item,
          from: start,
          to: start === null ? null : Math.min(start + item.duration, DAY),
        });
      }
    } else if (item.days[day]) {
      marks.push({ item, from: timeOn(item, day, sun) });
    }
  }
  return marks.sort((a, b) => (a.from ?? DAY) - (b.from ?? DAY));
};

// Short name of a group of days: runs of three or more become "M–T".
const daysLabel = (days, t) => {
  if (days.length === 7) return t.allDays;
  const runs = [];
  for (const day of days) {
    const run = runs[runs.length - 1];
    if (run && run[run.length - 1] === day - 1) run.push(day);
    else runs.push([day]);
  }
  return runs
    .map((run) =>
      run.length > 2
        ? `${t.letters[run[0]]}–${t.letters[run[run.length - 1]]}`
        : run.map((day) => t.letters[day]).join(" "),
    )
    .join(" ");
};

// One row for all the days on which the same things happen.
const weekRows = (items, sun, today, t) => {
  const groups = new Map();
  for (let day = 0; day < 7; day++) {
    const marks = marksOf(items, day, sun);
    // Sunrise and sunset move by a minute or so from one day to the next:
    // for them the programmed offset is compared, not the time of that day.
    const key = JSON.stringify(
      marks
        .map(({ item, from, to, spill }) =>
          item.mode === "time"
            ? [from, to, item.kind, item.action]
            : [item.mode, item.start, item.duration, item.action, Boolean(spill)],
        )
        .map((part) => JSON.stringify(part))
        .sort(),
    );
    const group = groups.get(key) || { days: [], marks };
    group.days.push(day);
    if (day === today) group.marks = marks;
    groups.set(key, group);
  }
  return [...groups.values()].map(({ days, marks }) => ({
    label: daysLabel(days, t),
    names: days.map((day) => t.days[day]).join(", "),
    today: days.includes(today),
    marks,
  }));
};

const describe = (mark, t) => {
  const { item } = mark;
  if (mark.spill) return `${t.until} ${clock(mark.to)}`;
  let when = mark.from === null ? "" : clock(mark.from);
  if (item.mode !== "time") {
    const sign = item.start < 0 ? "−" : "+";
    const offset = item.start ? ` ${sign}${length(Math.abs(item.start))}` : "";
    when = `${t[item.mode]}${offset}${when ? ` (${when})` : ""}`;
  }
  let text = item.kind === "band" ? `${when} ${t.for} ${length(item.duration)}` : `${t[item.action]} ${when}`;
  if (item.window) text += ` ±${item.window}′`;
  if (item.once) text += ` (${t.once})`;
  return text;
};

// Weekday (0 = Monday) and minutes now, in the time zone of Home Assistant.
const nowIn = (timeZone, date = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone,
      weekday: "short",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  return {
    day: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(parts.weekday),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
};

const percent = (minutes) => `${((minutes / DAY) * 100).toFixed(3)}%`;

const track = (marks, now) => {
  const shapes = marks
    .filter((mark) => mark.from !== null)
    .map((mark) => {
      if (mark.item.kind === "band") {
        return `<i class="band" style="left:${percent(mark.from)};width:${percent(mark.to - mark.from)}"></i>`;
      }
      return `<i class="dot ${escapeHtml(mark.item.action)}" style="left:${percent(mark.from)}"></i>`;
    })
    .join("");
  const line = now === null ? "" : `<i class="now" style="left:${percent(now)}"></i>`;
  return `<span class="track">${shapes}${line}</span>`;
};

const SCALE = `<span class="scale"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></span>`;

// Steps of the duration: 5 minutes up to an hour, then a quarter.
const stepDuration = (value, up) => {
  const step = (up ? value >= 60 : value > 60) ? 15 : 5;
  // Going down never makes a short duration read from the relay any longer.
  return up ? Math.min(DAY - 5, value + step) : Math.max(value - step, Math.min(value, 5));
};

const newItem = (kind, output) => ({
  kind,
  output,
  mode: "time",
  start: kind === "band" ? 420 : 1380,
  duration: kind === "band" ? 15 : null,
  action: kind === "band" ? null : "off",
  days: [false, false, false, false, false, false, false],
  once: false,
  window: 0,
  slots: [],
});

// The items of a relay as they are written into another one. In sequence, the
// relay in this position (from 0) starts its bands after those before it.
const copyItems = (items, output, position, sequence) =>
  items.map(({ slots, ...item }) => {
    const copy = { ...item, output, days: [...item.days] };
    if (!sequence || item.kind !== "band") return copy;
    copy.start = item.start + (position + 1) * item.duration;
    if (item.mode === "time") {
      // Pushed past midnight: it happens on the following days.
      const later = Math.floor(copy.start / DAY) % 7;
      copy.days = item.days.map((_, day) => item.days[(day - later + 7) % 7]);
      copy.start %= DAY;
    }
    return copy;
  });

// Whether bands at a time of day of different relays run at the same moment.
const overlapping = (lists) => {
  const busy = [];
  return lists.some((items, relay) =>
    items
      .filter((i) => i.kind === "band" && i.mode === "time")
      .some((item) =>
        item.days.some((on, day) => {
          // With no day chosen, compare the times as if they were on the same one.
          const none = !item.days.some(Boolean);
          if (!on && !(none && day === 0)) return false;
          const from = day * DAY + item.start;
          const to = from + item.duration;
          const hit = busy.some((b) => b.relay !== relay && from < b.to && b.from < to);
          busy.push({ relay, from, to });
          return hit;
        }),
      ),
  );
};

// What a program keeps of the items of a relay.
const programItems = (items) => items.map(({ output, slots, ...item }) => item);

// The days of an item in words.
const daysText = (days, t) => {
  if (days.every(Boolean)) return t.everyDay;
  if (!days.some(Boolean)) return t.edit.noDay;
  return t.shortDays.filter((_, day) => days[day]).join(" ");
};

// One line for a timer: when it starts and what it does.
const summary = (item, t) => {
  let when = clock(item.start);
  if (item.mode !== "time") {
    const offset = item.start ? ` ${item.start < 0 ? "−" : "+"}${length(Math.abs(item.start))}` : "";
    when = `${t[item.mode]}${offset}`;
  }
  return item.kind === "band" ? `${when} · ${length(item.duration)}` : `${t[item.action]} ${when}`;
};

const STYLE = `
  :host { display: block; --tt-muted: color-mix(in srgb, var(--primary-text-color) 60%, var(--secondary-text-color)); }
  ha-card { padding: 16px; display: flex; flex-direction: column; gap: 10px; }
  header { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  h1 { margin: 0; font-size: 22px; font-weight: 600; }
  button { font: inherit; color: var(--primary-text-color); cursor: pointer; background: none; border: 0; padding: 0; }
  button:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  .switch { display: flex; padding: 3px; border-radius: 14px; background: var(--secondary-background-color); }
  .switch button { flex: 1; min-height: 40px; border-radius: 12px; }
  .switch button[aria-pressed="true"] { background: var(--card-background-color); font-weight: 600; }
  .days { display: flex; gap: 4px; }
  .days button { flex: 1; min-width: 0; height: 44px; border-radius: 12px; font-weight: 600; border: 1px solid var(--divider-color); }
  .days button.today { border-color: var(--primary-text-color); }
  .days button[aria-pressed="true"] { background: var(--primary-color); color: var(--text-primary-color); }
  .hint, .legend, .times, .scale, .letter { color: var(--tt-muted); }
  .hint { font-size: 13px; }
  .legend { font-size: 13px; text-align: center; }
  .relay { padding: 14px; border-radius: 16px; background: var(--secondary-background-color); }
  .relay.dim .icon, .relay.dim .track { opacity: .6; }
  .relay.dim .name { color: var(--tt-muted); }
  .head { display: flex; align-items: center; gap: 12px; }
  .icon { flex: none; width: 36px; height: 36px; border-radius: 18px; display: flex; align-items: center; justify-content: center;
    color: var(--relay); background: color-mix(in srgb, var(--relay) 18%, transparent); }
  .title { flex: 1; min-width: 0; }
  .name { display: block; font-size: 16px; font-weight: 600; }
  .times { display: block; font-size: 13px; }
  .badge { flex: none; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 10px; background: var(--warning-color); color: #1c1c1c; }
  .rows { display: block; margin-top: 10px; }
  .row { display: flex; align-items: center; gap: 8px; height: 14px; border-radius: 4px; }
  .row.today { background: color-mix(in srgb, var(--primary-text-color) 12%, transparent); }
  .letter { flex: none; width: 56px; font-size: 11px; text-align: center; white-space: nowrap; }
  .track { flex: 1; display: block; position: relative; height: 8px; border-radius: 4px;
    background: color-mix(in srgb, var(--primary-text-color) 10%, transparent); }
  .track i { position: absolute; box-sizing: border-box; }
  .band { top: 0; bottom: 0; min-width: 5px; border-radius: 4px; background: var(--relay); }
  .dot { top: -2px; width: 12px; height: 12px; margin-left: -6px; border-radius: 6px; border: 2px solid var(--relay); background: var(--relay); }
  .dot.off { background: var(--card-background-color); }
  .dot.toggle, .dot.rule { border-radius: 2px; }
  .row .dot { top: 0; width: 8px; height: 8px; margin-left: -4px; border-radius: 4px; }
  .now { top: -4px; bottom: -4px; width: 2px; background: var(--primary-text-color); }
  .scale { display: flex; justify-content: space-between; font-size: 11px; margin-top: 4px; }
  .week .scale { margin-left: 64px; }
  .note { font-size: 13px; margin-top: 8px; color: var(--warning-color); }
  .relay[data-open] { cursor: pointer; }
  .open { flex: none; color: var(--tt-muted); }
  .back { align-self: flex-start; min-height: 40px; color: var(--primary-color); }
  .pill { min-height: 44px; padding: 0 16px; border-radius: 22px; border: 1px solid var(--divider-color); }
  .pill.paused { background: var(--warning-color); color: #1c1c1c; }
  .box { padding: 14px; border-radius: 16px; background: var(--secondary-background-color); display: flex; flex-direction: column; gap: 12px; }
  .bar { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .remove { color: var(--error-color); min-height: 36px; }
  .choice { display: flex; gap: 6px; }
  .choice button { flex: 1; min-height: 44px; border-radius: 12px; border: 1px solid var(--divider-color); }
  .choice button[aria-pressed="true"], .week-days button[aria-pressed="true"] { background: var(--primary-color); color: var(--text-primary-color); }
  .label { color: var(--tt-muted); font-size: 14px; }
  .stepper { display: flex; align-items: center; gap: 8px; }
  .stepper button { width: 44px; height: 44px; border-radius: 22px; border: 1px solid var(--divider-color); font-size: 20px; }
  .value { min-width: 64px; text-align: center; font-size: 20px; font-weight: 700; }
  input[type="time"] { font: inherit; font-size: 20px; font-weight: 700; color: var(--primary-text-color); background: var(--card-background-color);
    border: 1px solid var(--divider-color); border-radius: 12px; padding: 8px 10px; min-height: 44px; }
  .week-days { display: flex; gap: 4px; }
  .week-days button { flex: 1; min-width: 0; height: 40px; border-radius: 20px; border: 1px solid var(--divider-color); font-weight: 600; }
  .add { flex: 1; min-height: 44px; border-radius: 12px; border: 1px dashed var(--secondary-text-color); }
  .save { min-height: 52px; border-radius: 14px; background: var(--primary-color); color: var(--text-primary-color); font-weight: 700; }
  button:disabled { opacity: .45; cursor: default; }
  .outline { min-height: 48px; border-radius: 14px; border: 1px solid var(--primary-color); color: var(--primary-color); }
  h2 { margin: 0; font-size: 19px; }
  .target { display: flex; align-items: center; gap: 12px; text-align: left; padding: 12px; border-radius: 14px; background: var(--secondary-background-color); }
  .tick { flex: none; box-sizing: border-box; width: 24px; height: 24px; border-radius: 7px; border: 2px solid var(--secondary-text-color);
    display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 700; }
  .tick.on { background: var(--primary-color); border-color: var(--primary-color); color: var(--text-primary-color); }
  .tick.ok { background: var(--success-color, #43a047); border-color: var(--success-color, #43a047); color: #fff; }
  .tick.ko { background: var(--warning-color); border-color: var(--warning-color); color: #1c1c1c; }
  .preview { display: flex; align-items: center; gap: 8px; font-size: 12px; }
  .preview .who { width: 74px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .preview + .scale { margin: -6px 0 0 82px; }
  .lines { font-size: 12px; line-height: 1.6; }
  .field { font: inherit; box-sizing: border-box; width: 100%; min-height: 44px; padding: 8px 12px; border-radius: 12px;
    color: var(--primary-text-color); background: var(--card-background-color); border: 1px solid var(--divider-color); }
  .small { min-height: 40px; padding: 0 14px; border-radius: 20px; border: 1px solid var(--primary-color); color: var(--primary-color); }
  .dots { width: 44px; height: 44px; margin-left: auto; border-radius: 22px; font-size: 22px; font-weight: 700; }
  .sheet { border-radius: 16px; padding: 4px 14px; background: var(--secondary-background-color); border: 1px solid var(--divider-color); }
  .sheet button { display: block; width: 100%; min-height: 48px; text-align: left; border-bottom: 1px solid var(--divider-color); }
  .sheet button:last-of-type { border: 0; }
  .sheet .hint { padding: 0 0 10px; }
  .toggle { flex: none; position: relative; width: 48px; height: 28px; border-radius: 14px; background: var(--divider-color); }
  .toggle::after { content: ""; position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 11px; background: #fff; }
  .toggle[aria-checked="true"] { background: var(--primary-color); }
  .toggle[aria-checked="true"]::after { left: 23px; }
  .row-item { display: flex; justify-content: space-between; align-items: center; gap: 8px; text-align: left;
    padding: 14px; border-radius: 16px; background: var(--secondary-background-color); }
  .big { display: block; font-size: 19px; font-weight: 700; }
  .box.open { outline: 1px solid var(--primary-color); }
  .link { align-self: flex-start; min-height: 36px; color: var(--primary-color); font-size: 14px; }
  .eye { display: flex; align-items: center; justify-content: center; gap: 4px; min-width: 44px; height: 40px; margin-left: auto;
    padding: 0 10px; border-radius: 20px; font-size: 13px; font-weight: 600; }
  .eye[aria-pressed="true"] { background: var(--secondary-background-color); }
  .eye + .dots { margin-left: 0; }
  .foot { display: flex; align-items: center; gap: 16px; }
  .foot[hidden] { display: none; }
  .foot .save { flex: 1; }
`;

class TasmotaTimersCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("tasmota-timers-card-editor");
  }

  static getStubConfig() {
    return { outputs: [] };
  }

  setConfig(config) {
    if (config.outputs !== undefined && !Array.isArray(config.outputs)) {
      throw new Error("outputs must be a list");
    }
    this._config = {
      view: "day",
      show_view_switch: true,
      show_legend: true,
      ...config,
      outputs: (config.outputs || []).filter((o) => o && o.device),
    };
    this._view = this._config.view === "week" ? "week" : "day";
    this._day = null;
    this._data = null;
    this._draft = null;
    this._panel = null;
    this._menu = false;
    this._hideIdle = Boolean(this._config.hide_idle);
    this._loadedAt = 0;
    if (this._hass) this._load();
  }

  set hass(hass) {
    const first = !this._hass;
    const changed =
      !first && (hass.locale !== this._hass.locale || hass.themes !== this._hass.themes);
    this._hass = hass;
    if (first) this._load();
    else if (changed && !this._draft && !this._panel) this._render();
  }

  getCardSize() {
    return 1 + (this._config?.outputs.length || 1) * (this._view === "week" ? 4 : 2);
  }

  connectedCallback() {
    // Not while editing: redrawing would close an open time picker.
    this._timer = setInterval(() => this._draft || this._panel || this._render(), 60000);
    // Coming back to the page: the timers may have been changed elsewhere.
    if (this._hass && Date.now() - this._loadedAt > 60000) this._load();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
  }

  async _load() {
    const outputs = this._config?.outputs;
    if (!outputs) return;
    const request = (this._request = (this._request || 0) + 1);
    this._error = null;
    this._loading = outputs.length > 0;
    this._loadedAt = Date.now();
    this._render();
    if (!outputs.length) return;
    try {
      const [devices, schedules] = await Promise.all([
        this._hass.callWS({ type: "tasmota_timers/devices" }),
        this._hass.callWS({
          type: "tasmota_timers/schedules",
          devices: [...new Set(outputs.map((o) => o.device))],
        }),
      ]);
      if (request !== this._request) return;
      this._data = { devices, schedules };
    } catch (err) {
      if (request !== this._request) return;
      this._error = err?.code === "not_loaded" || err?.code === "unknown_command" ? "notLoaded" : "failed";
    }
    this._loading = false;
    this._render();
  }

  _relay(entry) {
    const device = this._data.devices.find((d) => d.mac === entry.device);
    const output = device?.outputs.find((o) => o.output === (entry.output || 1));
    const type = TYPES[entry.type] || TYPES.other;
    const schedule = this._data.schedules[entry.device] || { ok: false, error: "unknown_device" };
    const items = schedule.ok ? schedule.items.filter((i) => i.output === (entry.output || 1)) : [];
    return {
      name: entry.name || output?.name || entry.device,
      icon: entry.icon || type.icon,
      color: cssColor(entry.color, type.color),
      schedule,
      items: items.filter((i) => i.days.some(Boolean)),
      // Counted as timers, as the device sees them: a band is two.
      idle: items.filter((i) => !i.days.some(Boolean)).reduce((n, i) => n + (i.slots?.length || 1), 0),
    };
  }

  _canEdit(entry) {
    return Boolean(entry.editable && this._hass.user?.is_admin);
  }

  _open(index) {
    const entry = this._config.outputs[index];
    const output = entry.output || 1;
    const schedule = this._data.schedules[entry.device];
    if (!schedule?.ok) return;
    this._draft = {
      index,
      output,
      enabled: schedule.enabled,
      revision: schedule.revision,
      items: structuredClone(schedule.items.filter((i) => i.output === output)),
      dirty: false,
      saving: false,
      open: null,
      adding: false,
      showModes: false,
      status: "read",
      error: null,
    };
    this._render();
  }

  _leave() {
    const t = textsOf(this._hass).edit;
    if (this._draft.dirty && !window.confirm(t.discard)) return false;
    this._draft = null;
    return true;
  }

  _changed() {
    this._draft.message = null;
    this._draft.dirty = true;
    this._draft.status = "dirty";
    this._draft.error = null;
  }

  async _save() {
    const draft = this._draft;
    const entry = this._config.outputs[draft.index];
    draft.saving = true;
    draft.error = null;
    this._render();
    try {
      const schedule = await this._hass.callWS({
        type: "tasmota_timers/save",
        device: entry.device,
        output: draft.output,
        enabled: draft.enabled,
        revision: draft.revision,
        items: draft.items.map(({ output, ...item }) => item),
      });
      this._data.schedules[entry.device] = schedule;
      if (this._draft !== draft) return;
      this._open(draft.index);
      this._draft.status = "saved";
    } catch (err) {
      draft.saving = false;
      draft.error = textsOf(this._hass).edit.errors[err?.code] ? err.code : "failed";
    }
    this._render();
  }

  _itemHtml(item, index) {
    const t = textsOf(this._hass);
    const e = t.edit;
    const draft = this._draft;
    const off = draft.saving ? "disabled" : "";
    const days = daysText(item.days, t);
    if (draft.open !== index) {
      return `<button class="row-item" data-act="open" data-item="${index}" aria-expanded="false" ${off}>
        <span><span class="big">${escapeHtml(summary(item, t))}</span><span class="times">${escapeHtml(days)}${
          item.once ? ` · ${escapeHtml(t.once)}` : ""
        }</span></span><span class="open" aria-hidden="true">›</span></button>`;
    }
    const button = (act, value, pressed, label, extra = "") =>
      `<button data-act="${act}" data-item="${index}" data-value="${value}" ${
        pressed === null ? "" : `aria-pressed="${pressed}"`
      } ${extra} ${off}>${escapeHtml(label)}</button>`;
    const stepper = (label, act, value) => `<div class="bar"><span class="label">${escapeHtml(label)}</span>
      <span class="stepper">${button(act, -1, null, "−")}<span class="value">${escapeHtml(value)}</span>${button(act, 1, null, "+")}</span></div>`;
    const sunny = item.mode !== "time" || draft.showModes;
    const modes = sunny
      ? `<div class="choice">${["time", "sunrise", "sunset"]
          .map((mode) => button("mode", mode, item.mode === mode, mode === "time" ? e.time : t[mode][0].toUpperCase() + t[mode].slice(1)))
          .join("")}</div>`
      : "";
    const start =
      item.mode === "time"
        ? `<label class="bar"><span class="label">${escapeHtml(item.kind === "band" ? e.start : e.time)}</span>
            <input type="time" data-item="${index}" value="${clock(item.start)}" ${off}></label>`
        : stepper(e.offset, "offset", `${item.start > 0 ? "+" : ""}${item.start}`);
    const actions =
      item.kind === "action"
        ? `<div class="choice">${button("action", "off", item.action === "off", e.turnOff)}${button("action", "on", item.action === "on", e.turnOn)}</div>${
            item.action === "toggle" || item.action === "rule" ? `<div class="hint">${escapeHtml(t[item.action])}</div>` : ""
          }`
        : "";
    return `<div class="box open">
      <div class="bar"><button class="big summary" data-act="open" data-item="${index}" aria-expanded="true">${escapeHtml(summary(item, t))}</button>
        ${button("remove", "", null, e.remove, 'class="remove"')}</div>
      ${modes}
      ${start}
      ${item.kind === "band" ? stepper(e.duration, "duration", length(item.duration)) : ""}
      ${actions}
      <div class="week-days">${t.letters
        .map((letter, day) => button("toggle-day", day, item.days[day], letter, `aria-label="${escapeHtml(t.days[day])}"`))
        .join("")}</div>
      ${item.days.some(Boolean) ? "" : `<div class="note">${escapeHtml(e.noDay)}</div>`}
      ${sunny ? "" : `<button class="link" data-act="modes" ${off}>${escapeHtml(e.sunModes)}</button>`}
    </div>`;
  }

  _targets() {
    const source = keyOf(this._config.outputs[this._draft.index]);
    return this._config.outputs
      .map((entry, index) => ({ entry, index }))
      .filter(({ entry }) => keyOf(entry) !== source);
  }

  async _copyOpen() {
    const draft = this._draft;
    draft.saving = draft.loading = true;
    this._render();
    await this._load();
    if (this._draft !== draft || !this._data) return;
    this._open(draft.index);
    if (this._draft === draft) {
      // The source could not be read again.
      draft.saving = draft.loading = false;
      draft.error = "no_reply";
    } else {
      this._draft.copy = { selected: [], sequence: false, running: false, results: null };
    }
    this._render();
  }

  _copyItemsFor(index) {
    const { copy, items } = this._draft;
    const output = this._config.outputs[index].output || 1;
    return copyItems(items, output, copy.selected.indexOf(index), copy.sequence);
  }

  _copyRun(indexes) {
    const draft = this._draft;
    draft.copy.itemsFor = (index) => this._copyItemsFor(index);
    return this._apply(draft.copy, indexes, () => this._draft === draft);
  }

  // Write several relays, one at a time: outputs of the same device change the
  // same reading. `job` keeps the results; `alive` says if it is still shown.
  async _apply(job, indexes, alive) {
    job.running = true;
    job.results ||= {};
    for (const index of indexes) delete job.results[index];
    this._render();
    for (const index of indexes) {
      const entry = this._config.outputs[index];
      try {
        let schedule = this._data.schedules[entry.device];
        if (!schedule?.ok) throw { code: "no_reply" };
        schedule = await this._hass.callWS({
          type: "tasmota_timers/save",
          device: entry.device,
          output: entry.output || 1,
          enabled: schedule.enabled,
          revision: schedule.revision,
          items: programItems(job.itemsFor(index)),
        });
        this._data.schedules[entry.device] = schedule;
        job.results[index] = "ok";
      } catch (err) {
        job.results[index] = textsOf(this._hass).edit.errors[err?.code] ? err.code : "failed";
      }
      if (!alive()) return;
      this._render();
    }
    job.running = false;
    this._render();
  }

  // Read again the relays that failed, then write them once more.
  async _retry(job, indexes, alive) {
    const failed = indexes.filter((i) => job.results[i] !== "ok");
    job.running = true;
    this._render();
    try {
      const fresh = await this._hass.callWS({
        type: "tasmota_timers/schedules",
        devices: [...new Set(failed.map((i) => this._config.outputs[i].device))],
      });
      Object.assign(this._data.schedules, fresh);
    } catch {
      // The attempt below reports what is wrong.
    }
    await this._apply(job, failed, alive);
  }

  _copyRetry() {
    const draft = this._draft;
    return this._retry(draft.copy, draft.copy.selected, () => this._draft === draft);
  }

  _resultRows(job, indexes) {
    const t = textsOf(this._hass);
    return indexes
      .map((index) => {
        const result = job.results[index];
        const mark = result === "ok" ? "ok" : result ? "ko" : "";
        const text =
          result === "ok"
            ? `${t.copy.saved} · ${this._lines(job.itemsFor(index)) || t.programs.empty}`
            : result
              ? t.edit.errors[result]
              : t.copy.running;
        return `<div class="target"><span class="tick ${mark}">${mark === "ok" ? "✓" : mark ? "!" : "…"}</span>
          <span class="title"><span class="name">${escapeHtml(this._relay(this._config.outputs[index]).name)}</span>
          <span class="times">${escapeHtml(text)}</span></span></div>`;
      })
      .join("");
  }

  // ----- Programs saved in Home Assistant -----

  async _programsOpen(value) {
    const [scope, mode] = value.split(":");
    const panel = {
      scope,
      mode,
      index: scope === "relay" ? this._draft.index : null,
      list: null,
      name: "",
      message: null,
      apply: null,
    };
    this._panel = panel;
    this._render();
    try {
      panel.list = await this._hass.callWS({ type: "tasmota_timers/presets" });
    } catch {
      panel.message = textsOf(this._hass).programs.failed;
      panel.list = [];
    }
    if (this._panel === panel) this._render();
  }

  async _programSave() {
    const panel = this._panel;
    const t = textsOf(this._hass).programs;
    const name = panel.name.trim();
    if (!name) return;
    const same = panel.list.find((p) => p.scope === panel.scope && p.name.toLowerCase() === name.toLowerCase());
    if (same && !window.confirm(t.overwrite(same.name))) return;
    let relays;
    let missing = 0;
    if (panel.scope === "relay") {
      const entry = this._config.outputs[panel.index];
      relays = [{ device: entry.device, output: entry.output || 1, items: programItems(this._draft.items) }];
    } else {
      // As the relays are now, not as they were when the card was opened.
      await this._load();
      relays = this._config.outputs.flatMap((entry) => {
        const schedule = this._data?.schedules[entry.device];
        const output = entry.output || 1;
        if (!schedule?.ok) {
          missing += 1;
          return [];
        }
        return [{ device: entry.device, output, items: programItems(schedule.items.filter((i) => i.output === output)) }];
      });
    }
    try {
      if (!relays.length) throw new Error("nothing to save");
      panel.list = await this._hass.callWS({ type: "tasmota_timers/preset_save", name, scope: panel.scope, relays });
      panel.name = "";
      panel.message = missing ? `${t.saved}. ${t.missing(missing)}` : t.saved;
    } catch {
      panel.message = t.failed;
    }
    if (this._panel === panel) this._render();
  }

  async _programDelete(preset) {
    const panel = this._panel;
    const t = textsOf(this._hass).programs;
    if (!window.confirm(t.confirmRemove(preset.name))) return;
    try {
      panel.list = await this._hass.callWS({ type: "tasmota_timers/preset_delete", preset_id: preset.id });
      panel.message = null;
    } catch {
      panel.message = t.failed;
    }
    if (this._panel === panel) this._render();
  }

  // Index in the card of the relay a program speaks of, or -1.
  _indexOf(relay) {
    return this._config.outputs.findIndex((e) => keyOf(e) === keyOf(relay));
  }

  async _programLoad(preset) {
    const panel = this._panel;
    const t = textsOf(this._hass).programs;
    if (panel.scope === "relay") {
      // Only into the draft: nothing is written until it is saved.
      const { output } = this._draft;
      this._draft.items = preset.relays[0].items.map((item) => ({ ...structuredClone(item), output, slots: [] }));
      this._changed();
      this._draft.message = t.loaded(preset.name);
      this._draft.open = null;
      this._panel = null;
      this._render();
      return;
    }
    await this._load();
    if (this._panel !== panel) return;
    const jobs = new Map(
      preset.relays.map((relay) => [this._indexOf(relay), relay.items]).filter(([index]) => index >= 0),
    );
    panel.apply = {
      name: preset.name,
      running: false,
      results: null,
      indexes: [...jobs.keys()].filter((index) => {
        const entry = this._config.outputs[index];
        return this._canEdit(entry) && this._data.schedules[entry.device]?.ok;
      }),
      jobs,
      itemsFor: (index) =>
        jobs.get(index).map((item) => ({ ...item, output: this._config.outputs[index].output || 1 })),
    };
    this._render();
  }

  _programsHtml() {
    const t = textsOf(this._hass);
    const p = t.programs;
    const panel = this._panel;
    const { apply } = panel;
    const relay = panel.scope === "relay" ? this._relay(this._config.outputs[panel.index]) : null;
    const busy = apply?.running ? "disabled" : "";
    const back = `<button class="back" data-act="programs-back" ${busy}>‹ ${escapeHtml(relay ? relay.name : p.back)}</button>`;

    if (apply?.results) {
      const failed = apply.indexes.some((i) => apply.results[i] && apply.results[i] !== "ok");
      return `${back}<h2>${escapeHtml(apply.running ? p.applying : p.applied)}</h2>${this._resultRows(apply, apply.indexes)}
        ${failed && !apply.running ? `<button class="outline" data-act="programs-retry">${escapeHtml(t.copy.retry)}</button>` : ""}
        <button class="save" data-act="programs-close" ${busy}>${escapeHtml(t.copy.close)}</button>`;
    }

    if (apply) {
      const rows = this._config.outputs
        .map((entry, index) => {
          const shown = this._relay(entry);
          const will = apply.indexes.includes(index);
          let text;
          if (!apply.jobs.has(index)) text = p.notIncluded;
          else if (!shown.schedule.ok) text = t.errors[shown.schedule.error] || t.failed;
          else if (!this._canEdit(entry)) text = t.copy.notAllowed;
          else text = this._lines(apply.itemsFor(index)) || p.cleared;
          return `<div class="target" style="${will ? "" : "opacity:.5"}"><span class="tick ${will ? "on" : ""}">${will ? "✓" : ""}</span>
            <span class="title"><span class="name">${escapeHtml(shown.name)}</span><span class="times">${escapeHtml(text)}</span></span></div>`;
        })
        .join("");
      const days = apply.indexes.some((i) => apply.jobs.get(i).some((item) => item.days.some(Boolean)));
      return `${back}<h2>${escapeHtml(p.applyTitle(apply.name))}</h2>${rows}
        ${days ? `<div class="note">${escapeHtml(t.copy.days)}</div>` : ""}
        <button class="save" data-act="programs-apply" ${apply.indexes.length ? "" : "disabled"}>${escapeHtml(p.apply(apply.indexes.length))}</button>
        <button class="back" data-act="programs-back">${escapeHtml(t.copy.cancel)}</button>`;
    }

    // Programs of a card are listed only where they have at least one of its relays.
    const list = (panel.list || []).filter(
      (preset) => preset.scope === panel.scope && (panel.scope === "relay" || preset.relays.some((r) => this._indexOf(r) >= 0)),
    );
    const rows = list
      .map((preset) => {
        const text =
          preset.scope === "relay" ? this._lines(preset.relays[0].items) || p.empty : p.count(preset.relays.length);
        return `<div class="target"><span class="title"><span class="name">${escapeHtml(preset.name)}</span>
          <span class="times">${escapeHtml(text)}</span></span>
          <button class="small" data-act="programs-load" data-value="${escapeHtml(preset.id)}">${escapeHtml(p.load)}</button>
          <button class="remove" data-act="programs-delete" data-value="${escapeHtml(preset.id)}" aria-label="${escapeHtml(p.remove)}">✕</button></div>`;
      })
      .join("");
    const message = panel.message ? `<div class="hint" role="status">${escapeHtml(panel.message)}</div>` : "";
    const title = `<h2>${escapeHtml(panel.mode === "save" ? p.saveAs : p.loadOne)}</h2>
      <div class="hint">${escapeHtml(relay ? relay.name : p.titleCard)}</div>`;
    if (panel.mode === "save") {
      return `${back}${title}
        <div class="box"><label class="label" for="program-name">${escapeHtml(p.name)}</label>
          <input id="program-name" class="field" type="text" maxlength="60" value="${escapeHtml(panel.name)}">
          <button class="outline" data-act="programs-save" ${panel.name.trim() && panel.list ? "" : "disabled"}>${escapeHtml(
            panel.scope === "relay" ? p.saveRelay : p.saveCard,
          )}</button></div>${message}`;
    }
    return `${back}${title}
      ${panel.list === null ? `<div class="hint">${escapeHtml(t.loading)}</div>` : rows || `<div class="hint">${escapeHtml(p.none)}</div>`}
      ${message}`;
  }

  _programsAct(act, value) {
    const panel = this._panel;
    const preset = panel?.list?.find((p) => p.id === value);
    const alive = () => this._panel === panel;
    if (act === "programs-open") this._programsOpen(value);
    else if (act === "programs-save") this._programSave();
    else if (act === "programs-load") this._programLoad(preset);
    else if (act === "programs-delete") this._programDelete(preset);
    else if (act === "programs-apply") this._apply(panel.apply, panel.apply.indexes, alive);
    else if (act === "programs-retry") this._retry(panel.apply, panel.apply.indexes, alive);
    else {
      // Back: from the summary to the list, from the list to where it came from.
      if (act === "programs-back" && panel.apply && !panel.apply.results) panel.apply = null;
      else this._panel = null;
      this._render();
    }
  }

  _lines(items) {
    const t = textsOf(this._hass);
    return items
      .map((item) => describe({ item, from: item.mode === "time" ? item.start : null }, t))
      .join(" · ");
  }

  _copyHtml() {
    const t = textsOf(this._hass);
    const c = t.copy;
    const { copy, items, index: sourceIndex } = this._draft;
    const source = this._relay(this._config.outputs[sourceIndex]);
    const name = (index) => this._relay(this._config.outputs[index]).name;
    const back = `<button class="back" data-act="copy-close" ${copy.running ? "disabled" : ""}>‹ ${escapeHtml(source.name)}</button>`;

    if (copy.results) {
      const failed = copy.selected.some((i) => copy.results[i] && copy.results[i] !== "ok");
      return `${back}<h2>${escapeHtml(copy.running ? c.running : c.done)}</h2>${this._resultRows(copy, copy.selected)}
        ${failed && !copy.running ? `<button class="outline" data-act="copy-retry">${escapeHtml(c.retry)}</button>` : ""}
        <button class="save" data-act="copy-close" ${copy.running ? "disabled" : ""}>${escapeHtml(c.close)}</button>`;
    }

    const targets = this._targets().map(({ entry, index }) => {
      const relay = this._relay(entry);
      const allowed = this._canEdit(entry) && relay.schedule.ok;
      const order = copy.selected.indexOf(index);
      const count = relay.items.length + relay.idle;
      let text;
      if (!relay.schedule.ok) text = t.errors[relay.schedule.error] || t.failed;
      else if (!this._canEdit(entry)) text = c.notAllowed;
      else text = count ? c.replaced(relay.schedule.items.filter((i) => i.output === (entry.output || 1)).length) : c.none;
      return `<button class="target" data-act="copy-toggle" data-value="${index}" aria-pressed="${order >= 0}" ${allowed ? "" : "disabled"}>
        <span class="tick ${order >= 0 ? "on" : ""}">${order < 0 ? "" : copy.sequence ? order + 1 : "✓"}</span>
        <span class="title"><span class="name">${escapeHtml(relay.name)}</span><span class="times">${escapeHtml(text)}</span></span></button>`;
    });

    const lists = [items, ...copy.selected.map((i) => this._copyItemsFor(i))];
    const today = nowIn(this._hass.config.time_zone).day;
    const names = [source.name, ...copy.selected.map(name)];
    const bars = lists
      .map((list, i) => {
        const marks = list.flatMap((item) => {
          const from = timeOn(item, today, source.schedule.sun);
          if (from === null) return [];
          return [{ item, from, to: item.kind === "band" ? Math.min(from + item.duration, DAY) : undefined }];
        });
        return `<div class="preview" style="--relay:${source.color}"><span class="who">${escapeHtml(names[i])}</span>${track(marks, null)}</div>`;
      })
      .join("");
    const notes = [];
    const hasBands = items.some((i) => i.kind === "band");
    const water = this._config.outputs[sourceIndex].type === "water";
    if (copy.selected.length) {
      if (!copy.sequence && hasBands && water) notes.push(c.together(lists.length));
      else if (copy.sequence && overlapping(lists)) notes.push(c.overlap);
      if (items.some((i) => i.days.some(Boolean))) notes.push(c.days);
    }
    const lines = copy.sequence
      ? copy.selected.map((i) => `<div>${escapeHtml(name(i))}: ${escapeHtml(this._lines(this._copyItemsFor(i)))}</div>`).join("")
      : "";
    const choice = (value, label, on) =>
      `<button data-act="copy-mode" data-value="${value}" aria-pressed="${on}">${escapeHtml(label)}</button>`;
    return `${back}<h2>${escapeHtml(c.title)}</h2>
      <div class="hint">${escapeHtml(c.from(source.name))}: ${escapeHtml(this._lines(items))}</div>
      <div class="label">${escapeHtml(c.to)}</div>${targets.join("")}
      <div class="label">${escapeHtml(c.how)}</div>
      <div class="choice">${choice("same", c.same, !copy.sequence)}${choice("sequence", c.sequence, copy.sequence)}</div>
      <div class="box">${bars}${SCALE}
        ${lines ? `<div class="lines">${lines}</div>` : ""}
        ${copy.sequence ? `<div class="hint">${escapeHtml(c.sequenceHint)}${items.some((i) => i.kind !== "band") ? ` ${escapeHtml(c.singles)}` : ""}</div>` : ""}
        ${notes.map((n) => `<div class="note">${escapeHtml(n)}</div>`).join("")}
      </div>
      <button class="save" data-act="copy-run" ${copy.selected.length ? "" : "disabled"}>${escapeHtml(c.run(copy.selected.length))}</button>
      <button class="back" data-act="copy-close">${escapeHtml(c.cancel)}</button>`;
  }

  // The "⋯" button and, when open, the list of what it offers.
  _dots() {
    const label = escapeHtml(textsOf(this._hass).more);
    return `<button class="dots" data-act="menu" aria-label="${label}" title="${label}" aria-expanded="${this._menu}">⋯</button>`;
  }

  _sheet(entries, hint = "") {
    if (!this._menu) return "";
    return `<div class="sheet">${entries
      .map(
        ([act, value, label, disabled]) =>
          `<button data-act="${act}" data-value="${value}" ${disabled ? "disabled" : ""}>${escapeHtml(label)}</button>`,
      )
      .join("")}${hint ? `<div class="hint">${escapeHtml(hint)}</div>` : ""}</div>`;
  }

  _detailHtml() {
    const t = textsOf(this._hass);
    if (this._draft.copy) return this._copyHtml();
    const e = t.edit;
    const p = t.programs;
    const draft = this._draft;
    const entry = this._config.outputs[draft.index];
    const relay = this._relay(entry);
    const device = this._data.devices.find((d) => d.mac === entry.device);
    const back = `<button class="back" data-act="back">‹ ${escapeHtml(e.back)}</button>`;
    if (!this._canEdit(entry)) {
      const rows = draft.items
        .map(
          (item) => `<div class="row-item"><span><span class="big">${escapeHtml(summary(item, t))}</span>
            <span class="times">${escapeHtml(daysText(item.days, t))}</span></span></div>`,
        )
        .join("");
      return `${back}<div style="--relay:${relay.color}">${this._head(relay, null, false)}</div>
        ${rows || `<div class="hint">${escapeHtml(e.empty)}</div>`}
        <div class="hint">${escapeHtml(e.readOnly)}</div>`;
    }
    const off = draft.saving ? "disabled" : "";
    const state = draft.enabled ? e.active : e.paused;
    const status = draft.loading ? t.loading : draft.saving ? e.saving : draft.message || (draft.status === "saved" ? e.saved : state);
    const copyable = this._targets().length && draft.items.length;
    const menu = [
      ...(copyable ? [["copy-open", "", e.copyTo, draft.dirty]] : []),
      ["programs-open", "relay:load", p.loadOne],
      ...(draft.items.length ? [["programs-open", "relay:save", p.saveAs]] : []),
    ];
    const add = draft.adding
      ? `<div class="choice"><button class="add" data-act="add" data-value="band" ${off}>${escapeHtml(e.addBand)}</button>
          <button class="add" data-act="add" data-value="action" ${off}>${escapeHtml(e.addSingle)}</button></div>`
      : `<button class="add" data-act="adding" ${off}>${escapeHtml(e.add)}</button>`;
    return `<div class="bar">${back}${this._dots()}</div>
      ${this._sheet(menu, copyable && draft.dirty ? t.copy.saveFirst : "")}
      <div class="bar" style="--relay:${relay.color}">${this._head(relay, null, false)}
        <button class="toggle" data-act="master" role="switch" aria-checked="${draft.enabled}" aria-label="${escapeHtml(e.active)}" ${off}></button></div>
      <span class="hint status">${escapeHtml(status)}</span>
      ${device?.outputs.length > 1 ? `<div class="hint">${escapeHtml(e.shared)}</div>` : ""}
      ${draft.items.map((item, index) => this._itemHtml(item, index)).join("") || `<div class="hint">${escapeHtml(e.empty)}</div>`}
      ${add}
      ${draft.error ? `<div class="note" role="alert">${escapeHtml(e.errors[draft.error])}</div>` : ""}
      <div class="foot" ${draft.dirty || draft.saving ? "" : "hidden"}>
        <button class="back" data-act="undo" ${off}>${escapeHtml(e.undo)}</button>
        <button class="save" data-act="save" ${off}>${escapeHtml(e.save)}</button></div>`;
  }

  _act(button) {
    const { act, value } = button.dataset;
    if (act === "menu") {
      this._menu = !this._menu;
      this._render();
      return;
    }
    this._menu = false;
    if (act === "idle") {
      this._hideIdle = !this._hideIdle;
      this._render();
      return;
    }
    if (act === "refresh") {
      this._load();
      return;
    }
    if (act.startsWith("programs-")) {
      this._programsAct(act, value);
      return;
    }
    const draft = this._draft;
    const item = draft.items[Number(button.dataset.item)];
    if (act.startsWith("copy-")) {
      const { copy } = draft;
      if (act === "copy-open") this._copyOpen();
      else if (act === "copy-run") this._copyRun([...copy.selected]);
      else if (act === "copy-retry") this._copyRetry();
      else {
        if (act === "copy-close") {
          // Back to the timers of the source, as they are now.
          this._draft = null;
          this._open(draft.index);
          if (!this._draft) this._render();
          return;
        }
        if (act === "copy-mode") copy.sequence = value === "sequence";
        if (act === "copy-toggle") {
          const index = Number(value);
          copy.selected = copy.selected.includes(index)
            ? copy.selected.filter((i) => i !== index)
            : [...copy.selected, index];
        }
        this._render();
      }
      return;
    }
    if (act === "back") {
      this._leave();
    } else if (act === "save") {
      this._save();
      return;
    } else if (act === "undo") {
      draft.dirty = false;
      this._draft = null;
      this._load().then(() => this._open(draft.index));
      return;
    } else if (act === "open") {
      const index = Number(button.dataset.item);
      draft.open = draft.open === index ? null : index;
      draft.showModes = false;
    } else if (act === "adding") {
      draft.adding = true;
    } else if (act === "modes") {
      draft.showModes = true;
    } else {
      if (act === "master") draft.enabled = !draft.enabled;
      else if (act === "add") {
        draft.open = draft.items.push(newItem(value, draft.output)) - 1;
        draft.adding = draft.showModes = false;
      } else if (act === "remove") {
        draft.items.splice(Number(button.dataset.item), 1);
        draft.open = null;
      }
      else if (act === "action") item.action = value;
      else if (act === "toggle-day") item.days[Number(value)] = !item.days[Number(value)];
      else if (act === "duration") item.duration = stepDuration(item.duration, value > 0);
      else if (act === "offset") item.start = Math.max(-719, Math.min(719, item.start + 5 * Number(value)));
      else if (act === "mode" && item.mode !== value) {
        // A time of day and an offset from the sun are different things.
        item.start = value === "time" ? (item.kind === "band" ? 420 : 1380) : item.mode === "time" ? 0 : item.start;
        item.mode = value;
      }
      this._changed();
    }
    this._render();
  }

  _input(event) {
    const input = event.target;
    if (input.id === "program-name") {
      this._panel.name = input.value;
      this.shadowRoot.querySelector('[data-act="programs-save"]').disabled = !input.value.trim() || !this._panel.list;
      return;
    }
    if (!this._draft || input.type !== "time" || !input.value) return;
    const [hours, minutes] = input.value.split(":").map(Number);
    this._draft.items[Number(input.dataset.item)].start = hours * 60 + minutes;
    this._changed();
    // No full redraw: it would close the picker.
    const t = textsOf(this._hass);
    this.shadowRoot.querySelector(".foot").hidden = false;
    this.shadowRoot.querySelector(".summary").textContent = summary(this._draft.items[Number(input.dataset.item)], t);
  }

  _head(relay, times, open = true) {
    const t = textsOf(this._hass);
    const suspended = relay.schedule.ok && !relay.schedule.enabled;
    return `<span class="head">
      <span class="icon"><ha-icon icon="${escapeHtml(relay.icon)}"></ha-icon></span>
      <span class="title"><span class="name">${escapeHtml(relay.name)}</span>${
        times === null ? "" : `<span class="times">${escapeHtml(times)}</span>`
      }</span>
      ${suspended && open ? `<span class="badge">${escapeHtml(t.suspended)}</span>` : ""}
      ${open && relay.schedule.ok ? `<span class="open" aria-hidden="true">›</span>` : ""}
    </span>`;
  }

  // Nothing will ever happen: timers suspended, or none with a day chosen.
  _isIdle(entry) {
    const relay = this._relay(entry);
    return relay.schedule.ok && (!relay.schedule.enabled || !relay.items.length);
  }

  _listHtml(day, now) {
    const t = textsOf(this._hass);
    const rows = this._config.outputs.map((entry, index) => ({ entry, index }));
    const idle = rows.filter(({ entry }) => this._isIdle(entry));
    const shown = this._hideIdle ? rows.filter((row) => !idle.includes(row)) : rows;
    const list = shown.map(({ entry, index }) => this._relayHtml(entry, index, day, now)).join("");
    return list || `<div class="hint">${escapeHtml(t.allIdle)}</div>`;
  }

  // Shows or hides the idle relays; with them hidden it says how many there are.
  _eye() {
    if (!this._data) return "";
    const idle = this._config.outputs.filter((entry) => this._isIdle(entry)).length;
    if (!idle) return "";
    const t = textsOf(this._hass);
    const label = escapeHtml(this._hideIdle ? t.showIdle(idle) : t.hideIdle);
    return `<button class="eye" data-act="idle" aria-pressed="${this._hideIdle}" aria-label="${label}" title="${label}">
      <ha-icon icon="${this._hideIdle ? "mdi:eye-off-outline" : "mdi:eye-outline"}"></ha-icon>${
        this._hideIdle ? `<span>${idle}</span>` : ""
      }</button>`;
  }

  _relayHtml(entry, index, day, now) {
    const t = textsOf(this._hass);
    const relay = this._relay(entry);
    const { schedule } = relay;
    const style = `style="--relay:${relay.color}"`;
    if (!schedule.ok) {
      const error = t.errors[schedule.error] || t.failed;
      return `<div class="relay" ${style}>${this._head(relay, null)}<div class="note">${escapeHtml(error)}</div></div>`;
    }
    const notes = [];
    if (relay.idle && !this._hideIdle) notes.push(t.noDays(relay.idle));
    if (schedule.sun_far && relay.items.some((i) => i.mode !== "time")) notes.push(t.sunFar);
    const noteHtml = notes.map((n) => `<div class="note">${escapeHtml(n)}</div>`).join("");
    let head;
    let body;
    let empty;
    if (this._view === "day") {
      const marks = marksOf(relay.items, this._day ?? now.day, schedule.sun);
      empty = !marks.length;
      const times = empty ? t.nothing : marks.map((m) => describe(m, t)).join(" · ");
      const isToday = (this._day ?? now.day) === now.day;
      head = this._head(relay, times);
      body = `<span class="rows">${track(marks, isToday ? now.minutes : null)}${SCALE}</span>`;
    } else {
      empty = !relay.items.length;
      head = this._head(relay, empty ? t.nothing : null);
      body = `<span class="rows week">${weekRows(relay.items, schedule.sun, now.day, t)
        .map(
          (row) => `<span class="row${row.today ? " today" : ""}">
            <span class="letter" title="${escapeHtml(row.names)}">${escapeHtml(row.label)}</span>${track(row.marks, null)}</span>`,
        )
        .join("")}${SCALE}</span>`;
    }
    const dim = empty || !schedule.enabled ? " dim" : "";
    return `<div class="relay${dim}" ${style} data-open="${index}" role="button" tabindex="0">${head}${body}${noteHtml}</div>`;
  }

  _render() {
    if (!this._config || !this._hass) return;
    const t = textsOf(this._hass);
    if (!this.shadowRoot) {
      this.attachShadow({ mode: "open" });
      this.shadowRoot.addEventListener("click", (event) => this._click(event));
      this.shadowRoot.addEventListener("input", (event) => this._input(event));
      this.shadowRoot.addEventListener("keydown", (event) => {
        if ((event.key === "Enter" || event.key === " ") && event.target.dataset.open) {
          event.preventDefault();
          this._open(Number(event.target.dataset.open));
        }
      });
    }
    const now = nowIn(this._hass.config.time_zone);
    const day = this._day ?? now.day;
    const { title, outputs, show_view_switch: showSwitch, show_legend: showLegend } = this._config;
    let body;
    if (!outputs.length) body = `<div class="hint">${escapeHtml(t.empty)}</div>`;
    else if (this._error) body = `<div class="note">${escapeHtml(t[this._error])}</div>`;
    else if (!this._data) body = `<div class="hint">${escapeHtml(t.loading)}</div>`;
    else if (this._panel) {
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>${this._programsHtml()}</ha-card>`;
      return;
    } else if (this._draft) {
      this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>${this._detailHtml()}</ha-card>`;
      return;
    } else {
      const picker =
        this._view === "day"
          ? `<div class="days">${t.letters
              .map(
                (letter, i) => `<button data-day="${i}" class="${i === now.day ? "today" : ""}"
                  aria-pressed="${i === day}" aria-label="${escapeHtml(t.days[i])}">${letter}</button>`,
              )
              .join("")}</div>
            <div class="hint">${escapeHtml(day === now.day ? t.today(t.days[day]) : t.program(t.days[day]))}</div>`
          : `<div class="hint">${escapeHtml(t.weekHint)}</div>`;
      body = `${picker}${this._listHtml(day, now)}${
        showLegend ? `<div class="legend">${escapeHtml(t.legend)}</div>` : ""
      }`;
    }
    const views = showSwitch
      ? `<div class="switch">${["day", "week"]
          .map((view) => `<button data-view="${view}" aria-pressed="${view === this._view}">${t[view]}</button>`)
          .join("")}</div>`
      : "";
    const editable = this._data && outputs.some((entry) => this._canEdit(entry));
    const menu = [
      ...(editable
        ? [
            ["programs-open", "card:load", t.programs.loadOne],
            ["programs-open", "card:save", t.programs.saveAs],
          ]
        : []),
      ["refresh", "", t.refresh, this._loading],
    ];
    this.shadowRoot.innerHTML = `<style>${STYLE}</style><ha-card>
      <header>${title ? `<h1>${escapeHtml(title)}</h1>` : ""}${this._eye()}${this._dots()}</header>
      ${this._sheet(menu)}${this._loading && this._data ? `<div class="hint">${escapeHtml(t.loading)}</div>` : ""}
      ${views}${body}</ha-card>`;
  }

  _click(event) {
    const button = event.target.closest("button");
    if (!button) {
      const tile = event.target.closest("[data-open]");
      if (tile) this._open(Number(tile.dataset.open));
      return;
    }
    if (button.dataset.act) {
      this._act(button);
      return;
    }
    this._menu = false;
    if (button.dataset.view) this._view = button.dataset.view;
    else if (button.dataset.day !== undefined) this._day = Number(button.dataset.day);
    this._render();
  }
}

// Key of a relay in the multiple choice of the editor.
const keyOf = (entry) => `${entry.device}:${entry.output || 1}`;

class TasmotaTimersCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config, outputs: config.outputs || [] };
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first) this._prepare();
    else this.shadowRoot?.querySelectorAll("ha-form").forEach((form) => (form.hass = hass));
  }

  async _prepare() {
    // ha-form is loaded by HA only when one of its own editors is opened.
    if (!customElements.get("ha-form")) {
      const helpers = await window.loadCardHelpers?.();
      const card = await helpers?.createCardElement({ type: "entities", entities: [] });
      await card?.constructor.getConfigElement?.();
    }
    try {
      this._devices = await this._hass.callWS({ type: "tasmota_timers/devices" });
    } catch {
      this._devices = [];
      this._failed = true;
    }
    this._render();
  }

  _options() {
    const options = (this._devices || []).flatMap((device) =>
      device.outputs.map((output) => ({
        value: `${device.mac}:${output.output}`,
        label: output.area ? `${output.name} (${output.area})` : output.name,
      })),
    );
    // Relays chosen in the past stay selectable even if not discovered now.
    for (const entry of this._config.outputs) {
      if (!options.some((o) => o.value === keyOf(entry))) {
        options.push({ value: keyOf(entry), label: entry.name || keyOf(entry) });
      }
    }
    return options.sort((a, b) => a.label.localeCompare(b.label));
  }

  _form(data, schema, changed) {
    const form = document.createElement("ha-form");
    const t = textsOf(this._hass).editor;
    form.hass = this._hass;
    form.data = data;
    form.schema = schema;
    form.computeLabel = (field) => t[field.name];
    form.addEventListener("value-changed", (event) => {
      event.stopPropagation();
      changed(event.detail.value);
    });
    return form;
  }

  _emit(config) {
    this._config = config;
    this.dispatchEvent(
      new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }),
    );
    this._render();
  }

  _render() {
    if (!this._hass || !this._config || !this._devices) return;
    const t = textsOf(this._hass);
    const e = t.editor;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const root = this.shadowRoot;
    const selected = this._config.outputs.map(keyOf);
    const general = {
      title: this._config.title || "",
      view: this._config.view || "day",
      show_view_switch: this._config.show_view_switch ?? true,
      show_legend: this._config.show_legend ?? true,
      hide_idle: this._config.hide_idle ?? false,
      relays: selected,
    };
    const appearance = (entry) => ({
      name: entry.name || "",
      type: entry.type || "other",
      icon: entry.icon || "",
      color: entry.color || "",
      editable: Boolean(entry.editable),
    });
    // The forms are rebuilt only when the list changes, so that typing keeps the focus.
    const signature = `${t.day}|${selected.join(",")}`;
    if (signature === this._signature) {
      const forms = root.querySelectorAll("ha-form");
      forms[0].data = general;
      this._config.outputs.forEach((entry, i) => (forms[i + 1].data = appearance(entry)));
      return;
    }
    this._signature = signature;
    root.innerHTML = `<style>
      .relay { border: 1px solid var(--divider-color); border-radius: 12px; padding: 12px; margin-top: 12px; }
      .head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-weight: 600; }
      button { font: inherit; cursor: pointer; color: var(--primary-color); background: none; border: 0; min-height: 36px; }
      .error { color: var(--error-color); margin-bottom: 8px; }
    </style>${this._failed ? `<div class="error">${escapeHtml(t.notLoaded)}</div>` : ""}`;
    const schema = [
      { name: "title", selector: { text: {} } },
      {
        name: "view",
        selector: {
          select: { mode: "dropdown", options: [{ value: "day", label: t.day }, { value: "week", label: t.week }] },
        },
      },
      { name: "show_view_switch", selector: { boolean: {} } },
      { name: "show_legend", selector: { boolean: {} } },
      { name: "hide_idle", selector: { boolean: {} } },
      { name: "relays", selector: { select: { multiple: true, mode: "dropdown", options: this._options() } } },
    ];
    root.append(
      this._form(general, schema, ({ relays, ...values }) => {
        const current = new Map(this._config.outputs.map((entry) => [keyOf(entry), entry]));
        const outputs = (relays || []).map((key) => {
          const [device, output] = key.split(":");
          return current.get(key) || { device, output: Number(output), type: "other" };
        });
        this._emit({ ...this._config, ...values, outputs });
      }),
    );
    const options = this._options();
    this._config.outputs.forEach((entry, index) => {
      const block = document.createElement("div");
      block.className = "relay";
      const label = options.find((o) => o.value === keyOf(entry))?.label || keyOf(entry);
      block.innerHTML = `<div class="head"><span>${escapeHtml(label)}</span>${
        index ? `<button type="button">↑ ${escapeHtml(e.up)}</button>` : ""
      }</div>`;
      block.querySelector("button")?.addEventListener("click", () => {
        const outputs = [...this._config.outputs];
        [outputs[index - 1], outputs[index]] = [outputs[index], outputs[index - 1]];
        this._emit({ ...this._config, outputs });
      });
      const fields = [
        { name: "name", selector: { text: {} } },
        {
          name: "type",
          selector: {
            select: {
              mode: "dropdown",
              options: Object.keys(TYPES).map((value) => ({ value, label: e.types[value] })),
            },
          },
        },
        { name: "icon", selector: { icon: {} } },
        { name: "color", selector: { ui_color: {} } },
        { name: "editable", selector: { boolean: {} } },
      ];
      block.append(
        this._form(appearance(entry), fields, (values) => {
          const outputs = [...this._config.outputs];
          const next = { ...outputs[index], ...values };
          // Empty fields fall back to the defaults and are not saved.
          for (const key of ["name", "icon", "color", "editable"]) if (!next[key]) delete next[key];
          outputs[index] = next;
          this._emit({ ...this._config, outputs });
        }),
      );
      root.append(block);
    });
  }
}

customElements.define("tasmota-timers-card", TasmotaTimersCard);
customElements.define("tasmota-timers-card-editor", TasmotaTimersCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "tasmota-timers-card",
  name: "Tasmota Timers",
  description: "Timers kept inside Tasmota relays, by day and by week.",
  documentationURL: "https://github.com/giannisigalotti/ha-tasmota-timers",
});

// Pure functions, for the tests.
TasmotaTimersCard.logic = { marksOf, describe, nowIn, cssColor, stepDuration, copyItems, overlapping, weekRows, programItems, daysText, summary, TEXTS };
