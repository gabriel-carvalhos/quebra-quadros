import Obra from "./Obra";
import Botao from "./Botao";

/** Dia 3, passo 1: mostra a obra para o jogador observar antes de ver a frase. */
export default function EtapaObra({ quadros, aoContinuar }) {
  return (
    <>
      <p className="mt-3 opacity-80">👀 Observe a obra com atenção. Em seguida, você vai completar uma frase que a interpreta.</p>
      <div className="mt-3"><Obra quadros={quadros} /></div>
      <Botao onClick={aoContinuar}>Ver a frase</Botao>
    </>
  );
}
