// Έλεγχος περιεχομένου: μαθήματα και τραγούδια διαβάζονται, νότες μέσα στο πληκτρολόγιο, id μοναδικά.
import { readFileSync } from 'node:fs';
import { parseNotes } from '../core/notes.js';

const LOW = 48, HIGH = 84;          // ίδια όρια με το πληκτρολόγιο (core/keyboard.js)
const root = new URL('../', import.meta.url);
const read = p => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const errors = [], ids = new Set();

function check(item, where, needRights) {
  for (const k of ['id', 'title', 'bpm', 'notes']) if (item[k] === undefined) errors.push(`${where}: λείπει το «${k}»`);
  if (needRights && !item.rights) errors.push(`${where}: λείπει το «rights» (δικαιώματα)`);
  if (ids.has(item.id)) errors.push(`${where}: διπλό id ${item.id}`); ids.add(item.id);
  try {
    for (const e of parseNotes(item.notes)) {
      for (const m of e.m) if (m < LOW || m > HIGH) errors.push(`${where}: νότα ${m} έξω από το πληκτρολόγιο`);
      if (!(e.d > 0)) errors.push(`${where}: λάθος διάρκεια`);
    }
  } catch (e) { errors.push(`${where}: ${e.message}`); }
}

let n = 0;
for (const l of read('lessons/basics.json').lessons) { check(l, `lessons/basics.json#${l.id}`, false); n++; }
for (const g of read('songs/index.json').genres) for (const p of g.songs) { check(read('songs/' + p), 'songs/' + p, true); n++; }

if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`OK: ${n} μαθήματα και τραγούδια`);
