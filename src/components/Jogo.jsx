import { useMemo, useState } from "react";
import { TIPOS } from "../lib/tipos";
import { urlImagem } from "../lib/imagens";
import { PLACAR_INICIAL, pontuar } from "../lib/pontos";
import EtapaOrdem from "./EtapaOrdem";
import EtapaCaca from "./EtapaCaca";
import EtapaPergunta from "./EtapaPergunta";
import TelaParabens from "./TelaParabens";
import TelaFim from "./TelaFim";
import Placar from "./Placar";

// etapas: "ordem" (só tirinhas) | "caca" (charge/meme com o campo "caca") | "perguntas" | "parabens" | "fim"
const etapaInicial = (item) => {
  if (item.quadros.length > 1) return "ordem";
  return item.caca && urlImagem(item.quadros[0].imagem) ? "caca" : "perguntas";
};

export default function Jogo({ trilha, aoSair }) {
  const { itens } = trilha;
  const total = itens.length;
  const [indice, setIndice] = useState(0);
  const [rodada, setRodada] = useState(0); // força reiniciar as etapas ao trocar de item
  const [etapa, setEtapa] = useState(() => etapaInicial(itens[0]));
  const [placar, setPlacar] = useState(PLACAR_INICIAL);

  const item = itens[indice];
  const tipo = TIPOS[item.tipo] ?? TIPOS.tirinha;
  const ehUltimo = indice === total - 1;
  // cada quadro recebe como id a sua posição correta (0, 1, 2...)
  const quadros = useMemo(() => item.quadros.map((q, i) => ({ ...q, id: i })), [item]);

  /** Registra um desafio concluído e devolve os pontos ganhos. */
  const registrar = (tentativas, tabela) => {
    const r = pontuar(placar, tentativas, tabela);
    setPlacar(r.placar);
    return r.ganho;
  };

  const avancar = () => {
    if (ehUltimo) return setEtapa("fim");
    setIndice(indice + 1);
    setRodada((r) => r + 1);
    setEtapa(etapaInicial(itens[indice + 1]));
  };

  const reiniciar = () => {
    setIndice(0);
    setRodada((r) => r + 1);
    setEtapa(etapaInicial(itens[0]));
    setPlacar(PLACAR_INICIAL);
  };

  return (
    <>
      {etapa !== "fim" && (
        <header className="my-3">
          <div className="flex items-center justify-between">
            <button onClick={aoSair} className="min-h-11 cursor-pointer text-sm underline opacity-70">
              ← Trilhas
            </button>
            <Placar placar={placar} />
          </div>
          <p className="text-sm opacity-60">{trilha.titulo} · {indice + 1} de {total}</p>
          <h1 className="text-xl font-bold">{tipo.emoji} {item.titulo}</h1>
          {item.credito && <p className="mt-0.5 text-xs opacity-60">Crédito: {item.credito}</p>}
        </header>
      )}

      {etapa === "ordem" && <EtapaOrdem key={rodada} quadros={quadros} aoAcertar={() => setEtapa("perguntas")} />}
      {etapa === "caca" && (
        <EtapaCaca key={rodada} quadro={quadros[0]} caca={item.caca} registrar={registrar} aoConcluir={() => setEtapa("perguntas")} />
      )}
      {etapa === "perguntas" && (
        <EtapaPergunta key={rodada} quadros={quadros} perguntas={item.perguntas} registrar={registrar} aoProxima={() => setEtapa("parabens")} />
      )}
      {etapa === "parabens" && <TelaParabens titulo={item.titulo} tipo={tipo} ultimo={ehUltimo} aoContinuar={avancar} />}
      {etapa === "fim" && <TelaFim trilha={trilha} placar={placar} aoReiniciar={reiniciar} aoEscolherTrilha={aoSair} />}
    </>
  );
}