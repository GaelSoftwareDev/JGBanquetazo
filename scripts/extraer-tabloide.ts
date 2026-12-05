/**
 * Extrae los productos de un tabloide de JG (hojas de etiquetas "OFERTA") y arma el inventario para la revista editorial.
 *
 * Uso:
 *   node scripts/extraer-tabloide.ts <pdf> --vigencia AAAA-MM-DD:AAAA-MM-DD  [--informe <md>] [--productos <json>] [--correcciones <json>]
 *
 * - Cada etiqueta es un recuadro azul. Se detecta en la imagen de la página y se le asigna el texto que cae
 *   dentro: SKU, descripción, precio de oferta y precio anterior ("DE:"). La zona tocable es el recuadro.
 * - Un SKU repetido en la misma página (etiquetas duplicadas para imprimir) da una sola zona.
 * - La categoría de cada producto sale de su descripción (REGLAS). Cada página toma la categoría de la
 *   mayoría de sus productos y las páginas consecutivas con la misma categoría forman una sección, en el orden del PDF.
 * - No inventa nada: lo que no se puede leer queda en el informe como "revisar" y sin precio.
 * - --productos escribe el inventario (un producto por SKU y descripción, con sus páginas de origen) que usa
 *   scripts/revista-editorial.ts. La vigencia de --vigencia es la IMPRESA en el PDF; la comercial va en la revista.
 * - --informe escribe la tabla de productos y precios para revisar.
 * - --correcciones <json> aplica lo verificado a mano sobre las etiquetas marcadas "revisar" (texto de capas ocultas,
 *   fracciones). El archivo lleva la huella SHA-256 del PDF: con otro PDF no se aplica y el proceso se detiene.
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { z } from 'astro/zod';
import sharp from 'sharp';

sharp.cache(false); // Windows: no retener el PDF ni las imágenes abiertas

const ARCHIVO_REVISTA = 'jg/revista.pdf';
const DESTACADOS = 8;

/** Categoría por palabras de la descripción. El orden importa: gana la primera regla que coincide. */
export const REGLAS: [RegExp, string][] = [
  [/TINACO|CISTERNA/, 'Tinacos y cisternas'],
  // Calentadores de ambiente (cuarzo, móvil a gas) no son boilers
  [/CALENTADOR MOVIL|CUARZO/, 'Hogar y jardín'],
  [/BOILER|CALENTADOR/, 'Calentadores y boilers'],
  [/GABINETE/, 'Baño'],
  [/MEZCLADORA|COLADERA|RESUMIDERO|LLAVE\b|REGADERA|MANGUERA|SISTEMA INTEGRAL|BOMBA|PROTECTOR P-TUBO/, 'Plomería'],
  [/LAVABO|ESPEJO|SANITARIO|TAZA/, 'Baño'],
  [/IMPERMEABILIZANTE|GALÓN|PALA\b|PALAS\b|REVOLVEDORA|TUBO/, 'Construcción'],
  [/PUERTA/, 'Puertas'],
  [/SILLA|MESA|ESTUFA|DESBROZADORA|BOTE|MOSQUETON/, 'Hogar y jardín'],
  [/TANQUE|GAS\b/, 'Tanques de gas'],
];

export function categoriaDe(descripcion: string): string | undefined {
  const d = descripcion.toUpperCase();
  return REGLAS.find(([re]) => re.test(d))?.[1];
}

export interface Item {
  x: number;
  y: number; // borde superior, desde arriba
  t: number; // tamaño de letra
  s: string;
}
export interface Caja {
  x: number;
  y: number;
  ancho: number;
  alto: number;
}
export interface Producto {
  pagina: number;
  caja: Caja;
  sku?: string;
  descripcion: string;
  precio?: number;
  precioAntes?: number;
  avisos: string[];
}

const numero = /^\$?\s*\d{1,3}(,\d{3})*(\.\d*)?$/;
const aNumero = (s: string) => Number(s.replace(/[$,\s]/g, '').replace(/\.$/, ''));
const unidad = /^((KG|KGS|L|LT|LTS|HP|CM|MM|M|W|V)\b|["“”″])/i;
/** Texto que no es parte del producto: marca de agua "años contigo", letras sueltas de la vigencia, adornos. */
// Se conservan las medidas grandes de un carácter (1, ½, comillas de pulgada); las letras chicas sueltas son de la vigencia
const adorno = (i: Item, s: string) =>
  (s.length === 1 && !(i.t >= 12 && /[\d½"“”″]/.test(s))) || /^(añ(\s*s)?|años?|contigo|OFERTA|PROMOCIÓN|COMBO|NUEVO|\$|\.|INCLUYE:?)$/i.test(s);

/**
 * Lee una etiqueta a partir del texto que cae dentro de su recuadro.
 * x e y de cada item están en su propia dirección de lectura (el texto rotado ya viene enderezado).
 */
export function leerEtiqueta(items: Item[]): Omit<Producto, 'pagina' | 'caja'> {
  const avisos: string[] = [];
  const usados = new Set<Item>();
  const txt = (i: Item) => i.s.trim();
  const mismaLinea = (a: Item, b: Item) => Math.abs(a.y + a.t / 2 - (b.y + b.t / 2)) < Math.max(a.t, b.t) * 0.6;
  const aLaDerecha = (ancla: Item) =>
    items.filter((i) => !usados.has(i) && i !== ancla && i.x > ancla.x && mismaLinea(i, ancla)).sort((a, b) => a.x - b.x);

  for (const i of items) if (adorno(i, txt(i))) usados.add(i);

  // SKU: "SKU:123456" o "SKU:" seguido de la cifra. Algunas etiquetas (combos) traen más de uno
  const skus: string[] = [];
  for (const i of items) {
    const m = txt(i).match(/^SKU\s*:?\s*(\d*)$/i);
    if (!m) continue;
    usados.add(i);
    const siguiente = m[1] ? undefined : aLaDerecha(i).find((d) => /^:?\s*\d{3,8}$/.test(txt(d)));
    if (siguiente) usados.add(siguiente);
    const cifra = m[1] || siguiente?.s.replace(/[:\s]/g, '');
    if (cifra && !skus.includes(cifra)) skus.push(cifra);
  }
  for (const d of items) if (skus.includes(txt(d))) usados.add(d);
  if (!skus.length) avisos.push('sin SKU');
  if (skus.length > 1) avisos.push(`varios SKU: ${skus.slice(1).join(', ')}`);

  // Medidas ("20" + "KG"): se quedan en la descripción, no son precios
  const medidas = new Set(items.filter((i) => numero.test(txt(i)) && aLaDerecha(i).slice(0, 1).some((d) => unidad.test(txt(d)))));

  let precioAntes: number | undefined;
  const de = items.find((i) => /^DE\s*:/i.test(txt(i)));
  if (de) {
    usados.add(de);
    const enMismo = txt(de).replace(/^DE\s*:\s*\$?\s*/i, '');
    if (enMismo && numero.test(enMismo)) precioAntes = aNumero(enMismo);
    else {
      const candidato = aLaDerecha(de).find((d) => numero.test(txt(d)) && !medidas.has(d));
      if (candidato) {
        precioAntes = aNumero(txt(candidato));
        usados.add(candidato);
      }
    }
  }

  // Precio de oferta: la cifra más grande; centavos: dos dígitos más pequeños, a su derecha y a su altura
  const cifras = () => items.filter((i) => !usados.has(i) && !medidas.has(i) && numero.test(txt(i)));
  let precio: number | undefined;
  const entero = cifras().sort((a, b) => b.t - a.t)[0];
  if (entero && entero.t >= 30) {
    usados.add(entero);
    const centavos = cifras()
      .filter((c) => /^\d{2}$/.test(txt(c)) && c.x > entero.x && c.t < entero.t * 0.8 && c.y >= entero.y - entero.t * 0.5 && c.y <= entero.y + entero.t)
      .sort((a, b) => Math.abs(a.y - entero.y) - Math.abs(b.y - entero.y))[0];
    if (centavos) usados.add(centavos);
    else avisos.push('precio sin centavos');
    precio = Math.round((aNumero(txt(entero)) + (centavos ? Number(txt(centavos)) / 100 : 0)) * 100) / 100;
  } else avisos.push('sin precio');

  // Precio anterior sin "DE:" (cifra tachada): una sola cifra restante mayor que la oferta y menor que el triple
  if (precio !== undefined && precioAntes === undefined) {
    const p = precio;
    const resto = cifras().filter((c) => /\d{3}|,/.test(txt(c)) && aNumero(txt(c)) > p && aNumero(txt(c)) < p * 3);
    const valores = [...new Set(resto.map((c) => aNumero(txt(c))))];
    if (valores.length === 1) {
      precioAntes = valores[0];
      for (const c of resto) usados.add(c);
    }
  }
  if (precio !== undefined && precioAntes !== undefined && precioAntes <= precio) {
    avisos.push(`precio anterior ${precioAntes} no es mayor que ${precio}: se descarta`);
    precioAntes = undefined;
  }
  const sueltas = cifras();
  if (sueltas.length) avisos.push(`cifras sin asignar: ${sueltas.map(txt).join(', ')}`);
  for (const c of sueltas) usados.add(c);

  const descripcion = items
    .filter((i) => !usados.has(i))
    .sort((a, b) => (mismaLinea(a, b) ? a.x - b.x : a.y - b.y))
    .map(txt)
    .filter((t) => t && !/^[•·-]$/.test(t))
    .join(' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.])/g, '$1')
    .replace(/\s*["“”″]/g, '"') // 1 “ → 1"
    .trim();
  if (!descripcion) avisos.push('sin descripción');
  return { sku: skus[0], descripcion, precio, precioAntes, avisos };
}

/** Recuadros candidatos en una imagen RGBA: componentes conexos de pixeles no blancos (marco azul o borde fino). */
export function detectarRecuadros(px: Uint8Array | Buffer, ancho: number, alto: number, minArea: number): Caja[] {
  const tinta = (i: number) => {
    const r = px[i * 4]!, g = px[i * 4 + 1]!, b = px[i * 4 + 2]!;
    return Math.max(r, g, b) - Math.min(r, g, b) > 40 || (r + g + b) / 3 < 200;
  };
  const marca = new Uint8Array(ancho * alto);
  const cajas: Caja[] = [];
  const pila: number[] = [];
  for (let inicio = 0; inicio < ancho * alto; inicio++) {
    if (marca[inicio] || !tinta(inicio)) continue;
    let x0 = ancho, y0 = alto, x1 = 0, y1 = 0;
    marca[inicio] = 1;
    pila.push(inicio);
    while (pila.length) {
      const p = pila.pop()!;
      const x = p % ancho, y = (p - x) / ancho;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      if (y > y1) y1 = y;
      for (const v of [x > 0 ? p - 1 : -1, x < ancho - 1 ? p + 1 : -1, y > 0 ? p - ancho : -1, y < alto - 1 ? p + ancho : -1])
        if (v >= 0 && !marca[v] && tinta(v)) {
          marca[v] = 1;
          pila.push(v);
        }
    }
    const c = { x: x0, y: y0, ancho: x1 - x0 + 1, alto: y1 - y0 + 1 };
    if (c.ancho * c.alto >= minArea) cajas.push(c);
  }
  return cajas;
}

async function abrirPdf(ruta: string) {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const base = pathToFileURL(resolve('node_modules/pdfjs-dist')).href;
  return getDocument({
    data: new Uint8Array(await readFile(ruta)),
    standardFontDataUrl: `${base}/standard_fonts/`,
    cMapUrl: `${base}/cmaps/`,
    cMapPacked: true,
    verbosity: 0,
  });
}

export async function extraer(ruta: string): Promise<{ paginas: number; ancho: number; alto: number; productos: Producto[]; cajas: Caja[][] }> {
  const { createCanvas } = await import('@napi-rs/canvas');
  const tarea = await abrirPdf(ruta);
  const doc = await tarea.promise;
  const productos: Producto[] = [];
  const cajasPorPagina: Caja[][] = [];
  let ancho = 0, alto = 0;
  const escala = 0.5;
  for (let n = 1; n <= doc.numPages; n++) {
    const pagina = await doc.getPage(n);
    const v1 = pagina.getViewport({ scale: 1 });
    [ancho, alto] = [v1.width, v1.height];
    const vista = pagina.getViewport({ scale: escala });
    const canvas = createCanvas(Math.round(vista.width), Math.round(vista.height));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await pagina.render({ canvasContext: ctx as never, canvas: canvas as never, viewport: vista }).promise;
    const { data, info } = await sharp(await canvas.encode('png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    const cajas = detectarRecuadros(data, info.width, info.height, (info.width * info.height) / 200).map((c) => ({
      x: c.x / escala,
      y: c.y / escala,
      ancho: c.ancho / escala,
      alto: c.alto / escala,
    }));

    const contenido = await pagina.getTextContent();
    const items: (Item & { px: number; py: number })[] = [];
    for (const it of contenido.items) {
      if (!('str' in it) || !it.str.trim()) continue;
      const [a, b, , , e, f] = it.transform as number[];
      const t = Math.hypot(a!, b!);
      // Coordenadas en la dirección de lectura: el texto rotado se endereza para poder leer renglones
      const cos = a! / t, sen = b! / t;
      const item = { x: e! * cos + f! * sen, y: e! * sen - f! * cos - t, t, s: it.str, px: e!, py: alto - f! };
      // Algunas etiquetas traen el texto dos veces (dos capas): se lee una
      if (!items.some((o) => o.s === item.s && Math.abs(o.px - item.px) < 2 && Math.abs(o.py - item.py) < 2)) items.push(item);
    }

    // Cada etiqueta se ancla en su SKU: su recuadro es el más pequeño que contiene el SKU
    const area = (c: Caja) => c.ancho * c.alto;
    const etiquetas = new Set<Caja>();
    for (const i of items) {
      if (!/SKU/i.test(i.s)) continue;
      const caja = cajas.filter((c) => i.px >= c.x && i.px <= c.x + c.ancho && i.py >= c.y && i.py <= c.y + c.alto).sort((a, b) => area(a) - area(b))[0];
      if (caja) etiquetas.add(caja);
      else console.warn(`  pág. ${n}: "${i.s}" no está dentro de ningún recuadro`);
    }
    cajasPorPagina[n] = [...etiquetas];
    const vistos = new Set<string>();
    const deLaPagina = [...etiquetas]
      .map((caja) => {
        const dentro = items.filter((i) => i.px >= caja.x && i.px < caja.x + caja.ancho && i.py >= caja.y && i.py <= caja.y + caja.alto);
        return { pagina: n, caja, ...leerEtiqueta(dentro) };
      })
      .filter((p) => p.sku || p.precio !== undefined || p.descripcion)
      .sort((a, b) => (Math.abs(a.caja.y - b.caja.y) < 40 ? a.caja.x - b.caja.x : a.caja.y - b.caja.y));
    for (const p of deLaPagina) {
      const clave = p.sku ?? `${p.descripcion}|${p.precio}`;
      if (vistos.has(clave)) continue; // etiqueta duplicada en la misma hoja
      vistos.add(clave);
      productos.push(p);
    }
    pagina.cleanup();
  }
  await tarea.destroy();
  return { paginas: doc.numPages, ancho, alto, productos, cajas: cajasPorPagina };
}

const correcciones = z.object({
  pdf: z.string().regex(/^[a-f0-9]{64}$/),
  productos: z.array(
    z.object({
      pagina: z.int().min(1),
      sku: z.string(), // el SKU que leyó el extractor en esa página
      motivo: z.string().min(1),
      cambio: z
        .object({
          sku: z.string().regex(/^\d{3,8}$/),
          descripcion: z.string().trim().min(1),
          precio: z.number().positive(),
          precioAntes: z.number().positive(),
        })
        .partial(),
    }),
  ),
});

/** Aplica correcciones verificadas a mano. Una corrección que no encuentra su producto detiene el proceso. */
export function corregir(productos: Producto[], datos: unknown, hashPdf: string): Producto[] {
  const c = correcciones.parse(datos);
  if (c.pdf !== hashPdf) throw new Error(`Las correcciones son de otro PDF (${c.pdf.slice(0, 12)}…, este es ${hashPdf.slice(0, 12)}…)`);
  const salida = productos.map((p) => ({ ...p, avisos: [...p.avisos] }));
  for (const k of c.productos) {
    const p = salida.find((x) => x.pagina === k.pagina && x.sku === k.sku);
    if (!p) throw new Error(`Corrección sin producto: pág. ${k.pagina}, SKU ${k.sku}`);
    Object.assign(p, k.cambio);
    p.avisos = [`corregido a mano: ${k.motivo}`];
  }
  return salida;
}

const idDe = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Agrupa páginas consecutivas con la misma categoría (mayoría de sus productos) en secciones. */
/** Producto del inventario: una entrada por SKU y descripción, con todas las páginas donde aparece. */
export interface ProductoInventario {
  id: string;
  sku?: string;
  descripcion: string;
  precio?: number;
  precioAntes?: number;
  categoria: string;
  paginas: number[];
  avisos: string[];
}

/**
 * Une las etiquetas repetidas (mismo SKU y precio de oferta en varias páginas) en un solo producto, con la
 * descripción más completa. Un SKU con otro precio es otro producto solo si su descripción también es otra
 * (el PDF repite algún SKU); con la misma descripción el dato es ambiguo y se detiene.
 */
export function inventario(productos: Producto[]): ProductoInventario[] {
  const lista: ProductoInventario[] = [];
  for (const p of productos) {
    const mismoSku = lista.filter((q) => q.sku === p.sku);
    if (mismoSku.length && !mismoSku.some((q) => q.precio === p.precio) && mismoSku.some((q) => q.descripcion === p.descripcion))
      throw new Error(`SKU ${p.sku} "${p.descripcion}" tiene precios de oferta distintos en las páginas ${mismoSku.flatMap((q) => q.paginas).join(', ')} y ${p.pagina}`);
    const igual = mismoSku.find((q) => q.precio === p.precio);
    if (igual) {
      if (p.descripcion.length > igual.descripcion.length) igual.descripcion = p.descripcion;
      // Una etiqueta puede omitir el "DE:" que otra imprime. Si dos etiquetas imprimen "DE:" distintos, no está confirmado: se omite
      if (igual.avisos.some((a) => a.startsWith('precio anterior distinto'))) {
        // ya se omitió
      } else if (igual.precioAntes !== undefined && p.precioAntes !== undefined && igual.precioAntes !== p.precioAntes) {
        igual.avisos = [...igual.avisos, `precio anterior distinto entre páginas (${igual.precioAntes} y ${p.precioAntes}): se omite`];
        delete igual.precioAntes;
      } else if (p.precioAntes !== undefined) igual.precioAntes = p.precioAntes;
      if (!igual.paginas.includes(p.pagina)) igual.paginas.push(p.pagina);
      continue;
    }
    const base = p.sku ?? 'sin-sku';
    const repetidos = lista.filter((q) => (q.sku ?? 'sin-sku') === base).length;
    lista.push({
      id: repetidos ? `${base}-${repetidos + 1}` : base,
      ...(p.sku && { sku: p.sku }),
      descripcion: p.descripcion,
      ...(p.precio !== undefined && { precio: p.precio }),
      ...(p.precioAntes !== undefined && { precioAntes: p.precioAntes }),
      categoria: categoriaDe(p.descripcion) ?? 'Otros',
      paginas: [p.pagina],
      avisos: p.avisos,
    });
  }
  return lista;
}

export function armarSecciones(
  productos: Producto[],
  paginas: number,
  dims: { ancho: number; alto: number },
  vigencia: { inicio: string; fin: string; confirmada: boolean },
) {
  const catPagina: string[] = [];
  for (let n = 1; n <= paginas; n++) {
    const votos = new Map<string, number>();
    for (const p of productos.filter((p) => p.pagina === n)) {
      const c = categoriaDe(p.descripcion);
      if (c) votos.set(c, (votos.get(c) ?? 0) + 1);
    }
    const ganadora = [...votos].sort((a, b) => b[1] - a[1])[0]?.[0];
    catPagina.push(ganadora ?? catPagina.at(-1) ?? 'Otros');
  }
  // Destacados: los de mayor descuento impreso (precio anterior contra oferta), una vez por producto
  const destacados = new Set<Producto>();
  for (const p of [...productos].filter((p) => p.precio && p.precioAntes).sort((a, b) => b.precioAntes! / b.precio! - a.precioAntes! / a.precio!)) {
    if (destacados.size >= DESTACADOS) break;
    if (![...destacados].some((d) => (d.sku ?? d.descripcion) === (p.sku ?? p.descripcion))) destacados.add(p);
  }
  const secciones = [];
  const usados = new Map<string, number>();
  for (let desde = 1; desde <= paginas; ) {
    const cat = catPagina[desde - 1]!;
    let hasta = desde;
    while (hasta < paginas && catPagina[hasta] === cat) hasta++;
    const base = idDe(cat);
    const k = (usados.get(base) ?? 0) + 1;
    usados.set(base, k);
    const pct = (v: number, total: number) => Math.round((v / total) * 10000) / 100;
    secciones.push({
      id: k === 1 ? base : `${base}-${k}`,
      categoria: cat,
      fuente: { tipo: 'pdf', archivo: ARCHIVO_REVISTA, paginas: [desde, hasta] as [number, number] },
      vigencia,
      zonas: productos
        .filter((p) => p.pagina >= desde && p.pagina <= hasta)
        .map((p) => {
          const x = Math.max(0, pct(p.caja.x, dims.ancho));
          const y = Math.max(0, pct(p.caja.y, dims.alto));
          return {
            pagina: p.pagina - desde + 1,
            x,
            y,
            ancho: Math.min(pct(p.caja.ancho, dims.ancho), 100 - x),
            alto: Math.min(pct(p.caja.alto, dims.alto), 100 - y),
            // Sin precio (p. ej. "GRATIS en la compra de…") es una promoción
            tipo: p.precio === undefined ? ('promocion' as const) : ('producto' as const),
            titulo: p.descripcion || `SKU ${p.sku}`,
            ...(p.sku ? { sku: p.sku } : {}),
            ...(destacados.has(p) ? { destacado: true } : {}),
            // Sin vigencia confirmada no hay precios (el esquema los rechaza)
            ...(vigencia.confirmada && p.precio !== undefined ? { precio: p.precio } : {}),
            ...(vigencia.confirmada && p.precioAntes !== undefined ? { precioAntes: p.precioAntes } : {}),
          };
        }),
    });
    desde = hasta + 1;
  }
  return secciones;
}

const pesos = (n?: number) => (n === undefined ? '—' : `$${n.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);

export function informe(productos: Producto[], secciones: ReturnType<typeof armarSecciones>, origen: string, vigencia: { inicio: string; fin: string }) {
  const skus = new Set(productos.map((p) => p.sku).filter(Boolean));
  const lineas = [
    `# Productos detectados en ${origen}`,
    '',
    `Generado por \`scripts/extraer-tabloide.ts\`. Vigencia impresa: **${vigencia.inicio} a ${vigencia.fin}**. Es la fecha que trae el PDF; la vigencia comercial que se publica está en \`content/fuentes/jg/fichas.json\`.`,
    '',
    `- **Productos:** ${productos.length} etiquetas distintas, ${skus.size} SKU únicos.`,
    `- **Corregidos a mano:** ${productos.filter((p) => p.avisos[0]?.startsWith('corregido')).length} (archivo de correcciones).`,
    `- **Con aviso del extractor:** ${productos.filter((p) => p.avisos.length && !p.avisos[0]!.startsWith('corregido')).length} (columna "Revisar").`,
    '',
    '## Categorías',
    '',
    '| Categoría | Páginas | Productos |',
    '|---|---|---:|',
    ...secciones.map((s) => `| ${s.categoria} | ${s.fuente.paginas[0]}–${s.fuente.paginas[1]} | ${s.zonas.length} |`),
    '',
    '## Destacados (mayor descuento impreso)',
    '',
    '| Pág. | SKU | Descripción | Oferta | Antes | Descuento |',
    '|---:|---|---|---:|---:|---:|',
    ...secciones.flatMap((s) =>
      s.zonas
        .filter((z) => z.destacado)
        .map(
          (z) =>
            `| ${s.fuente.paginas[0] + z.pagina - 1} | ${z.sku ?? '—'} | ${z.titulo.replace(/\|/g, '/')} | ${pesos(z.precio)} | ${pesos(z.precioAntes)} | ${Math.round((1 - z.precio! / z.precioAntes!) * 100)} % |`,
        ),
    ),
    '',
    '## Productos y precios',
    '',
    '| Pág. | SKU | Descripción | Oferta | Antes | Revisar |',
    '|---:|---|---|---:|---:|---|',
    ...productos.map(
      (p) => `| ${p.pagina} | ${p.sku ?? '—'} | ${p.descripcion.replace(/\|/g, '/') || '—'} | ${pesos(p.precio)} | ${pesos(p.precioAntes)} | ${p.avisos.join('; ')} |`,
    ),
    '',
  ];
  return lineas.join('\n');
}

if (import.meta.main) {
  try {
    const args = process.argv.slice(2);
    const opcion = (n: string) => {
      const i = args.indexOf(n);
      return i >= 0 ? args[i + 1] : undefined;
    };
    const ruta = args[0];
    const [inicio, fin] = (opcion('--vigencia') ?? '').split(':');
    if (!ruta || !inicio || !fin || !/^\d{4}-\d{2}-\d{2}$/.test(inicio) || !/^\d{4}-\d{2}-\d{2}$/.test(fin))
      throw new Error('Uso: node scripts/extraer-tabloide.ts <pdf> --vigencia AAAA-MM-DD:AAAA-MM-DD [--sin-confirmar] [--informe <md>] [--productos <json>] [--correcciones <json>]');
    const vigencia = { inicio, fin, confirmada: !args.includes('--sin-confirmar') };

    const r = await extraer(ruta);
    const archivoCorrecciones = opcion('--correcciones');
    if (archivoCorrecciones) {
      const hash = createHash('sha256').update(await readFile(ruta)).digest('hex');
      r.productos = corregir(r.productos, JSON.parse(await readFile(archivoCorrecciones, 'utf8')), hash);
    }
    const secciones = armarSecciones(r.productos, r.paginas, r, vigencia);
    console.log(`extraer: ${r.paginas} páginas, ${r.productos.length} productos, ${secciones.length} secciones`);
    for (const p of r.productos.filter((p) => p.avisos.length && !p.avisos[0]!.startsWith('corregido'))) console.warn(`  revisar pág. ${p.pagina} ${p.sku ?? ''}: ${p.avisos.join('; ')}`);

    const md = opcion('--informe');
    if (md) await writeFile(md, informe(r.productos, secciones, ruta.split(/[\\/]/).pop()!, vigencia));
    const salida = opcion('--productos');
    if (salida) {
      // Inventario: la fuente de datos de la revista editorial (scripts/revista-editorial.ts)
      const sha256 = createHash('sha256').update(await readFile(ruta)).digest('hex');
      const productos = inventario(r.productos);
      const datos = { pdf: { archivo: ARCHIVO_REVISTA, sha256, paginas: r.paginas }, vigenciaImpresa: { inicio, fin }, productos };
      await writeFile(salida, `${JSON.stringify(datos, null, 2)}\n`);
      console.log(`extraer: ${salida} con ${productos.length} productos`);
    }
    if (!md && !salida) console.log(JSON.stringify(r.productos, null, 1));
  } catch (e) {
    console.error(`extraer: ${(e as Error).message}`);
    process.exit(1);
  }
}
