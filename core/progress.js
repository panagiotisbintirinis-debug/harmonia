// Πρόοδος: αστέρια ανά μάθημα και μέρες εξάσκησης, αποθηκευμένα στη συσκευή.
const KEY = 'harmonia.v1';
let data = { stars: {}, days: [] };
try { data = Object.assign(data, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

export const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
export const today = () => ymd(new Date());
export const days = () => [...data.days];
export const stars = id => data.stars[id] || 0;

export function record(id, n) {
  if (n > stars(id)) data.stars[id] = n;
  if (!data.days.includes(today())) data.days.push(today());
  data.days = data.days.slice(-400);
  store();
}

export function streak() {
  const set = new Set(data.days), d = new Date();
  if (!set.has(today())) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(ymd(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

export const starHtml = n => '<span class="stars">' + '★'.repeat(n) + '<span class="e">' + '★'.repeat(3 - n) + '</span></span>';
