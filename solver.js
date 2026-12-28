// Regras e busca, em funções puras. Usado por index.html e test.js.
// Estado: { life, leader, don, atk: [{nome, p, pode, rested, da, unb}], blockers: [{p}], counters: [], donOp, venceu }
// counters = cartas na mão. Com donOp (DON!! ativos do oponente), cada uma também pode ser um evento.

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
  return {
    ...s,
    don: s.don - 1,
    atk: s.atk.map((a, j) => (j === i ? { ...a, p: a.p + 1000, don: (a.don || 0) + 1 } : a)),
  };
}

// Pior caso de um evento [Counter]: qualquer carta, por 1 DON!!.
const EVENTO = 4000;

// Defesas que fazem sentido contra o atacante i, da mais barata para a mais cara:
// não gastar nada, ou usar o mínimo que segura o ataque. `bloq` é o índice do blocker ou -1.
function defesas(s, i) {
  const a = s.atk[i];
  const alvos = a.unb ? [-1] : [-1, ...s.blockers.keys()];
  const maxEventos = Math.min(s.donOp || 0, s.counters.length);
  const cartas = [...s.counters].sort((x, y) => x - y);
  const lista = [];
  const vistas = new Set();
  for (let eventos = 0; eventos <= maxEventos; eventos++) {
    // os eventos saem das cartas de menor counter, o que é o melhor para ele
    const resto = cartas.slice(eventos);
    for (const bloq of alvos) {
      const base = bloq < 0 ? s.leader : s.blockers[bloq].p;
      for (let mask = 0; mask < 1 << resto.length; mask++) {
        const usados = resto.filter((_, k) => mask & (1 << k));
        if (usados.includes(0)) continue; // carta sem counter não se joga
        const total = usados.reduce((x, y) => x + y, eventos * EVENTO);
        if (total) {
          if (base + total <= a.p) continue;
          // sobra: sem o menor counter, ou sem um evento, ainda segurava
          if (usados.length && base + total - usados[0] > a.p) continue;
          if (eventos && base + total - EVENTO > a.p) continue;
        }
        const chave = `${bloq}:${eventos}:${usados}`;
        if (!vistas.has(chave)) {
          vistas.add(chave);
          lista.push({ bloq, usados, eventos, total });
        }
      }
    }
  }
  const gastas = (d) => d.eventos + d.usados.length;
  return lista.sort((x, y) => gastas(x) - gastas(y) || x.eventos - y.eventos || x.total - y.total || x.bloq - y.bloq);
}

function atacar(s, i, d) {
  const a = s.atk[i];
  const counters = d.eventos ? [...s.counters].sort((x, y) => x - y).slice(d.eventos) : [...s.counters];
  for (const v of d.usados) counters.splice(counters.indexOf(v), 1);
  const novo = {
    ...s,
    counters,
    atk: s.atk.map((x, j) => (j === i ? { ...x, rested: true } : x)),
    // blocker usado fica rested (ou é K.O.): não bloqueia de novo
    blockers: s.blockers.filter((_, j) => j !== d.bloq),
  };
  if (d.eventos) novo.donOp = s.donOp - d.eventos;
  if (d.bloq >= 0 || a.p < s.leader + d.total) return novo;
  if (s.life === 0) return { ...novo, venceu: true };
  // a carta de Life vai para a mão dele; no pior caso, é um counter de 2000 (ou um evento)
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
  return lista.find((d) => !vence(atacar(s, i, d)))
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
  module.exports = { acoes, anexarDon, defesas, atacar, vence, responder, jogadaVencedora };
}
