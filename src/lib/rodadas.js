import { embaralhar } from "./embaralhar";

/**
 * Mecânicas (as dos dias anteriores) que servem para uma obra:
 * - "ordem": tirinhas com vários quadros (dia 1: ordenar os quadros e responder);
 * - "caca": charges e memes de imagem única (dia 2: apontar o detalhe e responder);
 * - "frase": qualquer obra que tenha frase cadastrada (dia 3: observar e completar a frase).
 */
export function mecanicasDaObra(item) {
  const m = [item.quadros.length > 1 ? "ordem" : "caca"];
  if (item.frase) m.push("frase");
  return m;
}

/**
 * Monta as rodadas do dia misto: cada obra aparece no máximo uma vez, com a mecânica sorteada.
 * As mecânicas se revezam (para o dia ficar variado) e, no fim, a ordem das rodadas é embaralhada.
 * `quantidade` limita o total de rodadas (padrão: o máximo possível).
 */
export function montarRodadas(itens, quantidade) {
  const candidatos = { ordem: [], caca: [], frase: [] };
  itens.forEach((it) => mecanicasDaObra(it).forEach((m) => candidatos[m].push(it)));
  Object.keys(candidatos).forEach((m) => { candidatos[m] = embaralhar(candidatos[m]); });

  const ciclo = embaralhar(Object.keys(candidatos).filter((m) => candidatos[m].length));
  const alvo = Math.min(quantidade ?? itens.length, itens.length);
  const usados = new Set();
  const rodadas = [];
  let vez = 0;
  let semProgresso = 0;

  while (rodadas.length < alvo && semProgresso < ciclo.length) {
    const m = ciclo[vez++ % ciclo.length];
    const item = candidatos[m].find((it) => !usados.has(it.id));
    if (!item) { semProgresso++; continue; }
    semProgresso = 0;
    usados.add(item.id);
    rodadas.push({ ...item, mecanica: m });
  }
  return embaralhar(rodadas);
}
