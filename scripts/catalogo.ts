/**
 * Pipeline del catálogo: corre antes de `astro dev` y `astro build` (predev / prebuild).
 *
 *   content/catalogo.json          → se valida con Zod (un error detiene el build)
 *   content/fuentes/<archivos>     → se verifica que cada archivo referenciado exista
 *   public/catalogo/paginas.json   → manifiesto de páginas que lee src/pages/index.astro
 *
 * Fase 1: valida y genera el manifiesto. La conversión de PDF/imágenes a páginas WebP,
 * miniaturas y og.jpg (flujos A y B, docs/ARCHITECTURE.md §3) llega en Fase 2.
 */
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { join } from 'node:path';
import { validarCatalogo, type Catalogo } from '../src/lib/esquema.ts';
import { estaVigente, hoyEnSabinas } from '../src/lib/vigencia.ts';

const FUENTES = 'content/fuentes';
const SALIDA = 'public/catalogo';

export interface Manifiesto {
  generado: string;
  lienzo: { ancho: number; alto: number };
  paginas: { n: number; seccion: string }[];
  omitidas: { seccion: string; motivo: string }[];
}

/** Archivos que el catálogo referencia, sin repetir. */
export function archivosReferenciados(c: Catalogo): string[] {
  const lista = c.secciones.flatMap((s) => [
    ...(s.fuente.tipo === 'pdf' ? [s.fuente.archivo] : s.fuente.archivos),
    ...(s.pdfDescargable ? [s.pdfDescargable] : []),
  ]);
  if (c.revista.pdfCompleto) lista.push(c.revista.pdfCompleto);
  return [...new Set(lista)];
}

async function existe(ruta: string) {
  return access(ruta).then(
    () => true,
    () => false,
  );
}

export async function generar(raiz = '.', hoy = hoyEnSabinas()): Promise<Manifiesto> {
  const catalogo = validarCatalogo(JSON.parse(await readFile(join(raiz, 'content/catalogo.json'), 'utf8')));

  const faltantes = [];
  for (const a of archivosReferenciados(catalogo)) if (!(await existe(join(raiz, FUENTES, a)))) faltantes.push(a);
  if (faltantes.length) throw new Error(`Faltan archivos en ${FUENTES}/:\n${faltantes.map((f) => `  - ${f}`).join('\n')}`);

  const omitidas = catalogo.secciones
    .filter((s) => !estaVigente(s.vigencia, hoy))
    .map((s) => ({ seccion: s.id, motivo: s.vigencia.confirmada ? `fuera de vigencia (${s.vigencia.inicio} a ${s.vigencia.fin})` : 'vigencia sin confirmar' }));
  const vigentes = catalogo.secciones.filter((s) => estaVigente(s.vigencia, hoy));

  if (vigentes.length) {
    throw new Error(
      `Hay ${vigentes.length} sección(es) vigente(s) (${vigentes.map((s) => s.id).join(', ')}), pero la conversión a páginas llega en Fase 2.`,
    );
  }

  const manifiesto: Manifiesto = { generado: hoy, lienzo: catalogo.revista.lienzo, paginas: [], omitidas };
  await mkdir(join(raiz, SALIDA), { recursive: true });
  await writeFile(join(raiz, SALIDA, 'paginas.json'), JSON.stringify(manifiesto, null, 2));
  return manifiesto;
}

// Ejecutado directamente (npm run catalogo), no al importarse desde las pruebas.
if (import.meta.main) {
  try {
    const m = await generar();
    for (const o of m.omitidas) console.warn(`catalogo: se omite "${o.seccion}": ${o.motivo}`);
    console.log(`catalogo: ${m.paginas.length} página(s) para el ${m.generado}`);
  } catch (e) {
    console.error(`catalogo: ${(e as Error).message}`);
    process.exit(1);
  }
}
