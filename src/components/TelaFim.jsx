import { estrelas } from "../lib/pontos";
import Botao from "./Botao";

/** Exibida quando acabam os itens da trilha, com a pontuação final. */
export default function TelaFim({ trilha, placar, aoReiniciar, aoEscolherTrilha }) {
  const total = trilha.itens.length;
  const n = estrelas(placar);
  return (
    <section className="mt-8 flex flex-col items-center rounded-2xl border border-slate-300 bg-white p-6 text-center dark:border-slate-700 dark:bg-slate-800">
      <span className="text-6xl" aria-hidden="true">🏆</span>
      <h2 className="mt-4 text-2xl font-bold">Fim da trilha!</h2>
      <p className="mt-2 opacity-80">
        Você concluiu {total === 1 ? "o único item" : `os ${total} itens`} da trilha “{trilha.titulo}”.
      </p>

      {placar.passos > 0 && (
        <div className="mt-4">
          <p className="text-3xl" aria-label={`${n} de 3 estrelas`}>{"⭐".repeat(n)}{"☆".repeat(3 - n)}</p>
          <p className="mt-1 text-xl font-bold">{placar.pontos} pontos</p>
          <p className="text-sm opacity-70">
            Acertos de primeira: {placar.deCara} de {placar.passos} desafios
          </p>
        </div>
      )}

      <Botao onClick={aoEscolherTrilha}>Escolher outra trilha</Botao>
      <Botao variante="opcao" className="mt-2 w-full" onClick={aoReiniciar}>Jogar esta trilha novamente</Botao>
    </section>
  );
}