import { useMemo, useState } from "react";
import { TIPOS } from "../lib/tipos";
import { ROTULO_ETAPA } from "../lib/mecanicas";
import { urlImagem } from "../lib/imagens";
import { embaralhar } from "../lib/embaralhar";
import { montarRodadas } from "../lib/rodadas";
import { PLACAR_INICIAL, pontuar } from "../lib/pontos";
import EtapaOrdem from "./EtapaOrdem";
import EtapaCaca from "./EtapaCaca";
import EtapaPergunta from "./EtapaPergunta";
import EtapaObra from "./EtapaObra";
import EtapaFrase from "./EtapaFrase";
import TelaParabens from "./TelaParabens";
import TelaFim from "./TelaFim";
import Placar from "./Placar";

// Etapas de uma obra:
//   "ordem" (tirinha) → "perguntas"            (dia 1)
//   "caca" (charge/meme com "caca") → "perguntas"   (dia 2)
//   "obra" → "frase"                           (dia 3)
// seguidas de "parabens" e, ao fim da trilha, "fim". No dia misto (dia 4) cada obra traz a sua "mecanica".
const etapaInicial = (item) => {
  if (item.mecanica === "frase") return "obra";
  if (item.quadros.length > 1) return "ordem";
  return item.caca && urlImagem(item.quadros[0].imagem) ? "caca" : "perguntas";
};

/** Prepara as obras da partida: trilhas comuns seguem a ordem do arquivo; as outras são sorteadas. */
const preparar = (trilha) => {
  if (trilha.modo === "completar") {
    return embaralhar(trilha.itens).slice(0, trilha.quantidade ?? undefined).map((it) => ({ ...it, mecanica: "frase" }));
  }
  if (trilha.modo === "misto") return montarRodadas(trilha.itens, trilha.quantidade);
  return trilha.itens;
};

export default function Jogo(props) {
  if (!props.trilha.itens.length) {
    return (
      <>
        <button onClick={props.aoSair} className="min-h-11 cursor-pointer text-sm underline opacity-70">← Trilhas</button>
        <p className="mt-6 text-center opacity-70">Esta trilha ainda não tem obras disponíveis.</p>
      </>
    );
  }
  return <JogoDaTrilha {...props} />;
}

function JogoDaTrilha({ trilha, aoSair }) {
  const sorteada = trilha.modo === "completar" || trilha.modo === "misto";
  const [itens, setItens] = useState(() => preparar(trilha));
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
    const novos = sorteada ? preparar(trilha) : itens; // trilhas sorteadas ganham uma nova partida aleatória
    setItens(novos);
    setIndice(0);
    setRodada((r) => r + 1);
    setEtapa(etapaInicial(novos[0]));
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
          {trilha.modo === "misto" && ROTULO_ETAPA[etapa] && (
            <p className="mt-1.5 inline-block rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
              {ROTULO_ETAPA[etapa]}
            </p>
          )}
        </header>
      )}

      {etapa === "ordem" && <EtapaOrdem key={rodada} quadros={quadros} aoAcertar={() => setEtapa("perguntas")} />}
      {etapa === "caca" && (
        <EtapaCaca key={rodada} quadro={quadros[0]} caca={item.caca} registrar={registrar} aoConcluir={() => setEtapa("perguntas")} />
      )}
      {etapa === "perguntas" && (
        <EtapaPergunta key={rodada} quadros={quadros} perguntas={item.perguntas} registrar={registrar} aoProxima={() => setEtapa("parabens")} />
      )}
      {etapa === "obra" && <EtapaObra key={rodada} quadros={quadros} aoContinuar={() => setEtapa("frase")} />}
      {etapa === "frase" && (
        <EtapaFrase key={rodada} quadros={quadros} frase={item.frase} registrar={registrar} aoConcluir={() => setEtapa("parabens")} />
      )}
      {etapa === "parabens" && <TelaParabens titulo={item.titulo} tipo={tipo} ultimo={ehUltimo} aoContinuar={avancar} />}
      {etapa === "fim" && <TelaFim trilha={trilha} total={total} placar={placar} aoReiniciar={reiniciar} aoEscolherTrilha={aoSair} />}
    </>
  );
}
