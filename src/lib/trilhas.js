// Carrega automaticamente todos os arquivos de src/trilhas/*.json.
// A ordem na tela de seleção segue a ordem alfabética do nome do arquivo
// (use nomes ordenáveis: dia-1.json, dia-2.json...).
const arquivos = import.meta.glob("../trilhas/*.json", { eager: true, import: "default" });

/**
 * Padroniza cada item:
 * - tirinha: usa "quadros" (lista) e o jogador precisa ordená-los;
 * - charge/meme: basta "imagem" (e "texto"), vira uma lista com 1 quadro e não tem ordenação.
 */
const normalizarItem = (item) => ({
  ...item,
  tipo: item.tipo ?? "tirinha",
  quadros: item.quadros ?? [{ imagem: item.imagem, texto: item.texto }],
});

const base = Object.entries(arquivos)
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, trilha]) => ({
    ...trilha,
    // "tirinhas" continua aceito para arquivos criados antes dos novos tipos
    itens: (trilha.itens ?? trilha.tirinhas ?? []).map(normalizarItem),
  }));

const comum = (t) => t.modo !== "completar" && t.modo !== "misto";

/**
 * Trilha "completar" (dia 3): junta as obras das trilhas de "origem" (ou de todas as anteriores)
 * e anexa a elas a frase cadastrada em "frases" (chave = id da obra). Obras sem frase ficam de fora.
 */
function montarSorteio(trilha, anteriores) {
  const fontes = trilha.origem ? base.filter((t) => trilha.origem.includes(t.id)) : anteriores.filter(comum);
  const todas = fontes.flatMap((t) => t.itens);
  const frases = trilha.frases ?? {};
  return {
    ...trilha,
    itens: todas.filter((it) => frases[it.id]).map((it) => ({ ...it, frase: frases[it.id] })),
    semFrase: todas.filter((it) => !frases[it.id]).map((it) => it.id),
  };
}

/**
 * Trilha "misto" (dia 4): reúne as obras de "origem" (ou de todas as anteriores comuns) e anexa as
 * frases da trilha "frasesDe" (ou da primeira trilha "completar" anterior). As rodadas são sorteadas
 * no início de cada partida (veja lib/rodadas.js).
 */
function montarMisto(trilha, anteriores) {
  const fontes = trilha.origem ? base.filter((t) => trilha.origem.includes(t.id)) : anteriores.filter(comum);
  const dona = trilha.frasesDe ? base.find((t) => t.id === trilha.frasesDe) : anteriores.find((t) => t.modo === "completar");
  const frases = dona?.frases ?? {};
  return {
    ...trilha,
    itens: fontes.flatMap((t) => t.itens).map((it) => (frases[it.id] ? { ...it, frase: frases[it.id] } : it)),
  };
}

export const trilhas = base.map((trilha, i) => {
  if (trilha.modo === "completar") return montarSorteio(trilha, base.slice(0, i));
  if (trilha.modo === "misto") return montarMisto(trilha, base.slice(0, i));
  return trilha;
});
