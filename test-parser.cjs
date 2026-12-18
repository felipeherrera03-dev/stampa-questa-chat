const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const p = require('node:path');
const html = fs.readFileSync(p.join(__dirname, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1].split('const demo=')[0];
const sandbox = vm.createContext({});
vm.runInContext(script,sandbox);
const sample = [
  '12/12/26, 10:14 - Luca: Messaggio incluso',
  'Seconda riga normale.',
  '31/13/26, 10:15 - Bea: Data non riconosciuta',
  'Proseguimento di una riga non riconosciuta.',
  '13/12/26, 10:15 - Bea: Altro giorno.'
].join('\n');
const parsed=sandbox.parseChat(sample);
const visible=sandbox.filterChat(parsed.messages,'2026-12-12','2026-12-12',false);
assert.equal(visible.length,1);
assert.equal(visible[0].body,'Messaggio incluso\nSeconda riga normale.');
assert.equal(parsed.skipped,2);
console.log('PASS: intervallo e intestazione non valida separate dalle righe multilinea.');
