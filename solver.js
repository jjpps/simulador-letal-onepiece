// Regras e busca, em funções puras. Usado por index.html e test.js.
// Estado: { life, leader, don, atk: [{nome, p, pode, rested, da, unb}], blockers: [{p}], counters: [], venceu }

function acoes(s) {
  const lista = [];
  if (s.venceu) return lista;
  s.atk.forEach((a, i) => {
    if (a.rested || a.pode === false) return;
    lista.push({ tipo: 'atk', i });
    if (s.don > 0) lista.push({ tipo: 'don', i });
  });
  return lista;
}

function anexarDon(s, i) {
  return mudarDon(s, i, 1);
}

// n > 0 anexa DON!! ao atacante i; n < 0 devolve.
function mudarDon(s, i, n) {
  return {
    ...s,
    don: s.don - n,
    atk: s.atk.map((a, j) => (j === i ? { ...a, p: a.p + n * 1000, don: (a.don || 0) + n } : a)),
  };
}

// Devolve o DON!! de quem ainda não atacou: como ainda não teve efeito, pode ser redistribuído.
function recolher(s) {
  return s.atk.reduce((acc, a, i) => (a.rested || !a.don ? acc : mudarDon(acc, i, -a.don)), s);
}

// Defesas que fazem sentido contra o atacante i, da mais barata para a mais cara:
// não usar counter, ou usar o mínimo que segura o ataque. `bloq` é o índice do blocker ou -1.
function defesas(s, i) {
  const a = s.atk[i];
  const alvos = a.unb ? [-1] : [-1, ...s.blockers.keys()];
  const lista = [];
  const vistas = new Set();
  for (const bloq of alvos) {
    const base = bloq < 0 ? s.leader : s.blockers[bloq].p;
    for (let mask = 0; mask < 1 << s.counters.length; mask++) {
      const usados = s.counters.filter((_, k) => mask & (1 << k)).sort((x, y) => x - y);
      const total = usados.reduce((x, y) => x + y, 0);
      // usados[0] é o menor: se sem ele ainda segura, há counter sobrando
      if (mask && !(base + total > a.p && base + total - usados[0] <= a.p)) continue;
      const chave = `${bloq}:${usados}`;
      if (!vistas.has(chave)) {
        vistas.add(chave);
        lista.push({ bloq, usados, total });
      }
    }
  }
  return lista.sort((x, y) => x.total - y.total || x.bloq - y.bloq);
}

function atacar(s, i, d) {
  const a = s.atk[i];
  const counters = [...s.counters];
  for (const v of d.usados) counters.splice(counters.indexOf(v), 1);
  const novo = {
    ...s,
    counters,
    atk: s.atk.map((x, j) => (j === i ? { ...x, rested: true } : x)),
    // blocker usado fica rested (ou é K.O.): não bloqueia de novo
    blockers: s.blockers.filter((_, j) => j !== d.bloq),
  };
  if (d.bloq >= 0 || a.p < s.leader + d.total) return novo;
  if (s.life === 0) return { ...novo, venceu: true };
  // a carta de Life vai para a mão dele; no pior caso, é um counter de 2000
  const compradas = Math.min(s.life, a.da ? 2 : 1);
  return { ...novo, life: s.life - compradas, counters: [...counters, ...Array(compradas).fill(2000)] };
}

// Existe lethal contra qualquer defesa?
const memo = new Map();
function vence(s) {
  if (s.venceu) return true;
  const chave = JSON.stringify(s);
  if (!memo.has(chave)) {
    memo.set(chave, acoes(s).some((ac) =>
      ac.tipo === 'don'
        ? vence(anexarDon(s, ac.i))
        : defesas(s, ac.i).every((d) => vence(atacar(s, ac.i, d)))));
  }
  return memo.get(chave);
}

// Melhor resposta do oponente: a defesa mais barata que impede o lethal.
// Sem nenhuma, ainda segura o ataque se puder, em vez de perder na hora.
function responder(s, i) {
  const lista = defesas(s, i);
  return lista.find((d) => !vence(recolher(atacar(s, i, d))))
    || lista.find((d) => !atacar(s, i, d).venceu)
    || lista[0];
}

function jogadaVencedora(s) {
  return acoes(s).find((ac) =>
    ac.tipo === 'don'
      ? vence(anexarDon(s, ac.i))
      : defesas(s, ac.i).every((d) => vence(atacar(s, ac.i, d))));
}

if (typeof module !== 'undefined') {
  module.exports = { acoes, anexarDon, mudarDon, recolher, defesas, atacar, vence, responder, jogadaVencedora };
}
