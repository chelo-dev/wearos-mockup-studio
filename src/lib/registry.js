/** Devuelve el elemento con ese `id` o, si no existe, el primero de la lista. */
export function findById(list, id) {
  return list.find((item) => item.id === id) || list[0];
}
