// Prueba anti-regreso (22-dic-2026): el ticket no menciona propinas y la edad de niños va según el tour.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const api = readFileSync(new URL('../api/ticket.js', import.meta.url), 'utf8');
const src = readFileSync(new URL('../src/ticket.jsx', import.meta.url), 'utf8');
for (const [n, s] of [['api', api], ['src', src]]) {
  assert.ok(!/propina|tips|pourboire|trinkgeld|mance|gorjeta/i.test(s), `${n}: menciona propinas`);
  assert.ok(!/\(2-12\)/.test(s), `${n}: rango 2-12 fijo en la etiqueta`);
}
const m = api.match(/var ageBand = [\s\S]*?\n};/) || api.match(/const ageBand = [\s\S]*?\n};/);
assert.ok(m, 'ageBand no está en api/ticket.js');
const ageBand = new Function(m[0].replace(/^(var|const) ageBand = /, 'return ') )();
assert.equal(ageBand('Saona Island'), '5-8');
assert.equal(ageBand('Isla Saona'), '5-8');
assert.equal(ageBand('Saona VIP'), '5-8');
assert.equal(ageBand('Isla Catalina'), '5-8');
assert.equal(ageBand('Santo Domingo'), '5-8');
assert.equal(ageBand('Snorkel'), '2-12');
assert.equal(ageBand('Horseback riding'), '2-12');
assert.equal(ageBand('Paseo a caballo'), '2-12');
assert.equal(ageBand('Party Boat'), '');
assert.equal(ageBand('Buggy'), '');
assert.equal(ageBand('Saona', '3-10'), '3-10');
// Regla 22-dic (Carlos): extra pagado aparte (p. ej. transporte) aparece en el ticket y suma al total.
for (const lang of ['es', 'en', 'fr', 'de', 'it', 'pt']) {
  assert.match(api, new RegExp(`${lang}: \\{ extraDef: ["'][^"']+["']`), `falta etiqueta de extra en ${lang}`);
}
assert.match(api, /num\(p\.get\("extra"\)\)/, 'el ticket no lee el param extra');
assert.match(api, /p\.get\("extra_label"\)/, 'el ticket no lee extra_label');
assert.match(api, /total = total \+ extra/, 'el extra no se suma al total');
console.log('ticket-reglas OK');
