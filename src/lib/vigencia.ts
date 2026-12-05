/** Fecha de hoy en Sabinas (America/Monterrey) como AAAA-MM-DD; el build corre en UTC. */
export function hoyEnSabinas(ahora = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Monterrey' }).format(ahora);
}

/** Vigente si está confirmada y hoy cae dentro de [inicio, fin], ambos inclusive. */
export function estaVigente(v: { inicio: string; fin: string; confirmada: boolean }, hoy: string): boolean {
  return v.confirmada && v.inicio <= hoy && hoy <= v.fin;
}
