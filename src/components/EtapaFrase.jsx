import { Fragment, useMemo, useState } from "react";
import { useArrastar } from "../hooks/useArrastar";
import { embaralhar } from "../lib/embaralhar";
import { mover } from "../lib/mover";
import { MAX_TENTATIVAS_FRASE, PONTOS_FRASE } from "../lib/pontos";
import Obra from "./Obra";
import Mensagem from "./Mensagem";
import Botao from "./Botao";

const estados = {
  neutro: "border-dashed border-slate-400 dark:border-slate-500",
  certo: "border-solid border-green-600 bg-green-500/10",
  erro: "border-solid border-red-600 bg-red-500/10",
  revelado: "border-solid border-amber-500 bg-amber-400/10",
};

const Chip = ({ texto, selecionado, bloqueado, ...rest }) => (
  <span
    className={[
      "inline-block select-none rounded-full border border-indigo-400 bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-900",
      "dark:border-indigo-500 dark:bg-indigo-950 dark:text-indigo-100",
      bloqueado ? "cursor-default" : "cursor-grab touch-none",
      selecionado ? "ring-4 ring-indigo-500" : "",
    ].join(" ")}
    {...rest}
  >
    {texto}
  </span>
);

/**
 * Dia 3, passo 2: completar a frase que interpreta a obra.
 * frase = { texto: "... ___ ... ___ ...", lacunas: ["trecho 1", "trecho 2"], extras: ["distrator"] }
 * Cada "___" do texto é uma lacuna; "lacunas" traz os trechos corretos, na ordem.
 */
export default function EtapaFrase({ quadros, frase, registrar, aoConcluir }) {
  const lacunas = frase.lacunas;
  const partes = useMemo(() => frase.texto.split("___"), [frase]);
  const trechos = useMemo(() => [...lacunas, ...(frase.extras ?? [])], [frase]); // id do trecho = posição aqui
  const [ordemBanco] = useState(() => embaralhar(trechos.map((_, i) => i)));

  const [espacos, setEspacos] = useState(() => lacunas.map(() => null));
  const [selecionado, setSelecionado] = useState(null);
  const [erros, setErros] = useState(0);         // confirmações erradas até agora
  const [erradas, setErradas] = useState(null);  // Set com as lacunas erradas da última confirmação
  const [fim, setFim] = useState(null);          // null | { acertou, ganho }

  const noBanco = ordemBanco.filter((id) => !espacos.includes(id));

  const colocar = (id, destino) => {
    if (fim || !destino) return;
    setErradas(null);
    setEspacos((prev) => mover(prev, id, destino));
  };

  // Toque (sem arrastar): seleciona o trecho; se já havia um selecionado e o toque foi em um trecho
  // que está em uma lacuna, os dois trocam de lugar.
  const aoTocar = (id) => {
    if (fim) return;
    if (selecionado === null || selecionado === id) return setSelecionado(selecionado === id ? null : id);
    const i = espacos.indexOf(id);
    if (i >= 0) { colocar(selecionado, `slot-${i}`); setSelecionado(null); }
    else setSelecionado(id);
  };

  const [drag, iniciarDrag] = useArrastar(colocar, aoTocar);

  const colocarSelecionado = (destino) => {
    if (selecionado === null || fim) return;
    colocar(selecionado, destino);
    setSelecionado(null);
  };

  const confirmar = () => {
    const erradasAgora = new Set();
    espacos.forEach((id, i) => { if (trechos[id] !== lacunas[i]) erradasAgora.add(i); });
    const tentativa = erros + 1;

    if (erradasAgora.size === 0) return setFim({ acertou: true, ganho: registrar(tentativa, PONTOS_FRASE) });
    if (tentativa >= MAX_TENTATIVAS_FRASE) {
      setEspacos(lacunas.map((_, i) => i)); // revela a frase correta (os trechos corretos têm id = posição)
      return setFim({ acertou: false, ganho: registrar(tentativa + 1, PONTOS_FRASE) }); // 0 pontos
    }
    setErros(tentativa);
    setErradas(erradasAgora);
  };

  const estadoDoEspaco = (i) => {
    if (fim) return fim.acertou ? "certo" : "revelado";
    if (erradas) return erradas.has(i) ? "erro" : "certo";
    return "neutro";
  };

  const chip = (id) => (
    <Chip
      key={id}
      texto={trechos[id]}
      bloqueado={!!fim}
      selecionado={selecionado === id}
      onPointerDown={fim ? undefined : (e) => iniciarDrag(e, id)}
      onClick={(e) => e.stopPropagation()} // o toque no trecho não deve acionar a lacuna/banco por baixo
    />
  );

  const restantes = MAX_TENTATIVAS_FRASE - erros;

  return (
    <>
      <div className="mt-3"><Obra quadros={quadros} /></div>

      <p className="mt-4 font-medium">✍️ Complete a frase arrastando (ou tocando) os trechos para as lacunas.</p>
      {!fim && <p className="text-sm opacity-60">Tentativa {erros + 1} de {MAX_TENTATIVAS_FRASE}</p>}

      <div className="mt-3 rounded-xl border border-slate-300 bg-white p-4 text-lg leading-[3.25rem] dark:border-slate-700 dark:bg-slate-800">
        {partes.map((parte, i) => (
          <Fragment key={i}>
            <span>{parte}</span>
            {i < lacunas.length && (
              <span
                data-drop={`slot-${i}`}
                onClick={() => colocarSelecionado(`slot-${i}`)}
                className={`mx-1 inline-flex min-h-11 min-w-28 items-center justify-center rounded-lg border-2 px-1 align-middle ${estados[estadoDoEspaco(i)]}`}
              >
                {espacos[i] !== null && chip(espacos[i])}
              </span>
            )}
          </Fragment>
        ))}
      </div>

      {!fim && (
        <div
          data-drop="banco"
          onClick={() => colocarSelecionado("banco")}
          className="mt-4 flex min-h-16 flex-wrap gap-2 rounded-xl border border-slate-300 bg-white p-2 dark:border-slate-700 dark:bg-slate-800"
        >
          {noBanco.length === 0 && <i className="m-auto opacity-60">Todos os trechos foram usados</i>}
          {noBanco.map(chip)}
        </div>
      )}

      {erradas && !fim && (
        <Mensagem tipo="ruim">
          ❌ A frase não está correta. {erradas.size === 1 ? "1 trecho está" : `${erradas.size} trechos estão`} no lugar errado (em vermelho).{" "}
          {restantes === 1 ? "Resta 1 tentativa." : `Restam ${restantes} tentativas.`}
        </Mensagem>
      )}
      {fim?.acertou && <Mensagem tipo="bom">✅ A frase está correta! {fim.ganho > 0 && <b>+{fim.ganho} pts</b>}</Mensagem>}
      {fim && !fim.acertou && <Mensagem tipo="ruim">As tentativas acabaram. Esta é a frase correta, com as lacunas preenchidas.</Mensagem>}

      {fim ? (
        <Botao onClick={aoConcluir}>Continuar</Botao>
      ) : (
        <Botao disabled={espacos.some((e) => e === null)} onClick={confirmar}>Confirmar</Botao>
      )}

      {drag?.moveu && (
        <div className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 opacity-90 shadow-2xl" style={{ left: drag.x, top: drag.y }}>
          <Chip texto={trechos[drag.id]} bloqueado />
        </div>
      )}
    </>
  );
}
