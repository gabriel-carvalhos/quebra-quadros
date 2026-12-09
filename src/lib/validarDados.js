import { urlImagem } from "./imagens";
import { TIPOS } from "./tipos";

/** Avisa no console (só em desenvolvimento) sobre erros comuns ao editar as trilhas. */
export function validarDados(trilhas) {
  const ids = new Set();
  if (!trilhas.length) console.warn("[trilhas] Nenhum arquivo encontrado em src/trilhas/*.json.");

  trilhas.forEach((trilha) => {
    const nome = `[trilha "${trilha.id ?? trilha.titulo}"]`;
    if (!trilha.id) console.warn(`${nome}: falta o campo "id".`);
    if (ids.has(trilha.id)) console.warn(`${nome}: "id" repetido entre trilhas.`);
    ids.add(trilha.id);

    if (trilha.modo === "completar") return validarSorteio(trilha, nome);
    if (trilha.modo === "misto") return validarMisto(trilha, nome, trilhas);
    if (!trilha.itens.length) console.warn(`${nome}: precisa de pelo menos 1 item.`);

    trilha.itens.forEach((item) => {
      const ctx = `${nome} ${item.tipo} "${item.id ?? item.titulo}"`;
      if (!TIPOS[item.tipo]) console.warn(`${ctx}: tipo desconhecido (use ${Object.keys(TIPOS).join(", ")}).`);
      if (item.tipo === "tirinha" && item.quadros.length < 2) console.warn(`${ctx}: a tirinha precisa de pelo menos 2 quadros.`);
      if (item.tipo !== "tirinha" && item.quadros.length !== 1) console.warn(`${ctx}: deve ter uma única imagem.`);
      item.quadros.forEach((q) => {
        if (!q.imagem && !q.texto) console.warn(`${ctx}: quadro sem "imagem" nem "texto".`);
        if (q.imagem && !urlImagem(q.imagem)) console.warn(`${ctx}: imagem não encontrada em assets/tirinhas: ${q.imagem}`);
      });
      if (item.caca) {
        if (item.quadros.length !== 1) console.warn(`${ctx}: "caca" só funciona em itens de imagem única (charge ou meme).`);
        if (!item.caca.alvos?.length) console.warn(`${ctx}: "caca" precisa de pelo menos 1 alvo em "alvos".`);
        item.caca.alvos?.forEach((a, i) => {
          if (!(a.x >= 0 && a.x <= 100 && a.y >= 0 && a.y <= 100)) console.warn(`${ctx}: alvo ${i + 1} deve ter x e y entre 0 e 100.`);
        });
      }
      if (!item.perguntas?.length) console.warn(`${ctx}: precisa de pelo menos 1 pergunta.`);
      item.perguntas?.forEach((p, i) => {
        if (!p.opcoes || p.opcoes.length < 2) console.warn(`${ctx}, pergunta ${i + 1}: precisa de pelo menos 2 opções.`);
        if (!p.opcoes?.includes(p.correta)) console.warn(`${ctx}, pergunta ${i + 1}: "correta" deve ser igual a uma das opções.`);
      });
    });
  });
}

/** Trilha "completar" (dia 3): as obras já são validadas nas trilhas de origem; aqui só as frases. */
function validarSorteio(trilha, nome) {
  if (!trilha.itens.length) console.warn(`${nome}: nenhuma obra com frase encontrada (confira "origem" e "frases").`);
  if (trilha.semFrase.length) {
    console.warn(`${nome}: ${trilha.semFrase.length} obra(s) sem frase em "frases" (não entram no sorteio): ${trilha.semFrase.join(", ")}`);
  }
  const existentes = new Set([...trilha.itens.map((i) => i.id), ...trilha.semFrase]);
  Object.keys(trilha.frases ?? {}).forEach((id) => {
    if (!existentes.has(id)) console.warn(`${nome}: "frases" tem o id "${id}", que não existe nas trilhas de origem.`);
  });

  trilha.itens.forEach(({ id, frase }) => {
    const ctx = `${nome} frase "${id}"`;
    const lacunasNoTexto = frase.texto.split("___").length - 1;
    if (lacunasNoTexto === 0 || lacunasNoTexto !== frase.lacunas?.length) {
      console.warn(`${ctx}: o texto tem ${lacunasNoTexto} lacuna(s) '___', mas "lacunas" tem ${frase.lacunas?.length ?? 0} trecho(s).`);
    }
    const trechos = [...(frase.lacunas ?? []), ...(frase.extras ?? [])];
    if (new Set(trechos).size !== trechos.length) console.warn(`${ctx}: há trechos repetidos entre "lacunas" e "extras".`);
  });
}

/** Trilha "misto" (dia 4): as obras e as frases já são validadas nas trilhas de origem; aqui só a configuração. */
function validarMisto(trilha, nome, trilhas) {
  if (!trilha.itens.length) console.warn(`${nome}: nenhuma obra encontrada (confira "origem").`);
  (trilha.origem ?? []).forEach((id) => {
    if (!trilhas.some((t) => t.id === id)) console.warn(`${nome}: "origem" cita a trilha "${id}", que não existe.`);
  });
  if (trilha.frasesDe && !trilhas.some((t) => t.id === trilha.frasesDe)) {
    console.warn(`${nome}: "frasesDe" cita a trilha "${trilha.frasesDe}", que não existe.`);
  }
  if (!trilha.itens.some((i) => i.frase)) {
    console.warn(`${nome}: nenhuma obra tem frase (confira "frasesDe"); a mecânica de completar frases não será sorteada.`);
  }
  if (trilha.quantidade !== undefined && !(trilha.quantidade > 0)) console.warn(`${nome}: "quantidade" deve ser um número maior que 0.`);
}
