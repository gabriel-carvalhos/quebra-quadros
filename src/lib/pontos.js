// Pontos por tentativa (1ª, 2ª, 3ª). Depois disso, 0.
export const PONTOS_CACA = [30, 20, 10];
export const PONTOS_PERGUNTA = [20, 10, 5];
export const MAX_ERROS_CACA = 3;
// Completar a frase (dia 3): 3 tentativas; 30, 20 ou 10 pontos conforme a tentativa em que acertar.
export const PONTOS_FRASE = [30, 20, 10];
export const MAX_TENTATIVAS_FRASE = 3;

export const PLACAR_INICIAL = { pontos: 0, sequencia: 0, passos: 0, deCara: 0 };

/**
 * Calcula o placar depois de concluir um desafio (caça ao detalhe ou pergunta).
 * `tentativas` = quantas tentativas foram usadas até acertar (1 = acertou de primeira).
 * Acertar de primeira também aumenta a sequência 🔥, que dá bônus (+5 por acerto seguido, até +20).
 */
export function pontuar(placar, tentativas, tabela) {
  const deCara = tentativas === 1;
  const sequencia = deCara ? placar.sequencia + 1 : 0;
  const bonus = deCara ? Math.min(sequencia - 1, 4) * 5 : 0;
  const ganho = (tabela[tentativas - 1] ?? 0) + bonus;
  return {
    ganho,
    placar: {
      pontos: placar.pontos + ganho,
      sequencia,
      passos: placar.passos + 1,
      deCara: placar.deCara + (deCara ? 1 : 0),
    },
  };
}

/** 3 estrelas: 80%+ de acertos de primeira; 2 estrelas: 50%+; senão 1. */
export function estrelas({ passos, deCara }) {
  const taxa = passos ? deCara / passos : 0;
  return taxa >= 0.8 ? 3 : taxa >= 0.5 ? 2 : 1;
}
