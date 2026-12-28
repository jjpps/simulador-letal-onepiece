const atk = (nome, p, extra = {}) => ({ nome, p, rested: false, pode: true, ...extra });
// A mão do oponente é oculta: o lethal tem que valer no pior caso, toda carta sendo counter de 2000.
const mao = (n) => Array(n).fill(2000);
const puzzle = (titulo, dica, e) => ({
  titulo,
  dica,
  estado: { leader: 5000, don: 0, blockers: [], counters: [], venceu: false, ...e },
});

const PUZZLES = [
  puzzle('1. Contando hits', 'Life 2 pede 3 hits, e cada carta de Life que ele compra pode ser um counter.', {
    life: 2, don: 7,
    atk: [atk('Leader', 5000), atk('Character A', 5000), atk('Character B', 4000)],
  }),
  puzzle('2. Onde vai o DON!!', 'Cada DON!! muda quanto counter o oponente precisa gastar.', {
    life: 1, don: 8, counters: mao(2),
    atk: [atk('Leader', 5000), atk('Character A', 5000), atk('Character B', 3000)],
  }),
  puzzle('3. O blocker', 'Qual ataque você quer que seja bloqueado?', {
    life: 1, don: 9, blockers: [{ p: 3000 }], counters: mao(1),
    atk: [atk('Leader', 5000), atk('Character A', 6000), atk('Character B', 5000)],
  }),
  puzzle('4. Double Attack', 'Double Attack tira Life, mas não finaliza com 1 de Life.', {
    life: 2, don: 6, counters: mao(1),
    atk: [atk('Leader', 5000), atk('Character A (Double Attack)', 6000, { da: true }), atk('Character B', 4000)],
  }),
  puzzle('5. Sem defesa para tudo', 'Guarde o ataque que não pode ser bloqueado para a hora certa.', {
    life: 1, don: 8, blockers: [{ p: 5000 }], counters: mao(2),
    atk: [
      atk('Leader', 5000),
      atk('Character A (Unblockable)', 5000, { unb: true }),
      atk('Character B (Double Attack)', 6000, { da: true }),
      atk('Character C (Rush)', 4000),
    ],
  }),
];

if (typeof module !== 'undefined') module.exports = PUZZLES;
