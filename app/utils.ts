export function mergeWithOverlap(prev: string, chunk: string) {
  const a = prev.trim();
  const b = chunk.trim();
  if (!a) return b;
  if (!b) return a;

  // Si el nuevo chunk ya está al final, no lo agregues
  if (a.endsWith(b)) return a;

  // Buscamos el mayor solapamiento entre el final de a y el inicio de b
  const max = Math.min(a.length, b.length);
  for (let k = max; k >= 1; k--) {
    if (a.slice(-k) === b.slice(0, k)) {
      return (a + b.slice(k)).replace(/\s+/g, " ").trim();
    }
  }

  // Sin solapamiento: agregamos con espacio
  return (a + " " + b).replace(/\s+/g, " ").trim();
}