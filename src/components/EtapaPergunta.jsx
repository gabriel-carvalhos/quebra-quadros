import { useState } from "react";
import { embaralhar } from "../lib/embaralhar";
import { PONTOS_PERGUNTA } from "../lib/pontos";
import Quadro from "./Quadro";
import Mensagem from "./Mensagem";
import Botao from "./Botao";

/** Uma pergunta de múltipla escolha. Reinicia sozinha quando a `key` muda. */
function Pergunta({ pergunta, ultima, registrar, aoAvancar }) {
  const [erradas, setErradas] = useState([]);
  const [ganho, setGanho] = useState(null); // null = ainda não acertou
  // as opções são embaralhadas, a menos que a pergunta peça "ordemFixa": true
  const [opcoes] = useState(() => (pergunta.ordemFixa ? pergunta.opcoes : embaralhar(pergunta.opcoes)));
  const acertou = ganho !== null;

  const escolher = (o) => {
    if (o === pergunta.correta) setGanho(registrar(erradas.length + 1, PONTOS_PERGUNTA));
    else setErradas([...erradas, o]);
  };

  return (
    <>
      <p className="mt-3 font-medium">{pergunta.enunciado}</p>

      <div className="mt-3 grid gap-2">
        {opcoes.map((o) => (
          <Botao
            key={o}
            variante={erradas.includes(o) ? "erro" : acertou && o === pergunta.correta ? "certo" : "opcao"}
            disabled={acertou || erradas.includes(o)}
            onClick={() => escolher(o)}
          >
            {o}
          </Botao>
        ))}
      </div>

      {erradas.length > 0 && !acertou && <Mensagem tipo="ruim">❌ Não foi esse. Tente outra opção.</Mensagem>}
      {acertou && (
        <>
          <Mensagem tipo="bom">✅ Correto! {ganho > 0 && <b>+{ganho} pts</b>} {pergunta.explicacao}</Mensagem>
          <Botao onClick={aoAvancar}>{ultima ? "Concluir" : "Próxima pergunta"}</Botao>
        </>
      )}
    </>
  );
}

/** Perguntas do item (tirinha, charge ou meme), uma de cada vez. */
export default function EtapaPergunta({ quadros, perguntas, registrar, aoProxima }) {
  const [n, setN] = useState(0);
  const ultima = n === perguntas.length - 1;
  const unico = quadros.length === 1; // charge/meme: imagem única, centralizada

  return (
    <>
      <div className={`flex gap-1.5 overflow-x-auto ${unico ? "justify-center" : ""}`}>
        {quadros.map((q, i) => <Quadro key={i} quadro={q} className={unico ? "max-w-md" : ""} />)}
      </div>

      {perguntas.length > 1 && (
        <p className="mt-3 text-sm opacity-60">Pergunta {n + 1} de {perguntas.length}</p>
      )}

      <Pergunta
        key={n}
        pergunta={perguntas[n]}
        ultima={ultima}
        registrar={registrar}
        aoAvancar={() => (ultima ? aoProxima() : setN(n + 1))}
      />
    </>
  );
}