/** Enlace wa.me con el texto codificado; el número viene validado por el esquema (52 + 10 dígitos). */
export function enlaceWhatsApp(numero: string, texto?: string): string {
  if (!/^52\d{10}$/.test(numero)) throw new Error(`Número de WhatsApp inválido: ${numero}`);
  return texto ? `https://wa.me/${numero}?text=${encodeURIComponent(texto)}` : `https://wa.me/${numero}`;
}

/** "528616130062" → "861 613 0062" */
export function telefonoLegible(numero: string): string {
  const n = numero.slice(2);
  return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

/**
 * Destino de una zona: su enlace propio (https:// o whatsapp:<mensaje>) o, si no tiene,
 * el WhatsApp de la tienda con un mensaje que nombra el producto y dónde lo vio.
 */
export function destinoZona(zona: { titulo: string; sku?: string | undefined; enlace?: string | undefined }, whatsapp: string, dondeLoVio: string): string {
  if (zona.enlace?.startsWith('https://')) return zona.enlace;
  const texto = zona.enlace?.startsWith('whatsapp:')
    ? zona.enlace.slice('whatsapp:'.length)
    : `Hola, vi "${zona.titulo}"${zona.sku ? ` (SKU ${zona.sku})` : ''} en ${dondeLoVio} y me interesa.`;
  return enlaceWhatsApp(whatsapp, texto);
}

/** Mensaje prellenado de una promoción destacada. */
export function mensajePromocion(campana: string, titulo: string): string {
  return `Hola, me interesa la promoción ${campana}: ${titulo}.`;
}
