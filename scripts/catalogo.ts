/**
 * Pipeline del catálogo: corre antes de `astro dev` y `astro build` (predev / prebuild).
 *
 *   <contenido>/catalogo.json         → se valida con Zod (un error detiene el build)
 *   <contenido>/fuentes/<archivos>    → PDF e imágenes originales (solo lectura, nunca se modifican)
 *   public/catalogo/p/<clave>-{800,1600,240}.webp   páginas normalizadas al lienzo y miniaturas
 *   public/catalogo/promo/<clave>-<ancho>.webp      promociones vigentes (banners), en su proporción original
 *   public/catalogo/catalogo.css      proporción de hoja y posición de cada zona (sin estilos en línea: CSP)
 *   public/catalogo/paginas.json      manifiesto que lee src/pages/index.astro
 *   public/pdf/<ruta>                 copias de los PDF descargables
 *
 * <contenido> es `content/` o la carpeta de la variable BANQUETAZO_CONTENIDO (escenarios de QA).
 * Flujo A: varias secciones apuntan al mismo PDF con rangos. Flujo B: PDF o imágenes por sección.
 * Todo pertenece a una sola tienda (catalogo.tienda); cada sección es una categoría de la revista.
 * Cada página se encaja sin recortar en el lienzo (D8) sobre revista.fondo. Las zonas se definen sobre la
 * página original y aquí se trasladan al lienzo. Las páginas se nombran por el hash de su origen: una
 * página ya generada se reutiliza aunque cambie el orden, y el navegador puede guardarla en caché indefinida.
 */
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import { validarCatalogo, type Catalogo, type Seccion } from '../src/lib/esquema.ts';
import { estaVigente, hoyEnSabinas } from '../src/lib/vigencia.ts';
import { destinoZona, enlaceWhatsApp, mensajePromocion } from '../src/lib/whatsapp.ts';

// Sin caché de archivos: en Windows sharp mantiene abiertos los archivos leídos y no se pueden borrar ni reemplazar
sharp.cache(false);

const VERSION = 2; // cambiarla obliga a regenerar todas las páginas
export const ANCHO_PAGINA = 800;
export const ANCHO_ZOOM = 1600;
export const ANCHO_MINIATURA = 240;

export interface PaginaManifiesto {
  n: number;
  seccion: string;
  categoria: string;
  clave: string;
  origen: { archivo: string; pagina: number; ancho: number; alto: number };
  bytes: { pagina: number; zoom: number; miniatura: number };
}

export interface ZonaManifiesto {
  id: string;
  n: number;
  seccion: string;
  categoria: string;
  tipo: 'producto' | 'promocion';
  titulo: string;
  sku?: string;
  destacado?: boolean;
  precioImpreso?: boolean;
  precio?: number;
  precioAntes?: number;
  descuento?: number;
  href: string;
  externo: boolean;
  /** Posición en % del lienzo, ya trasladada desde la página original. */
  caja: { x: number; y: number; ancho: number; alto: number };
}

export interface PromocionManifiesto {
  id: string;
  campana: string;
  titulo: string;
  desde: string;
  hasta: string;
  ancho: number;
  alto: number;
  /** Ruta por ancho (px) del WebP generado. */
  src: Record<number, string>;
  href: string;
}

export interface Manifiesto {
  generado: string;
  sitio: Catalogo['sitio'];
  tienda: Catalogo['tienda'];
  evento: Catalogo['evento'];
  revista: { titulo: string };
  lienzo: { ancho: number; alto: number };
  paginas: PaginaManifiesto[];
  secciones: { id: string; categoria: string; desde: number; hasta: number; pdf?: string }[];
  zonas: ZonaManifiesto[];
  promociones: PromocionManifiesto[];
  pdfCompleto?: string;
  css: string; // ruta con ?v=<hash> para invalidar caché
  omitidas: { seccion: string; motivo: string }[];
}

/** Anchos de los banners: verticales (1:3) en tarjeta; horizontales a lo ancho. */
export const anchosPromocion = (ancho: number, alto: number) => (ancho < alto ? [360, 720] : [800, 1600]);

const sha = (datos: string | Buffer) => createHash('sha256').update(datos).digest('hex');
const existe = (ruta: string) => stat(ruta).then(() => true, () => false);
const redondear = (v: number) => Math.round(v * 1000) / 1000;

/** Archivos que el catálogo referencia, sin repetir. */
export function archivosReferenciados(c: Catalogo): string[] {
  const lista = c.secciones.flatMap((s) => [
    ...(s.fuente.tipo === 'pdf' ? [s.fuente.archivo] : s.fuente.archivos),
    ...(s.pdfDescargable ? [s.pdfDescargable] : []),
  ]);
  lista.push(...c.promociones.map((p) => p.archivo));
  if (c.revista.pdfCompleto) lista.push(c.revista.pdfCompleto);
  return [...new Set(lista)];
}

/** Rectángulo que ocupa una página de origen al encajarla centrada (sin recortar) en el lienzo, en %. */
export function areaEncajada(origen: { ancho: number; alto: number }, lienzo: { ancho: number; alto: number }) {
  const escala = Math.min(lienzo.ancho / origen.ancho, lienzo.alto / origen.alto);
  const ancho = (origen.ancho * escala) / lienzo.ancho;
  const alto = (origen.alto * escala) / lienzo.alto;
  return { x: ((1 - ancho) / 2) * 100, y: ((1 - alto) / 2) * 100, ancho: ancho * 100, alto: alto * 100 };
}

/** Traslada una zona definida en % de la página original a % del lienzo. */
export function zonaEnLienzo(
  zona: { x: number; y: number; ancho: number; alto: number },
  area: { x: number; y: number; ancho: number; alto: number },
) {
  return {
    x: redondear(area.x + (zona.x / 100) * area.ancho),
    y: redondear(area.y + (zona.y / 100) * area.alto),
    ancho: redondear((zona.ancho / 100) * area.ancho),
    alto: redondear((zona.alto / 100) * area.alto),
  };
}

// ── Lectura de fuentes ─────────────────────────────────────────────────────

type PdfTarea = Awaited<ReturnType<typeof abrirPdfJs>>;
type PdfDoc = Awaited<PdfTarea["promise"]>;
async function abrirPdfJs(ruta: string) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const base = pathToFileURL(resolve('node_modules/pdfjs-dist')).href;
  return getDocument({
    data: new Uint8Array(await readFile(ruta)),
    standardFontDataUrl: `${base}/standard_fonts/`, // PDFs que no incrustan sus tipografías
    cMapUrl: `${base}/cmaps/`,
    cMapPacked: true,
    verbosity: 0,
  });
}

/** Página de origen lista para rasterizar al tamaño que encaja en una caja dada. */
interface PaginaOrigen {
  archivo: string;
  pagina: number; // 1-based dentro del archivo
  ancho: number;
  alto: number;
  hashArchivo: string;
  raster: (cajaAncho: number, cajaAlto: number) => Promise<Buffer>;
}

async function paginasDeSeccion(s: Seccion, dirFuentes: string, pdfs: Map<string, { doc: PdfDoc; tarea: PdfTarea; hash: string }>): Promise<PaginaOrigen[]> {
  if (s.fuente.tipo === 'imagenes') {
    const salida: PaginaOrigen[] = [];
    for (const archivo of s.fuente.archivos) {
      const ruta = join(dirFuentes, archivo);
      const datos = await readFile(ruta);
      const meta = await sharp(datos).metadata().catch(() => {
        throw new Error(`Sección "${s.id}": la imagen ${archivo} no se puede leer`);
      });
      if (!meta.width || !meta.height) throw new Error(`Sección "${s.id}": la imagen ${archivo} no tiene dimensiones`);
      // autoOrient: respeta la orientación EXIF de fotos de celular
      const [ancho, alto] = (meta.orientation ?? 1) >= 5 ? [meta.height, meta.width] : [meta.width, meta.height];
      salida.push({ archivo, pagina: 1, ancho, alto, hashArchivo: sha(datos), raster: () => sharp(datos).autoOrient().toBuffer() });
    }
    return salida;
  }

  const { archivo } = s.fuente;
  let pdf = pdfs.get(archivo);
  if (!pdf) {
    const ruta = join(dirFuentes, archivo);
    const tarea = await abrirPdfJs(ruta);
    const doc = await tarea.promise.catch((e: Error) => {
      throw new Error(`Sección "${s.id}": el PDF ${archivo} no se puede abrir (${e.message})`);
    });
    pdf = { doc, tarea, hash: sha(await readFile(ruta)) };
    pdfs.set(archivo, pdf);
  }
  const { doc, hash } = pdf;
  const [desde, hasta] = s.fuente.paginas ?? [1, doc.numPages];
  if (hasta > doc.numPages) throw new Error(`Sección "${s.id}": pide hasta la página ${hasta} pero ${archivo} tiene ${doc.numPages}`);

  const salida: PaginaOrigen[] = [];
  for (let p = desde; p <= hasta; p++) {
    const pagina = await doc.getPage(p);
    const base = pagina.getViewport({ scale: 1 });
    salida.push({
      archivo,
      pagina: p,
      ancho: base.width,
      alto: base.height,
      hashArchivo: hash,
      raster: async (cajaAncho, cajaAlto) => {
        const { createCanvas } = await import('@napi-rs/canvas');
        const vista = pagina.getViewport({ scale: Math.min(cajaAncho / base.width, cajaAlto / base.height) });
        const canvas = createCanvas(Math.round(vista.width), Math.round(vista.height));
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff'; // PDF.js deja transparente lo que el PDF no pinta
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await pagina.render({ canvasContext: ctx as never, canvas: canvas as never, viewport: vista }).promise;
        return canvas.encode('png');
      },
    });
  }
  return salida;
}

// ── Generación ─────────────────────────────────────────────────────────────

async function generarPagina(origen: PaginaOrigen, lienzo: { ancho: number; alto: number }, fondo: string, dirP: string, clave: string) {
  const alto = (ancho: number) => Math.round((ancho * lienzo.alto) / lienzo.ancho);
  const rutas = {
    zoom: join(dirP, `${clave}-${ANCHO_ZOOM}.webp`),
    pagina: join(dirP, `${clave}-${ANCHO_PAGINA}.webp`),
    miniatura: join(dirP, `${clave}-${ANCHO_MINIATURA}.webp`),
  };
  if (!(await existe(rutas.zoom)) || !(await existe(rutas.pagina)) || !(await existe(rutas.miniatura))) {
    const raster = await origen.raster(ANCHO_ZOOM, alto(ANCHO_ZOOM));
    const lienzoZoom = await sharp(raster)
      .resize(ANCHO_ZOOM, alto(ANCHO_ZOOM), { fit: 'contain', background: fondo, kernel: 'lanczos3' })
      .flatten({ background: fondo })
      .png()
      .toBuffer();
    await sharp(lienzoZoom).webp({ quality: 82 }).toFile(rutas.zoom);
    await sharp(lienzoZoom).resize(ANCHO_PAGINA, alto(ANCHO_PAGINA), { fit: 'fill' }).webp({ quality: 78 }).toFile(rutas.pagina);
    await sharp(lienzoZoom).resize(ANCHO_MINIATURA, alto(ANCHO_MINIATURA), { fit: 'fill' }).webp({ quality: 60 }).toFile(rutas.miniatura);
  }
  const [zoom, pagina, miniatura] = await Promise.all([rutas.zoom, rutas.pagina, rutas.miniatura].map((r) => stat(r).then((s) => s.size)));
  return { zoom: zoom!, pagina: pagina!, miniatura: miniatura! };
}

/** Borra de una carpeta los archivos que ya no se usan. */
async function limpiar(dir: string, conservar: Set<string>) {
  if (!(await existe(dir))) return;
  for (const e of await readdir(dir, { withFileTypes: true, recursive: true })) {
    if (!e.isFile()) continue;
    const ruta = join(e.parentPath, e.name);
    if (!conservar.has(resolve(ruta))) await rm(ruta);
  }
}

export interface Opciones {
  raiz?: string;
  contenido?: string;
  hoy?: string;
  log?: (m: string) => void;
}

export async function generar({ raiz = '.', contenido = 'content', hoy = hoyEnSabinas(), log = () => {} }: Opciones = {}): Promise<Manifiesto> {
  const dirContenido = resolve(raiz, contenido);
  const dirFuentes = join(dirContenido, 'fuentes');
  const dirSalida = resolve(raiz, 'public/catalogo');
  const dirP = join(dirSalida, 'p');
  const dirPdf = resolve(raiz, 'public/pdf');

  const catalogo = validarCatalogo(JSON.parse(await readFile(join(dirContenido, 'catalogo.json'), 'utf8')));
  const { lienzo, fondo } = catalogo.revista;

  const omitidas = [...catalogo.secciones, ...catalogo.promociones]
    .filter((s) => !estaVigente(s.vigencia, hoy))
    .map((s) => ({ seccion: s.id, motivo: s.vigencia.confirmada ? `fuera de vigencia (${s.vigencia.inicio} a ${s.vigencia.fin})` : 'vigencia sin confirmar' }));
  const vigentes = catalogo.secciones.filter((s) => estaVigente(s.vigencia, hoy));

  // Solo se exigen los archivos de lo que se publica: el material vencido puede quedar fuera del repositorio
  const publicable = {
    ...catalogo,
    secciones: vigentes,
    promociones: catalogo.promociones.filter((p) => estaVigente(p.vigencia, hoy)),
    revista: vigentes.length ? catalogo.revista : { ...catalogo.revista, pdfCompleto: undefined },
  };
  const faltantes = [];
  for (const a of archivosReferenciados(publicable)) if (!(await existe(join(dirFuentes, a)))) faltantes.push(a);
  if (faltantes.length) throw new Error(`Faltan archivos en ${dirFuentes}:\n${faltantes.map((f) => `  - ${f}`).join('\n')}`);

  await mkdir(dirP, { recursive: true });
  const conservar = new Set<string>();
  const pdfs = new Map<string, { doc: PdfDoc; tarea: PdfTarea; hash: string }>();
  const paginas: PaginaManifiesto[] = [];
  const secciones: Manifiesto['secciones'] = [];
  const zonas: ZonaManifiesto[] = [];
  const copiados = new Set<string>();

  const copiarPdf = async (archivo: string) => {
    const destino = join(dirPdf, archivo);
    if (!copiados.has(archivo)) {
      await mkdir(dirname(destino), { recursive: true });
      await copyFile(join(dirFuentes, archivo), destino); // copia: el original no se toca
      copiados.add(archivo);
      conservar.add(resolve(destino));
    }
    return `/pdf/${archivo.split('/').map(encodeURIComponent).join('/')}`;
  };

  try {
    for (const s of vigentes) {
      const origenes = await paginasDeSeccion(s, dirFuentes, pdfs);
      for (const zn of s.zonas)
        if (zn.pagina > origenes.length) throw new Error(`Sección "${s.id}": hay una zona en la página ${zn.pagina} y la sección tiene ${origenes.length}`);

      const { categoria } = s;
      const desde = paginas.length + 1;

      for (const [i, origen] of origenes.entries()) {
        const n = paginas.length + 1;
        const clave = sha(`${VERSION}|${origen.hashArchivo}|${origen.pagina}|${lienzo.ancho}x${lienzo.alto}|${fondo}`).slice(0, 16);
        const t0 = performance.now();
        const bytes = await generarPagina(origen, lienzo, fondo, dirP, clave);
        for (const w of [ANCHO_PAGINA, ANCHO_ZOOM, ANCHO_MINIATURA]) conservar.add(resolve(dirP, `${clave}-${w}.webp`));
        log(`  p${n} ${s.id} ${origen.archivo}#${origen.pagina} (${Math.round(origen.ancho)}×${Math.round(origen.alto)}) ${Math.round(performance.now() - t0)} ms`);
        paginas.push({
          n,
          seccion: s.id,
          categoria,
          clave,
          origen: { archivo: origen.archivo, pagina: origen.pagina, ancho: Math.round(origen.ancho), alto: Math.round(origen.alto) },
          bytes,
        });

        const area = areaEncajada(origen, lienzo);
        s.zonas
          .map((zn, j) => ({ zn, j }))
          .filter(({ zn }) => zn.pagina === i + 1)
          .forEach(({ zn, j }) => {
            const href = destinoZona(zn, catalogo.tienda.whatsapp, `la revista ${catalogo.revista.titulo} (pág. ${n})`);
            zonas.push({
              id: `${s.id}-${j + 1}`,
              n,
              seccion: s.id,
              categoria,
              tipo: zn.tipo,
              titulo: zn.titulo,
              ...(zn.sku !== undefined && { sku: zn.sku }),
              ...(zn.destacado && { destacado: true }),
              ...(zn.precioImpreso && { precioImpreso: true }),
              ...(zn.precio !== undefined && { precio: zn.precio }),
              ...(zn.precioAntes !== undefined && { precioAntes: zn.precioAntes }),
              ...(zn.descuento !== undefined && { descuento: zn.descuento }),
              href,
              externo: !href.startsWith('/'),
              caja: zonaEnLienzo(zn, area),
            });
          });
      }
      secciones.push({
        id: s.id,
        categoria,
        desde,
        hasta: paginas.length,
        ...(s.pdfDescargable && { pdf: await copiarPdf(s.pdfDescargable) }),
      });
    }
  } finally {
    await Promise.all([...pdfs.values()].map((p) => p.tarea.destroy()));
  }

  // Promociones vigentes: el banner se conserva entero, solo se reduce y pasa a WebP
  const dirPromo = join(dirSalida, 'promo');
  await mkdir(dirPromo, { recursive: true });
  const promociones: PromocionManifiesto[] = [];
  for (const p of catalogo.promociones.filter((p) => estaVigente(p.vigencia, hoy))) {
    const original = await readFile(join(dirFuentes, p.archivo));
    const { width, height } = await sharp(original).metadata();
    if (!width || !height) throw new Error(`Promoción "${p.id}": no se pudo leer ${p.archivo}`);
    const clave = sha(`${VERSION}|${sha(original)}`).slice(0, 16);
    const src: Record<number, string> = {};
    // Nunca se agranda: un ancho mayor que el original no se genera (el srcset mentiría)
    const anchos = anchosPromocion(width, height).filter((w) => w <= width);
    for (const w of anchos.length ? anchos : [width]) {
      const ruta = join(dirPromo, `${clave}-${w}.webp`);
      if (!(await existe(ruta))) await sharp(original).resize({ width: w }).webp({ quality: 80 }).toFile(ruta);
      conservar.add(resolve(ruta));
      src[w] = `/catalogo/promo/${clave}-${w}.webp`;
    }
    promociones.push({
      id: p.id,
      campana: p.campana,
      titulo: p.titulo,
      desde: p.vigencia.inicio,
      hasta: p.vigencia.fin,
      ancho: width,
      alto: height,
      src,
      href: enlaceWhatsApp(catalogo.tienda.whatsapp, mensajePromocion(p.campana, p.titulo)),
    });
  }

  const pdfCompleto = catalogo.revista.pdfCompleto && vigentes.length ? await copiarPdf(catalogo.revista.pdfCompleto) : undefined;

  // Proporción de hoja y posición de cada zona: archivo externo (la CSP no admite estilos en línea)
  const pct = (v: number) => `${v}%`;
  const css = [
    `/* Generado por scripts/catalogo.ts — no editar */`,
    `.hoja { aspect-ratio: ${lienzo.ancho} / ${lienzo.alto}; }`,
    `.visor { --proporcion: ${redondear(lienzo.ancho / lienzo.alto)}; }`,
    ...zonas.map((z) => `.zona--${z.id} { left: ${pct(z.caja.x)}; top: ${pct(z.caja.y)}; width: ${pct(z.caja.ancho)}; height: ${pct(z.caja.alto)}; }`),
  ].join('\n');
  await writeFile(join(dirSalida, 'catalogo.css'), `${css}\n`);
  conservar.add(resolve(dirSalida, 'catalogo.css'));

  const manifiesto: Manifiesto = {
    generado: hoy,
    sitio: catalogo.sitio,
    tienda: catalogo.tienda,
    evento: catalogo.evento,
    revista: { titulo: catalogo.revista.titulo },
    lienzo,
    paginas,
    secciones,
    zonas,
    promociones,
    ...(pdfCompleto && { pdfCompleto }),
    css: `/catalogo/catalogo.css?v=${sha(css).slice(0, 10)}`,
    omitidas,
  };
  await writeFile(join(dirSalida, 'paginas.json'), JSON.stringify(manifiesto, null, 2));
  conservar.add(resolve(dirSalida, 'paginas.json'));

  await limpiar(dirSalida, conservar);
  await limpiar(dirPdf, conservar);
  return manifiesto;
}

// Ejecutado directamente (npm run catalogo), no al importarse desde las pruebas.
if (import.meta.main) {
  try {
    const contenido = process.env.BANQUETAZO_CONTENIDO || 'content';
    // Los escenarios de QA ("MATERIAL DE PRUEBA") nunca llegan a producción
    if (process.env.VERCEL_ENV === 'production' && contenido !== 'content') {
      throw new Error(`BANQUETAZO_CONTENIDO=${contenido} no se permite en producción: el despliegue usa solo content/`);
    }
    // Vista previa local con otra fecha (p. ej. dentro de la vigencia del tabloide de noviembre). Nunca en producción
    const hoy = process.env.BANQUETAZO_HOY;
    if (hoy !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(hoy)) throw new Error(`BANQUETAZO_HOY=${hoy} debe ser AAAA-MM-DD`);
    // Ni en producción ni en previews de Vercel ni en CI: una vista previa pública mostraría precios vencidos
    if (hoy !== undefined && (process.env.VERCEL || process.env.CI)) {
      throw new Error('BANQUETAZO_HOY es solo para vista previa local: en Vercel y en CI se usa la fecha real de Sabinas');
    }
    const t0 = performance.now();
    const m = await generar({ contenido, ...(hoy && { hoy }), log: (l) => console.log(l) });
    for (const o of m.omitidas) console.warn(`catalogo: se omite "${o.seccion}": ${o.motivo}`);
    const kb = (k: keyof PaginaManifiesto['bytes']) => Math.round(m.paginas.reduce((t, p) => t + p.bytes[k], 0) / 1024);
    console.log(
      `catalogo: ${contenido} → ${m.paginas.length} página(s), ${m.zonas.length} zona(s), ${m.promociones.length} promoción(es) para el ${m.generado} ` +
        `[${kb('pagina')} KB páginas, ${kb('zoom')} KB zoom, ${kb('miniatura')} KB miniaturas] en ${Math.round(performance.now() - t0)} ms`,
    );
  } catch (e) {
    console.error(`catalogo: ${(e as Error).message}`);
    process.exit(1);
  }
}
