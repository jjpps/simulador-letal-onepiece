const assert = require('assert');
const { atacar, defesas, responder, vence } = require('./solver');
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

for (const p of PUZZLES) assert(p.estado.don <= 10, `mais de 10 DON!!: ${p.titulo}`);
// evento [Counter]: +4000 por 1 DON!! do oponente, gastando a carta
const ev = base({ atk: [a(8000)], counters: [2000], donOp: 1 });
const [nada, usa] = defesas(ev, 0);
assert(nada.total === 0 && usa.eventos === 1 && usa.total === 4000);
const gastou = atacar(ev, 0, usa);
assert(gastou.donOp === 0 && gastou.counters.length === 0 && !gastou.venceu);
// sem DON!! não há evento, e o counter de 2000 não segura 8000
assert.strictEqual(defesas({ ...ev, donOp: 0 }, 0).length, 1);
// mudar o DON!! dos 30 primeiros apagaria o progresso salvo dos jogadores
assert(PUZZLES.slice(0, 10).every((p) => !('donOp' in p.estado)));

// carta sem counter nunca é gasta, e o de 1000 só serve quando basta
assert.deepStrictEqual(
  defesas(base({ atk: [a(5000)], counters: [0, 1000] }), 0).map((d) => d.usados), [[], [1000]]);
for (const p of PUZZLES) assert(p.estado.counters.every((c) => [0, 1000, 2000].includes(c)), `counter inválido: ${p.titulo}`);
for (const p of PUZZLES) assert(vence(p.estado), `sem solução: ${p.titulo}`);
assert.strictEqual(PUZZLES.length, 50);
// desafio novo às 23:59 do horário local
const { numeroDoDia } = PUZZLES;
// lançamento (28/12) abre com 10 desafios
assert.strictEqual(numeroDoDia(new Date(2026, 11, 28, 12)), 10);
assert.strictEqual(numeroDoDia(new Date(2026, 11, 28, 23, 58)), 10);
assert.strictEqual(numeroDoDia(new Date(2026, 11, 28, 23, 59)), 11);
assert.strictEqual(numeroDoDia(new Date(2027, 0, 1, 12)), 14);
console.log('ok');
