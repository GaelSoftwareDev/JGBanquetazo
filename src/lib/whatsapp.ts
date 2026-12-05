/** Enlace wa.me con el texto codificado; el número viene validado por el esquema (52 + 10 dígitos). */
export function enlaceWhatsApp(numero: string, texto: string): string {
  if (!/^52\d{10}$/.test(numero)) throw new Error(`Número de WhatsApp inválido: ${numero}`);
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
}

/**
 * Destino de una zona: su enlace propio (https:// o whatsapp:<mensaje>) o, si no tiene,
 * el WhatsApp del comercio con un mensaje que nombra el producto y el catálogo.
 */
export function destinoZona(
  zona: { titulo: string; enlace?: string | undefined },
  whatsappComercio: string | undefined,
  catalogo: string,
): string {
  if (zona.enlace?.startsWith('https://')) return zona.enlace;
  const texto = zona.enlace?.startsWith('whatsapp:')
    ? zona.enlace.slice('whatsapp:'.length)
    : `Hola, vi "${zona.titulo}" en el ${catalogo} y me interesa.`;
  if (!whatsappComercio) throw new Error(`La zona "${zona.titulo}" necesita el WhatsApp de su comercio`);
  return enlaceWhatsApp(whatsappComercio, texto);
}
