/**
 * Move a peça `id` para `destino` ("slot-N" ou "banco").
 * Se o espaço de destino já tiver uma peça, as duas trocam de lugar.
 */
export function mover(espacos, id, destino) {
  const e = [...espacos];
  const origem = e.indexOf(id);
  if (destino === "banco") {
    if (origem >= 0) e[origem] = null;
    return e;
  }
  const i = Number(destino.slice(5)); // "slot-3" -> 3
  if (origem === i) return e;
  const ocupante = e[i];
  e[i] = id;
  if (origem >= 0) e[origem] = ocupante;
  return e;
}
