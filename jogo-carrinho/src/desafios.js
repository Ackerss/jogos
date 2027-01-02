// Só observa eventos. Não altera o traçado, a física, as estrelas ou o desbloqueio.
const tarefas = [
  ['estrela', 'Pegue estrelas', 12],
  ['bicho_ok', 'Buzine para o bicho', 1],
  ['especial', 'Ache surpresas', 2],
  ['curva_ok', 'Faça as curvas', 2],
  ['alta', 'Pegue estrelas no ar', 3],
  ['baixo_ok', 'Passe por baixo', 1],
  ['bolha', 'Estoure bolhas', 4],
  ['turbo', 'Pegue um turbo', 1]
];
export function desafio(j, indice, volta) {
  const tipos = { bicho_ok:'bicho', baixo_ok:'baixo' };
  const opcoes = tarefas.filter(([k,,n]) => k === 'curva_ok' ?
    j.curvas.length >= n : j.itens.filter(i => i.tipo === (tipos[k] || k)).length >= n);
  const [tipo, titulo, meta] = opcoes[(indice + volta) % opcoes.length];
  return { tipo, titulo, meta, total: 0,
    conta(e) {
      if (this.total >= meta || !(tipo === e.t || (tipo === 'alta' && e.t === 'estrela' && e.i.tipo === 'alta'))) return false;
      this.total++;
      return true;
    }
  };
}
