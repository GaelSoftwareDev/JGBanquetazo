/** Utilidades puras del visor (probadas en tests/utilidades.test.ts). */

/** Página pedida en `?p=n`; null si falta o no es un entero entre 1 y total. */
export function paginaDeUrl(busqueda: string, total: number): number | null {
  const valor = new URLSearchParams(busqueda).get('p');
  if (valor === null || !/^\d+$/.test(valor)) return null;
  const n = Number(valor);
  return n >= 1 && n <= total ? n : null;
}

/** La misma URL apuntando a la página n (la 1 es la portada: sin parámetro). Conserva otros parámetros y quita el #. */
export function urlDePagina(href: string, n: number): string {
  const url = new URL(href);
  if (n <= 1) url.searchParams.delete('p');
  else url.searchParams.set('p', String(n));
  url.hash = '';
  return url.toString();
}

/** Nivel de la lupa con el que las hojas llenan el alto disponible, en pasos de 0.5 entre 1 y 4. */
export function nivelAjustado(anchoDisponible: number, altoDisponible: number, hojas: number, proporcion: number): number {
  const nivel = (altoDisponible * proporcion * hojas) / anchoDisponible;
  return Math.min(4, Math.max(1, Math.floor(nivel * 2) / 2));
}
