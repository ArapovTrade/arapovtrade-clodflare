export const SESSIONS = [
  { id: 'sydney', zone: 'Australia/Sydney', open: 7, close: 16, local: '07:00–16:00', standard: '21:00–06:00', summer: '20:00–05:00' },
  { id: 'tokyo', zone: 'Asia/Tokyo', open: 9, close: 18, local: '09:00–18:00', standard: '00:00–09:00', summer: '00:00–09:00' },
  { id: 'london', zone: 'Europe/London', open: 8, close: 17, local: '08:00–17:00', standard: '08:00–17:00', summer: '07:00–16:00' },
  { id: 'newYork', zone: 'America/New_York', open: 8, close: 17, local: '08:00–17:00', standard: '13:00–22:00', summer: '12:00–21:00' }
] as const;

export type SessionId = typeof SESSIONS[number]['id'];
type Parts = {year: number; month: number; day: number; hour: number; minute: number};

function formatter(zone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat('en-GB', {timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
}
function parts(time: number, fmt: Intl.DateTimeFormat): Parts {
  const result = {} as Parts;
  for (const part of fmt.formatToParts(time)) {
    if (part.type === 'year' || part.type === 'month' || part.type === 'day' || part.type === 'hour' || part.type === 'minute') result[part.type] = Number(part.value);
  }
  return result;
}
const pad = (n: number) => String(n).padStart(2, '0');
const iso = (p: Parts) => p.year + '-' + pad(p.month) + '-' + pad(p.day);
const epoch = (p: Parts) => Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute);
const clock = (p: Parts) => pad(p.hour) + ':' + pad(p.minute);
export function dateInZone(time: number, zone: string): string { return iso(parts(time, formatter(zone))); }
export function validDate(date: string): boolean {
  if (!/^20\d\d-\d\d-\d\d$|^2100-\d\d-\d\d$/.test(date)) return false;
  const instant = Date.parse(date + 'T00:00:00Z');
  return Number.isFinite(instant) && new Date(instant).toISOString().slice(0,10) === date;
}
function toInstant(date: string, hour: number, zone: string): number {
  const [year, month, day] = date.split('-').map(Number);
  const target = Date.UTC(year, month - 1, day, hour, 0);
  const fmt = formatter(zone);
  let time = target;
  // Session opens and closes are outside clock-change hours.
  for (let i = 0; i < 3; i++) {
    const delta = target - epoch(parts(time, fmt));
    if (delta === 0) return time;
    time += delta;
  }
  throw new Error('Unable to resolve local session time');
}
export function sessionTimes(date: string, zone: string) {
  if (!validDate(date)) return null;
  const fmt = formatter(zone);
  const range = (start: number, end: number) => {
    const a = parts(start, fmt), b = parts(end, fmt);
    return { start, end, text: (iso(a) !== date ? pad(a.day) + '.' + pad(a.month) + ' ' : '') + clock(a) + '–' + (iso(b) !== date ? pad(b.day) + '.' + pad(b.month) + ' ' : '') + clock(b) };
  };
  const rows = SESSIONS.map(s => ({id: s.id, ...range(toInstant(date, s.open, s.zone), toInstant(date, s.close, s.zone))}));
  const london = rows[2], newYork = rows[3];
  const start = Math.max(london.start, newYork.start), end = Math.min(london.end, newYork.end);
  return {rows, overlap: range(start, end), weekday: ![0,6].includes(new Date(date + 'T12:00:00Z').getUTCDay())};
}
