const assert = require('assert');
const { atacar, defesas, mudarDon, recolher, responder, vence } = require('./solver');
const PUZZLES = require('./puzzles');

const base = (e) => ({ leader: 5000, don: 0, life: 0, blockers: [], counters: [], venceu: false, ...e });
const a = (p, extra = {}) => ({ p, rested: false, ...extra });
const livre = { bloq: -1, usados: [], total: 0 };

// empate de poder acerta; com Life 0 o hit vence
assert(atacar(base({ atk: [a(5000)] }), 0, livre).venceu);
assert(!atacar(base({ atk: [a(4000)] }), 0, livre).venceu);
// Double Attack com 1 de Life não vence
const da = atacar(base({ life: 1, atk: [a(5000, { da: true })] }), 0, livre);
assert(!da.venceu && da.life === 0);
// blocker segura; Unblockable passa
assert(!vence(base({ atk: [a(5000)], blockers: [{ p: 1000 }] })));
assert(vence(base({ atk: [a(5000, { unb: true })], blockers: [{ p: 1000 }] })));
// counter precisa superar o ataque, sem sobra
assert.deepStrictEqual(
  defesas(base({ atk: [a(6000)], counters: [2000, 1000] }), 0).map((d) => d.total), [0, 2000]);

// mesmo perdendo depois, o oponente não entrega o jogo se pode segurar o ataque
assert.strictEqual(responder(base({ atk: [a(5000), a(9000)], counters: [1000] }), 0).total, 1000);

// a carta de Life entra na mão como counter e vale contra o ataque seguinte
const comprou = atacar(base({ life: 2, atk: [a(5000, { da: true }), a(5000)] }), 0, livre);
assert.deepStrictEqual(comprou.counters, [2000, 2000]);
assert(!vence(comprou));

// DON!! devolvido volta ao estoque
const com1 = mudarDon(PUZZLES[0].estado, 0, 1);
assert.strictEqual(recolher(com1).don, PUZZLES[0].estado.don);

for (const p of PUZZLES) assert(p.estado.don <= 10, `mais de 10 DON!!: ${p.titulo}`);
for (const p of PUZZLES) assert(p.estado.counters.every((c) => c === 2000), `não é o pior caso: ${p.titulo}`);
for (const p of PUZZLES) assert(vence(p.estado), `sem solução: ${p.titulo}`);
console.log('ok');
