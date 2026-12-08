import { useRef, useState } from "react";
import { urlImagem } from "../lib/imagens";
import { MAX_ERROS_CACA, PONTOS_CACA } from "../lib/pontos";
import Mensagem from "./Mensagem";
import Botao from "./Botao";

const RAIO_PADRAO = 12; // em % da largura da imagem
// Abra o jogo com ?marcar na URL para descobrir as coordenadas (x, y) de um ponto da imagem.
const MODO_MARCAR = typeof window !== "undefined" && new URLSearchParams(window.location.search).has("marcar");

/** Círculo posicionado por % sobre a imagem (raio em % da largura). */
const Circulo = ({ x, y, raio, className }) => (
  <span
    className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${className}`}
    style={{ left: `${x}%`, top: `${y}%`, width: `${raio * 2}%`, aspectRatio: "1" }}
  />
);

/** Caça ao detalhe: o jogador toca no ponto da imagem que revela a ironia, o humor ou a crítica. */
export default function EtapaCaca({ quadro, caca, registrar, aoConcluir }) {
  const ref = useRef(null);
  const raio = caca.raio ?? RAIO_PADRAO;
  const [erros, setErros] = useState([]);   // toques errados: { x, y } em %
  const [pista, setPista] = useState("");
  const [fim, setFim] = useState(null);     // null | { acertou, ganho }
  const [marca, setMarca] = useState(null); // só no modo ?marcar

  const concluir = (acertou, tentativas) => setFim({ acertou, ganho: registrar(tentativas, PONTOS_CACA) });

  const tocar = (e) => {
    const r = ref.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 100;
    const y = ((e.clientY - r.top) / r.height) * 100;
    if (MODO_MARCAR) return setMarca({ x: Math.round(x), y: Math.round(y) });
    if (fim) return;

    // distância até o alvo mais próximo, em % da largura
    const dist = Math.min(...caca.alvos.map((a) =>
      (Math.hypot(((x - a.x) / 100) * r.width, ((y - a.y) / 100) * r.height) / r.width) * 100));
    const tentativa = erros.length + 1;

    if (dist <= raio) return concluir(true, tentativa);
    setErros([...erros, { x, y }]);
    if (tentativa >= MAX_ERROS_CACA) return concluir(false, tentativa + 1); // revela a resposta, 0 pontos
    setPista(dist <= raio * 2 ? "🔥 Quente!" : dist <= raio * 3.5 ? "🌤️ Morno…" : "❄️ Frio!");
  };

  const restantes = MAX_ERROS_CACA - erros.length;

  return (
    <>
      <p className="mt-3 font-medium">
        🔎 {caca.enunciado ?? "Toque no ponto da imagem que revela a graça ou a crítica."}
      </p>

      <div
        ref={ref}
        onClick={tocar}
        style={{ touchAction: "manipulation" }}
        className="relative mx-auto mt-3 max-w-md cursor-crosshair select-none overflow-hidden rounded-lg border border-slate-300 bg-white dark:border-slate-700 dark:bg-slate-800"
      >
        <img src={urlImagem(quadro.imagem)} alt={quadro.texto || ""} draggable={false} className="block w-full" />
        {erros.map((p, i) => <Circulo key={i} x={p.x} y={p.y} raio={2.5} className="bg-red-500/70" />)}
        {fim && caca.alvos.map((a, i) => (
          <Circulo key={i} x={a.x} y={a.y} raio={raio}
            className={fim.acertou ? "border-4 border-green-500 bg-green-500/20" : "animate-pulse border-4 border-amber-400 bg-amber-400/20"} />
        ))}
        {MODO_MARCAR && marca && <Circulo x={marca.x} y={marca.y} raio={raio} className="border-2 border-sky-500 bg-sky-500/20" />}
      </div>

      {MODO_MARCAR && (
        <Mensagem tipo="bom">
          Modo marcar: toque na imagem e copie{" "}
          <code>{marca ? `{ "x": ${marca.x}, "y": ${marca.y} }` : "as coordenadas aqui"}</code> para o campo "alvos".
        </Mensagem>
      )}

      {!fim && !MODO_MARCAR && erros.length > 0 && (
        <Mensagem tipo="ruim">
          {pista} Ainda {restantes === 1 ? "resta 1 tentativa" : `restam ${restantes} tentativas`}.
          {caca.dica && <> Dica: {caca.dica}</>}
        </Mensagem>
      )}
      {fim?.acertou && (
        <Mensagem tipo="bom">🎯 Achou! {fim.ganho > 0 && <b>+{fim.ganho} pts</b>} {caca.explicacao}</Mensagem>
      )}
      {fim && !fim.acertou && (
        <Mensagem tipo="ruim">Era aqui! Marcamos a área na imagem. {caca.explicacao}</Mensagem>
      )}

      {fim || MODO_MARCAR ? (
        <Botao onClick={aoConcluir}>Continuar</Botao>
      ) : (
        <Botao variante="opcao" className="mt-3 w-full" onClick={() => concluir(false, MAX_ERROS_CACA + 1)}>
          Pular desafio (0 pts)
        </Botao>
      )}
    </>
  );
}