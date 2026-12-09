import Quadro from "./Quadro";

/** Exibe a obra (tirinha com todos os quadros em ordem, ou charge/meme com imagem única). */
export default function Obra({ quadros }) {
  const unico = quadros.length === 1;
  return (
    <div className={`flex gap-1.5 overflow-x-auto ${unico ? "justify-center" : ""}`}>
      {quadros.map((q, i) => <Quadro key={i} quadro={q} className={unico ? "max-w-md" : ""} />)}
    </div>
  );
}