/**
 * Revista editorial de JG: páginas con foto, nombre, marca/modelo y precio de cada producto del tabloide.
 *
 * Uso:
 *   node scripts/revista-editorial.ts [--descargar] [--forzar]
 *
 * Entradas (una sola fuente de verdad por dato):
 * - content/fuentes/jg/productos.json: inventario del tabloide (npm run extraer -- … --productos). Precios = tabloide.
 * - content/fuentes/jg/fichas.json: vigencia comercial confirmada y, por producto, marca, modelo y foto con su procedencia
 *   (o el motivo de que no tenga foto).
 * Salidas:
 * - --descargar: content/fuentes/jg/fotos/<id>.webp desde la URL oficial de cada ficha (recorte opcional, fondo blanco,
 *   máx. 900 px). Sin --forzar no vuelve a bajar las que ya existen.
 * - content/fuentes/jg/revista/*.webp: una página por cada 4 productos de una categoría (lienzo vertical 2:3 a 1.5x).
 * - content/catalogo.json → secciones: una por categoría, con una zona tocable por tarjeta.
 * - docs/REVISTA_EDITORIAL.md: inventario de productos y fotos, procedencia, productos sin foto y trazabilidad.
 * El motor de la revista (pipeline y visor) no cambia: las páginas son una fuente de tipo "imagenes".
 */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'astro/zod';
import sharp, { type OverlayOptions } from 'sharp';

sharp.cache(false); // Windows: no retener archivos abiertos

const DIR = 'content/fuentes/jg';
// 4 por página (2×2): letra grande, legible en celular
export const POR_PAGINA = 4;
const DESTACADOS = 8;
export const CATEGORIAS = ['Tinacos y cisternas', 'Calentadores y boilers', 'Plomería', 'Baño', 'Construcción', 'Hogar y jardín', 'Puertas', 'Tanques de gas'];

// Lienzo vertical de la revista (864×1296, 2:3) dibujado a 1.5x para que la lupa tenga detalle
export const LIENZO = { ancho: 864, alto: 1296 };
const CABECERA = 150;
const S = 1.5;
const COLOR = { azul: '#064BA9', marino: '#002E70', amarillo: '#FFDA00', blanco: '#FFFFFF', tinta: '#19283A', tinta2: '#526171', tenue: '#EAF1FA', borde: '#D5DEE9' };
import { ilustracion } from './revista/ilustraciones.ts';

const FUENTES = 'scripts/revista/fuentes';
const LETRA = {
  titulo: { familia: 'Barlow Condensed Bold', archivo: `${FUENTES}/BarlowCondensed-Bold.ttf` },
  texto: { familia: 'Barlow SemiBold', archivo: `${FUENTES}/Barlow-SemiBold.ttf` },
  normal: { familia: 'Barlow', archivo: `${FUENTES}/Barlow-Regular.ttf` },
};

const producto = z.object({
  id: z.string().regex(/^[\w-]+$/),
  sku: z.string().optional(),
  descripcion: z.string().min(1),
  precio: z.number().positive().optional(),
  precioAntes: z.number().positive().optional(),
  categoria: z.enum(CATEGORIAS as [string, ...string[]]),
  paginas: z.array(z.int().positive()).min(1),
  avisos: z.array(z.string()),
});
const Inventario = z.object({ pdf: z.object({ archivo: z.string(), sha256: z.string(), paginas: z.int() }), productos: z.array(producto).min(1) });

const foto = z.object({
  imagen: z.url({ protocol: /^https$/ }),
  pagina: z.url({ protocol: /^https$/ }),
  fuente: z.string().min(1),
  modelo: z.string().min(1),
  coincidencia: z.string().min(1),
  autorizacion: z.string().min(1),
  /** Recorte en % de la imagen original, para quitar lo que no es el producto. */
  recorte: z.object({ x: z.number().min(0), y: z.number().min(0), ancho: z.number().positive(), alto: z.number().positive() }).optional(),
});
const ficha = z
  .object({ marca: z.string().optional(), modelo: z.string().optional(), foto: foto.optional(), sinFoto: z.string().optional() })
  .refine((f) => !!f.foto !== !!f.sinFoto, { message: 'Cada ficha lleva foto o el motivo de no tenerla (sinFoto), no ambos' });
const Fichas = z.object({
  vigencia: z.object({ inicio: z.iso.date(), fin: z.iso.date(), confirmada: z.boolean(), nota: z.string() }),
  productos: z.record(z.string(), ficha),
});
export type Producto = z.infer<typeof producto> & { ficha: z.infer<typeof ficha> };

async function leer<T>(ruta: string, esquema: z.ZodType<T>): Promise<T> {
  const r = esquema.safeParse(JSON.parse(await readFile(ruta, 'utf8')));
  if (!r.success) throw new Error(`${ruta} no es válido:\n${r.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n')}`);
  return r.data;
}

/** Une inventario y fichas: cada producto debe tener su ficha y cada ficha su producto. */
export function unir(productos: z.infer<typeof producto>[], fichas: Record<string, z.infer<typeof ficha>>): Producto[] {
  const faltan = productos.filter((p) => !fichas[p.id]).map((p) => p.id);
  const sobran = Object.keys(fichas).filter((id) => !productos.some((p) => p.id === id));
  if (faltan.length || sobran.length) throw new Error(`fichas.json no coincide con el inventario. Sin ficha: ${faltan.join(', ') || '—'}. Sin producto: ${sobran.join(', ') || '—'}`);
  return productos.map((p) => ({ ...p, ficha: fichas[p.id]! }));
}

/** Páginas: por categoría en el orden de CATEGORIAS; dentro, el orden del tabloide; 6 por página. */
export function paginar(productos: Producto[]) {
  return CATEGORIAS.flatMap((categoria) => {
    const propios = productos.filter((p) => p.categoria === categoria);
    return Array.from({ length: Math.ceil(propios.length / POR_PAGINA) }, (_, i) => ({
      categoria,
      n: i + 1,
      total: Math.ceil(propios.length / POR_PAGINA),
      productos: propios.slice(i * POR_PAGINA, (i + 1) * POR_PAGINA),
    }));
  });
}

/** Los de mayor descuento impreso (precio anterior contra oferta). */
export function destacados(productos: Producto[]): Set<string> {
  const con = productos.filter((p) => p.precio && p.precioAntes).sort((a, b) => b.precioAntes! / b.precio! - a.precioAntes! / a.precio!);
  return new Set(con.slice(0, DESTACADOS).map((p) => p.id));
}

const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pesos = (n: number) => `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const escapar = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** Retícula de tarjetas en unidades del lienzo (864×1296): una columna de 4. */
export const RETICULA = { x: 32, y: 174, ancho: 800, alto: 1076, columnas: 1, filas: 4, separacion: 16 };
export function tarjeta(i: number) {
  const { x, y, ancho, alto, columnas, filas, separacion } = RETICULA;
  const w = (ancho - separacion * (columnas - 1)) / columnas;
  const h = (alto - separacion * (filas - 1)) / filas;
  return { x: x + (i % columnas) * (w + separacion), y: y + Math.floor(i / columnas) * (h + separacion), ancho: w, alto: h };
}

// ---------- Descarga de fotos ----------

async function descargar(productos: Producto[], forzar: boolean) {
  await mkdir(join(DIR, 'fotos'), { recursive: true });
  for (const p of productos) {
    const f = p.ficha.foto;
    if (!f) continue;
    const destino = join(DIR, 'fotos', `${p.id}.webp`);
    if (!forzar && existsSync(destino)) continue;
    // Algún sitio (Coflex) no envía su certificado intermedio: el script se ejecuta con --use-system-ca, nunca sin verificar TLS
    const r = await fetch(f.imagen, { headers: { 'User-Agent': 'Mozilla/5.0 (catalogo JG)' }, signal: AbortSignal.timeout(60_000) }).catch((e: Error) => {
      throw new Error(`${p.id}: no se pudo descargar ${f.imagen} (${(e.cause as { code?: string })?.code ?? e.message})`);
    });
    const tipo = r.headers.get('content-type') ?? '';
    if (!r.ok || !tipo.startsWith('image/')) throw new Error(`${p.id}: ${f.imagen} respondió ${r.status} ${tipo}`);
    const datos = Buffer.from(await r.arrayBuffer());
    let img = sharp(datos).autoOrient();
    if (f.recorte) {
      const m = await sharp(datos).metadata();
      const c = f.recorte;
      img = sharp(
        await img
          .extract({ left: Math.round((m.width! * c.x) / 100), top: Math.round((m.height! * c.y) / 100), width: Math.round((m.width! * c.ancho) / 100), height: Math.round((m.height! * c.alto) / 100) })
          .toBuffer(),
      );
    }
    // Fondo blanco parejo y sin márgenes: las tarjetas encuadran el producto, no el lienzo de la foto
    const plano = await img.flatten({ background: COLOR.blanco }).png().toBuffer();
    const sinBorde = await sharp(plano).trim({ background: COLOR.blanco, threshold: 12 }).toBuffer().catch(() => plano);
    await sharp(sinBorde).resize(900, 900, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 86 }).toFile(destino);
    console.log(`revista: foto ${p.id} ← ${f.fuente}`);
  }
}

// ---------- Dibujo ----------

interface Texto {
  data: Buffer;
  ancho: number;
  alto: number;
}
async function texto(markup: string, letra: { familia: string; archivo: string }, tam: number, color: string, opciones: { ancho?: number; alinear?: 'left' | 'centre' | 'right' } = {}): Promise<Texto> {
  const { data, info } = await sharp({
    text: {
      text: `<span foreground="${color}">${markup}</span>`,
      font: `${letra.familia} ${tam}`,
      fontfile: letra.archivo,
      rgba: true,
      dpi: Math.round(72 * S),
      ...(opciones.ancho && { width: Math.round(opciones.ancho * S), wrap: 'word' as const }),
      align: opciones.alinear ?? 'left',
    },
  })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { data, ancho: info.width / S, alto: info.height / S };
}

/** Texto en un máximo de líneas: reduce la letra y, si aún no cabe, corta palabras con "…". */
async function textoAjustado(cadena: string, letra: typeof LETRA.texto, tams: number[], color: string, ancho: number, lineas: number): Promise<Texto> {
  for (const tam of tams) {
    const t = await texto(escapar(cadena), letra, tam, color, { ancho });
    if (t.alto <= tam * 1.3 * lineas) return t;
  }
  const tam = tams.at(-1)!;
  const palabras = cadena.split(' ');
  while (palabras.length > 1) {
    palabras.pop();
    const t = await texto(escapar(`${palabras.join(' ')}…`), letra, tam, color, { ancho });
    if (t.alto <= tam * 1.3 * lineas) return t;
  }
  return texto(escapar(cadena), letra, tam, color, { ancho });
}

const px = (v: number) => Math.round(v * S);
const svg = (contenido: string, ancho: number, alto: number) =>
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${px(ancho)}" height="${px(alto)}" viewBox="0 0 ${ancho} ${alto}">${contenido}</svg>`);

async function dibujarTarjeta(p: Producto, caja: ReturnType<typeof tarjeta>, capas: OverlayOptions[]) {
  const { x, y, ancho, alto } = caja;
  const m = 16;
  // Foto a la izquierda, datos a la derecha
  const foto = { x: x + m, y: y + m, ancho: 230, alto: alto - 2 * m };
  const tx = foto.x + foto.ancho + 20;
  const tAncho = x + ancho - m - tx;
  const dibujo = Math.min(foto.ancho, foto.alto) - 56;
  capas.push({
    input: svg(
      `<rect x="1" y="1" width="${ancho - 2}" height="${alto - 2}" rx="14" fill="${COLOR.blanco}" stroke="${COLOR.borde}" stroke-width="2"/>` +
        (p.ficha.foto
          ? ''
          : `<rect x="${m}" y="${m}" width="${foto.ancho}" height="${foto.alto}" rx="10" fill="${COLOR.tenue}"/>` +
            `<svg x="${m + (foto.ancho - dibujo) / 2}" y="${m + 12}" width="${dibujo}" height="${dibujo}" viewBox="0 0 120 120">${ilustracion(p.descripcion)}</svg>`),
      ancho,
      alto,
    ),
    left: px(x),
    top: px(y),
  });

  // Foto oficial; sin ella, ilustración genérica del tipo de producto (nunca la foto de otro modelo)
  const ruta = join(DIR, 'fotos', `${p.id}.webp`);
  if (p.ficha.foto) {
    if (!existsSync(ruta)) throw new Error(`Falta la foto ${ruta}: ejecuta con --descargar`);
    const img = await sharp(ruta).resize(px(foto.ancho), px(foto.alto), { fit: 'contain', background: COLOR.blanco }).toBuffer();
    capas.push({ input: img, left: px(foto.x), top: px(foto.y) });
  } else {
    const aviso = await texto('Imagen ilustrativa', LETRA.normal, 15, COLOR.tinta2);
    capas.push({ input: aviso.data, left: px(foto.x + (foto.ancho - aviso.ancho) / 2), top: px(foto.y + foto.alto - aviso.alto - 14) });
  }

  let cy = y + m + 2;
  const etiqueta = [p.ficha.marca, p.ficha.modelo].filter(Boolean).join(' · ');
  if (etiqueta) {
    const t = await textoAjustado(etiqueta.toUpperCase(), LETRA.texto, [18, 16], COLOR.azul, tAncho, 1);
    capas.push({ input: t.data, left: px(tx), top: px(cy) });
    cy += t.alto + 6;
  }
  // SKU y precio anterior en un renglón: la esquina inferior derecha queda libre para el botón "Pedir" del visor
  const linea = [p.sku && `SKU ${p.sku}`, p.precioAntes !== undefined && `Antes <s>${escapar(pesos(p.precioAntes))}</s>`].filter(Boolean).join('   ·   ');
  if (linea) {
    const t = await texto(linea, LETRA.normal, 18, COLOR.tinta2);
    capas.push({ input: t.data, left: px(tx), top: px(cy) });
    cy += t.alto + 8;
  }
  const nombre = await textoAjustado(p.descripcion, LETRA.texto, [24, 22, 20], COLOR.tinta, tAncho, 3);
  capas.push({ input: nombre.data, left: px(tx), top: px(cy) });

  // Precio: amarillo con texto marino (9.4:1); el anterior, tachado, solo si el tabloide lo imprime sin contradicción
  const base = y + alto - m;
  const cifra = p.precio !== undefined ? escapar(pesos(p.precio)) : 'Promoción';
  let precio = await texto(cifra, LETRA.titulo, 52, COLOR.marino);
  for (const tam of [46, 40]) if (precio.ancho > tAncho - 28) precio = await texto(cifra, LETRA.titulo, tam, COLOR.marino);
  const etiquetaAlto = 70;
  const etiquetaAncho = Math.min(tAncho, precio.ancho + 28);
  capas.push({ input: svg(`<rect width="${etiquetaAncho}" height="${etiquetaAlto}" rx="10" fill="${COLOR.amarillo}"/>`, etiquetaAncho, etiquetaAlto), left: px(tx), top: px(base - etiquetaAlto) });
  capas.push({ input: precio.data, left: px(tx + 14), top: px(base - etiquetaAlto + (etiquetaAlto - precio.alto) / 2) });
}

async function dibujarPagina(pagina: ReturnType<typeof paginar>[number], vigencia: string, logo: Buffer): Promise<Buffer> {
  const { ancho, alto } = LIENZO;
  // Cabecera: logo y vigencia arriba; la categoría abajo, grande
  const capas: OverlayOptions[] = [
    { input: svg(`<rect width="${ancho}" height="${CABECERA}" fill="${COLOR.marino}"/><rect y="${CABECERA}" width="${ancho}" height="5" fill="${COLOR.amarillo}"/>`, ancho, alto), left: 0, top: 0 },
  ];
  const logoAlto = 44;
  const logoImg = await sharp(logo).resize({ height: px(logoAlto) }).toBuffer({ resolveWithObject: true });
  capas.push({ input: logoImg.data, left: px(32), top: px(22) });
  const pild = await texto(escapar(vigencia), LETRA.titulo, 22, COLOR.marino);
  const pw = pild.ancho + 32;
  capas.push({ input: svg(`<rect width="${pw}" height="40" rx="20" fill="${COLOR.amarillo}"/>`, pw, 40), left: px(ancho - 32 - pw), top: px(24) });
  capas.push({ input: pild.data, left: px(ancho - 32 - pw + 16), top: px(24 + (40 - pild.alto) / 2) });
  const titulo = await texto(escapar(pagina.categoria + (pagina.total > 1 ? ` · ${pagina.n} de ${pagina.total}` : '')), LETRA.titulo, 46, COLOR.blanco);
  capas.push({ input: titulo.data, left: px(32), top: px(84) });

  for (const [i, p] of pagina.productos.entries()) await dibujarTarjeta(p, tarjeta(i), capas);

  const pie = await texto('Precios en pesos mexicanos. Existencias sujetas a cambio. Fotos de los sitios oficiales de cada marca; sin foto oficial, imagen ilustrativa.', LETRA.normal, 12, COLOR.tinta2, { ancho: 800, alinear: 'centre' });
  capas.push({ input: pie.data, left: px((ancho - pie.ancho) / 2), top: px(alto - 32) });

  return sharp({ create: { width: px(ancho), height: px(alto), channels: 3, background: '#F4F7FB' } })
    .composite(capas)
    .webp({ quality: 88 })
    .toBuffer();
}

// ---------- Revista ----------

const fecha = (iso: string) => {
  const [a, m, d] = iso.split('-').map(Number);
  return { d: d!, m: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][m! - 1]!, a: a! };
};
export function textoVigencia(v: { inicio: string; fin: string }) {
  const i = fecha(v.inicio);
  const f = fecha(v.fin);
  return i.m === f.m && i.a === f.a ? `Ofertas del ${i.d} al ${f.d} de ${f.m} de ${f.a}` : `Ofertas del ${i.d} de ${i.m} al ${f.d} de ${f.m} de ${f.a}`;
}

export function secciones(paginas: ReturnType<typeof paginar>, vigencia: { inicio: string; fin: string; confirmada: boolean }, destacadosIds: Set<string>) {
  const pct = (v: number, total: number) => Math.round((v / total) * 10000) / 100;
  return CATEGORIAS.flatMap((categoria) => {
    const propias = paginas.filter((p) => p.categoria === categoria);
    if (!propias.length) return [];
    const id = slug(categoria);
    return [
      {
        id,
        categoria,
        fuente: { tipo: 'imagenes' as const, archivos: propias.map((p) => `jg/revista/${id}-${p.n}.webp`) },
        vigencia: { inicio: vigencia.inicio, fin: vigencia.fin, confirmada: vigencia.confirmada },
        zonas: propias.flatMap((pg) =>
          pg.productos.map((p, i) => {
            const c = tarjeta(i);
            return {
              pagina: pg.n,
              x: pct(c.x, LIENZO.ancho),
              y: pct(c.y, LIENZO.alto),
              ancho: pct(c.ancho, LIENZO.ancho),
              alto: pct(c.alto, LIENZO.alto),
              tipo: p.precio === undefined ? ('promocion' as const) : ('producto' as const),
              titulo: [p.ficha.marca, p.descripcion].filter(Boolean).join(' — '),
              ...(p.sku && /^\d{3,8}$/.test(p.sku) && { sku: p.sku }),
              ...(destacadosIds.has(p.id) && { destacado: true }),
              precioImpreso: true,
              ...(vigencia.confirmada && p.precio !== undefined && { precio: p.precio }),
              ...(vigencia.confirmada && p.precioAntes !== undefined && { precioAntes: p.precioAntes }),
            };
          }),
        ),
      },
    ];
  });
}

function informe(productos: Producto[], paginas: ReturnType<typeof paginar>, vigencia: { inicio: string; fin: string; nota: string }) {
  const celda = (s = '') => s.replace(/\|/g, '/').replace(/\n/g, ' ');
  const conFoto = productos.filter((p) => p.ficha.foto);
  const sinFoto = productos.filter((p) => !p.ficha.foto);
  const dondeVa = new Map<string, string>();
  let n = 0;
  for (const pg of paginas) {
    n++;
    for (const p of pg.productos) dondeVa.set(p.id, `${n}`);
  }
  return [
    '# Revista editorial — inventario, fotos y procedencia',
    '',
    'Generado por `scripts/revista-editorial.ts` a partir de `content/fuentes/jg/productos.json` (tabloide) y `content/fuentes/jg/fichas.json` (marca, modelo y fotos).',
    '',
    `- **Vigencia comercial:** ${vigencia.inicio} a ${vigencia.fin}. ${vigencia.nota}`,
    `- **Productos:** ${productos.length}. **Con foto:** ${conFoto.length}. **Sin foto:** ${sinFoto.length}.`,
    `- **Páginas de la revista:** ${paginas.length}, en ${new Set(paginas.map((p) => p.categoria)).size} categorías.`,
    '- **Autorización de las fotos:** ninguna está confirmada por escrito. Son imágenes públicas de los sitios oficiales de cada fabricante; JG debe confirmar que puede usarlas antes de publicar.',
    '',
    '## Categorías',
    '',
    '| Categoría | Productos | Páginas de la revista |',
    '|---|---:|---|',
    ...CATEGORIAS.map((c) => {
      const pp = paginas.map((p, i) => (p.categoria === c ? i + 1 : 0)).filter(Boolean);
      return `| ${c} | ${productos.filter((p) => p.categoria === c).length} | ${pp.join(', ') || '—'} |`;
    }),
    '',
    '## Inventario de productos',
    '',
    'Precio de oferta y precio anterior tal como los imprime el tabloide. "Pág. tabloide" es la trazabilidad al PDF original.',
    '',
    '| Pág. revista | Pág. tabloide | SKU | Marca · modelo | Producto | Oferta | Antes | Foto |',
    '|---:|---|---|---|---|---:|---:|---|',
    ...paginas.flatMap((pg) =>
      pg.productos.map(
        (p) =>
          `| ${dondeVa.get(p.id)} | ${p.paginas.join(', ')} | ${p.sku ?? '—'} | ${celda([p.ficha.marca, p.ficha.modelo].filter(Boolean).join(' · ')) || '—'} | ${celda(p.descripcion)} | ${p.precio !== undefined ? pesos(p.precio) : '—'} | ${p.precioAntes !== undefined ? pesos(p.precioAntes) : '—'} | ${p.ficha.foto ? 'sí' : 'no'} |`,
      ),
    ),
    '',
    '## Fotografías y procedencia',
    '',
    '| SKU | Producto | Archivo local | Fuente | Modelo identificado | Coincidencia | Autorización | URL de la imagen | Página de procedencia |',
    '|---|---|---|---|---|---|---|---|---|',
    ...conFoto.map((p) => {
      const f = p.ficha.foto!;
      return `| ${p.sku ?? '—'} | ${celda(p.descripcion)} | \`content/fuentes/jg/fotos/${p.id}.webp\` | ${celda(f.fuente)} | ${celda(f.modelo)} | ${celda(f.coincidencia)}${f.recorte ? ' (recortada)' : ''} | ${celda(f.autorizacion)} | <${f.imagen}> | <${f.pagina}> |`;
    }),
    '',
    '## Productos sin fotografía',
    '',
    'En la revista muestran una ilustración genérica de su tipo de producto (dibujo propio con los colores JG, rotulado "Imagen ilustrativa"). Nunca se usa la foto de un producto parecido.',
    '',
    '| SKU | Producto | Marca · modelo | Motivo |',
    '|---|---|---|---|',
    ...sinFoto.map((p) => `| ${p.sku ?? '—'} | ${celda(p.descripcion)} | ${celda([p.ficha.marca, p.ficha.modelo].filter(Boolean).join(' · ')) || '—'} | ${celda(p.ficha.sinFoto)} |`),
    '',
  ].join('\n');
}

export async function generar(opciones: { descargar?: boolean; forzar?: boolean } = {}) {
  const inventario = await leer(join(DIR, 'productos.json'), Inventario);
  const fichas = await leer(join(DIR, 'fichas.json'), Fichas);
  const productos = unir(inventario.productos, fichas.productos);
  if (opciones.descargar) await descargar(productos, !!opciones.forzar);

  const paginas = paginar(productos);
  const dirRevista = join(DIR, 'revista');
  await rm(dirRevista, { recursive: true, force: true });
  await mkdir(dirRevista, { recursive: true });
  const logo = await readFile('src/assets/jg/logo-jg-blanco.png');
  const vig = textoVigencia(fichas.vigencia);
  for (const pg of paginas) await writeFile(join(dirRevista, `${slug(pg.categoria)}-${pg.n}.webp`), await dibujarPagina(pg, vig, logo));

  const s = secciones(paginas, fichas.vigencia, destacados(productos));
  const ruta = 'content/catalogo.json';
  const catalogo = JSON.parse(await readFile(ruta, 'utf8'));
  catalogo.revista.lienzo = LIENZO;
  catalogo.secciones = s;
  await writeFile(ruta, `${JSON.stringify(catalogo, null, 2)}\n`);
  await writeFile('docs/REVISTA_EDITORIAL.md', informe(productos, paginas, fichas.vigencia));
  const pesoKb = Math.round((await Promise.all((await readdir(dirRevista)).map(async (f) => (await readFile(join(dirRevista, f))).length))).reduce((a, b) => a + b, 0) / 1024);
  console.log(`revista: ${productos.length} productos (${productos.filter((p) => p.ficha.foto).length} con foto) → ${paginas.length} páginas [${pesoKb} KB], ${s.length} secciones`);
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2);
    await generar({ descargar: args.includes('--descargar'), forzar: args.includes('--forzar') });
  } catch (e) {
    console.error(`revista: ${(e as Error).message}`);
    process.exit(1);
  }
}
