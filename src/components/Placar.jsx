/** Pontos e sequência de acertos de primeira, exibidos no cabeçalho do jogo. */
export default function Placar({ placar }) {
  return (
    <div className="flex items-center gap-3 text-sm font-semibold" aria-live="polite">
      <span>⭐ {placar.pontos} pts</span>
      {placar.sequencia >= 2 && (
        <span className="text-orange-600 dark:text-orange-400">🔥 x{placar.sequencia}</span>
      )}
    </div>
  );
}