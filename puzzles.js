const atk = (nome, p, extra = {}) => ({ nome, p, rested: false, pode: true, ...extra });
// A mão do oponente é oculta. `mao(n)` é o pior caso (n counters de 2000); alguns desafios
// têm a mão real listada, com 0 e 1000, para o jogador descobrir jogando.
const mao = (n) => Array(n).fill(2000);
const puzzle = (titulo, dica, e) => ({
  titulo,
  dica,
  estado: { leader: 5000, don: 0, blockers: [], counters: [], venceu: false, ...e },
});

// '6d' = 6000 com Double Attack; '5u' = 5000 Unblockable. O primeiro é o Leader.
const gerado = (titulo, dica, leader, life, don, blockers, cartas, atks, donOp = 0) =>
  puzzle(titulo, dica, {
    leader, life, don, blockers: blockers.map((p) => ({ p })), counters: Array.isArray(cartas) ? cartas : mao(cartas),
    // a chave só existe quando há evento, para não invalidar o progresso salvo dos outros
    ...(donOp ? { donOp } : {}),
    atk: atks.map((c, i) => {
      const extra = c.endsWith('d') ? { da: true } : c.endsWith('u') ? { unb: true } : {};
      const tag = extra.da ? ' (Double Attack)' : extra.unb ? ' (Unblockable)' : '';
      return atk((i ? 'Character ' + 'ABCD'[i - 1] : 'Leader') + tag, parseInt(c, 10) * 1000, extra);
    }),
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
  gerado('6. Cerco total', 'Double Attack também entrega 2 cartas de uma vez.', 5000, 1, 3, [], 1, ['6', '3', '6d', '3']),
  gerado('7. Pressão dupla', 'Double Attack também entrega 2 cartas de uma vez.', 5000, 2, 4, [], 1, ['5', '6d', '6']),
  gerado('8. Muralha', 'Há um blocker no caminho. Double Attack também entrega 2 cartas de uma vez.', 5000, 0, 7, [5000], 3, ['5', '5', '2d', '4']),
  gerado('9. Conta apertada', 'O Leader dele tem 6000. São 2 blockers: decida quem eles vão parar. Escolha a hora do Unblockable.', 6000, 1, 6, [5000,1000], 1, ['6', '5u', '7u', '4']),
  gerado('10. Isca', 'São 2 blockers: decida quem eles vão parar. Escolha a hora do Unblockable.', 5000, 1, 6, [6000,3000], 0, ['5', '4u', '7', '2']),
  gerado('11. Tudo ou nada', 'Todo atacante conta: não desperdice nenhum. Pense em qual ataque você quer ver bloqueado. Cuidado: Double Attack entrega 2 cartas de uma vez.', 5000, 1, 10, [3000], 2, ['6', '4d', '4', '4d']),
  gerado('12. Yonko', 'Há um blocker no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 2, 5, [4000], 3, ['5', '5', '7d', '6d', '7d']),
  gerado('13. Miragem', 'Descubra o que ele realmente tem na mão.', 6000, 1, 8, [4000,6000], [0,0,0,0], ['5', '7d', '6', '4d']),
  gerado('14. Blefe', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 5, [5000,5000], 1, ['5', '5u', '4d', '5', '5d'], 1),
  gerado('15. Imperador', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 6, [6000,4000], 1, ['6', '7', '5u', '3d', '5'], 1),
  gerado('16. Ratoeira', 'Descubra o que ele realmente tem na mão.', 5000, 2, 10, [5000], [0,0,0], ['5', '4d', '4', '3u']),
  gerado('17. All-in', 'Descubra o que ele realmente tem na mão.', 5000, 2, 6, [], [0,1000,1000,2000], ['6', '4d', '6u', '7', '3']),
  gerado('18. Sangue frio', 'Descubra o que ele realmente tem na mão.', 5000, 2, 4, [5000], [0,0,0,0], ['5', '4', '6', '3', '6d']),
  gerado('19. Cara ou coroa', 'Descubra o que ele realmente tem na mão.', 5000, 1, 4, [5000,3000], [0,0,1000,1000], ['6', '5', '7', '3u', '6']),
  gerado('20. Isca de evento', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 2, 10, [], 3, ['5', '6d', '7u', '6d'], 2),
  gerado('21. Fortaleza', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 2, 5, [6000,5000], 0, ['6', '5d', '6', '4d', '6']),
  gerado('22. Ordem certa', 'Todo atacante conta: não desperdice nenhum. Pense em qual ataque você quer ver bloqueado. Cuidado: Double Attack entrega 2 cartas de uma vez.', 6000, 1, 7, [3000], 1, ['6', '5', '7d', '3d']),
  gerado('23. Haki', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 1, 6, [3000,5000], 1, ['6', '4d', '5u', '4', '3']),
  gerado('24. Respira fundo', 'Descubra o que ele realmente tem na mão.', 5000, 1, 10, [5000,5000], [0,1000], ['5', '7d', '5', '3']),
  gerado('25. Resposta armada', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 7, [3000], 2, ['6', '6', '6', '5', '4d'], 2),
  gerado('26. Armadilha', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 7, [4000], 2, ['5', '3d', '6u', '3', '6d'], 2),
  gerado('27. Duas respostas', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 2, 6, [3000], 1, ['6', '5', '7', '7', '6d'], 1),
  gerado('28. Leader reforçado', 'Todo atacante conta: não desperdice nenhum. Pense em qual ataque você quer ver bloqueado. Cuidado: Double Attack entrega 2 cartas de uma vez. Escolha a hora do Unblockable.', 6000, 2, 7, [5000], 0, ['6', '5u', '5d', '6u']),
  gerado('29. Linha fina', 'O Leader dele tem 6000.', 6000, 2, 9, [], 1, ['6', '4', '4', '7']),
  gerado('30. Última cartada', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 1, 10, [6000,5000], 1, ['5', '7', '4u', '4']),
  gerado('31. Duas paredes', 'Todo atacante conta: não desperdice nenhum. Pense em qual ataque você quer ver bloqueado. Cuidado: Double Attack entrega 2 cartas de uma vez.', 6000, 1, 6, [5000], 1, ['5', '7', '5', '5d']),
  gerado('32. Lethabel', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 7, [3000,3000], 1, ['5', '7', '3d', '4u', '5'], 2),
  gerado('33. Sem sobras', 'Há um blocker no caminho. Escolha a hora do Unblockable.', 5000, 1, 10, [5000], 1, ['5', '2', '6u']),
  gerado('34. Cerco reforçado', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 1, 6, [6000,5000], 1, ['5', '3', '3', '5u', '5']),
  gerado('35. Tempestade', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 1, 10, [3000,5000], 1, ['5', '6d', '7d', '6']),
  gerado('36. Fumaça', 'Descubra o que ele realmente tem na mão.', 5000, 2, 4, [6000,3000], [0,0,0], ['6', '7u', '3d', '5u', '5']),
  gerado('37. Olho no olho', 'Descubra o que ele realmente tem na mão.', 5000, 3, 4, [6000], [0,1000], ['6', '7', '7d', '7d', '7']),
  gerado('38. Xeque duplo', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 2, 5, [5000,5000], 0, ['6', '5d', '4u', '6', '5d']),
  gerado('39. Gear final', 'Todo atacante conta: não desperdice nenhum. São 2 blockers: decida quem eles vão parar. Cuidado: Double Attack entrega 2 cartas de uma vez. Escolha a hora do Unblockable.', 5000, 1, 8, [5000,5000], 1, ['6', '5u', '6', '5d']),
  gerado('40. Rei do lethal', 'São 2 blockers no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 2, 5, [6000,6000], 0, ['6', '4', '7u', '5d', '6']),
  gerado('41. Último DON!!', 'Todo atacante conta: não desperdice nenhum. Pense em qual ataque você quer ver bloqueado. Escolha a hora do Unblockable.', 5000, 2, 5, [3000], 0, ['6', '3u', '5u', '5', '4']),
  gerado('42. Mana aberta', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 9, [4000], 2, ['6', '6', '5', '4u'], 1),
  gerado('43. Xeque', 'Todo atacante conta: não desperdice nenhum. Pense em qual ataque você quer ver bloqueado. Cuidado: Double Attack entrega 2 cartas de uma vez. Escolha a hora do Unblockable.', 5000, 1, 8, [6000], 2, ['5', '5u', '4d', '6d']),
  gerado('44. Contra-ataque', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 3, 9, [], 1, ['6', '7', '6d', '7'], 1),
  gerado('45. Novo Mundo', 'Há um blocker no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 2, 10, [4000], 1, ['6', '4d', '4d', '4u']),
  gerado('46. Seque o DON!!', 'O oponente tem DON!! ativo. Faça ele gastar antes do golpe final.', 5000, 1, 6, [4000,5000], 1, ['6', '6d', '4', '5u', '4d'], 2),
  gerado('47. Sem margem', 'Há um blocker no caminho. Planeje a ordem antes de gastar o primeiro DON!!.', 5000, 2, 9, [5000], 2, ['5', '5d', '7d', '6d']),
  gerado('48. Aposta', 'Descubra o que ele realmente tem na mão.', 5000, 1, 9, [3000,3000], [0,0,1000], ['5', '3', '4u', '5']),
  gerado('49. Poker face', 'Descubra o que ele realmente tem na mão.', 5000, 3, 9, [6000], [0,0,0], ['6', '5u', '5d', '6d']),
  gerado('50. Mão cheia', 'Todo atacante conta: não desperdice nenhum. Cuidado: Double Attack entrega 2 cartas de uma vez. Escolha a hora do Unblockable.', 5000, 3, 7, [], 0, ['6', '5', '4u', '4d']),
];

// Desafio diário: o próximo libera às 23:59 (hora local).
// INICIO é 9 dias antes do lançamento (28/12/2026), que assim já abre com 10 desafios.
const INICIO = Date.UTC(2026, 11, 19);
function numeroDoDia(agora) {
  const d = new Date(agora.getTime() + 60000);
  return Math.max(1, (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - INICIO) / 86400000 + 1);
}
// ponytail: depois do último a lista se repete; gerar mais puzzles quando isso incomodar.
const puzzleDoDia = (n) => PUZZLES[(n - 1) % PUZZLES.length];

if (typeof module !== 'undefined') module.exports = Object.assign(PUZZLES, { numeroDoDia, puzzleDoDia, INICIO });
