// Validador de desafios: node validar.js [numeros...]   (sem argumentos, valida todos)
// Testa todas as jogadas possíveis, "atacante + quantos DON!! antes de atacar", contra todas as defesas.
const S = require('./solver');
const PUZZLES = require('./puzzles');

const memo = new Map();
const anexar = (s, i, k) => (k ? anexar(S.anexarDon(s, i), i, k - 1) : s);
const jogadas = (s) => s.atk.flatMap((a, i) =>
  a.rested || a.pode === false ? [] : Array.from({ length: s.don + 1 }, (_, k) => ({ i, k })));
const vencedora = (s, { i, k }) => {
  const t = anexar(s, i, k);
  return S.defesas(t, i).every((d) => temLethal(S.atacar(t, i, d)));
};
// Busca independente da S.vence (que anexa 1 DON!! por vez): as duas precisam concordar.
function temLethal(s) {
  if (s.venceu) return true;
  const chave = JSON.stringify(s);
  if (!memo.has(chave)) memo.set(chave, jogadas(s).some((j) => vencedora(s, j)));
  return memo.get(chave);
}

// Todas as linhas vencedoras com o oponente respondendo como no jogo.
function linhas(s) {
  if (s.venceu) return [[]];
  return jogadas(s).filter((j) => vencedora(s, j)).flatMap((j) => {
    const t = anexar(s, j.i, j.k);
    const resto = linhas(S.atacar(t, j.i, S.responder(t, j.i)));
    return resto.map((l) => [`${s.atk[j.i].nome}+${j.k}`, ...l]);
  });
}

const minimoDon = (e) => {
  let d = 0;
  while (d <= 10 && !temLethal({ ...e, don: d })) d++;
  return d;
};

function validar(e) {
  const erros = [];
  const avisos = [];
  const ok = temLethal(e);
  if (ok !== S.vence(e)) erros.push('solver do jogo e validador discordam');
  if (!ok) return { erros: [...erros, 'sem solução'], avisos, aberturas: 0, total: 0, solucoes: [] };
  if (e.don > 10) erros.push('mais de 10 DON!!');
  const min = minimoDon(e);
  if (min < e.don) avisos.push(`sobra DON!!: resolve com ${min}`);
  const sobrando = e.atk.filter((_, i) => i && temLethal({ ...e, atk: e.atk.filter((__, j) => j !== i) }));
  if (sobrando.length) avisos.push(`atacantes desnecessários: ${sobrando.map((a) => a.nome).join(', ')}`);
  const todas = jogadas(e);
  return {
    erros,
    avisos,
    aberturas: todas.filter((j) => vencedora(e, j)).length,
    total: todas.length,
    solucoes: linhas(e),
  };
}

if (require.main === module) {
  const pedidos = process.argv.slice(2).map(Number);
  let falhou = false;
  PUZZLES.forEach((p, n) => {
    if (pedidos.length && !pedidos.includes(n + 1)) return;
    memo.clear();
    const r = validar(p.estado);
    falhou ||= r.erros.length > 0;
    console.log(`\n${p.titulo}: ${r.erros.length ? 'FALHOU' : r.avisos.length ? 'AVISO' : 'OK'}`);
    for (const m of [...r.erros, ...r.avisos]) console.log(`  ! ${m}`);
    console.log(`  aberturas vencedoras: ${r.aberturas}/${r.total}; linhas vencedoras: ${r.solucoes.length}`);
    for (const l of r.solucoes.slice(0, 3)) console.log(`    ${l.join(' > ')}`);
  });
  process.exitCode = falhou ? 1 : 0;
}

module.exports = { validar };
