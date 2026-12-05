/**
 * Paquete de aprobación comercial para JG: solo lee, no cambia el catálogo.
 *
 *   node scripts/aprobacion-comercial.ts      (requiere el PDF original en content/fuentes/jg/revista.pdf)
 *
 * Escribe en docs/aprobacion/: productos.csv, PRODUCTOS.md, OBSERVACIONES.md, fotos-*.jpg (hoja de contacto
 * de las fotos) y precios-*.jpg (recorte de cada etiqueta del tabloide junto al precio que publica la revista).
 * Verifica contra el tabloide original y contra content/catalogo.json; cualquier diferencia detiene el script.
 */
import sharp, { type OverlayOptions } from 'sharp';
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { corregir, extraer, inventario, type Producto as Etiqueta } from './extraer-tabloide.ts';
import { paginar, textoVigencia, unir, type Producto } from './revista-editorial.ts';

sharp.cache(false);
const PDF = 'content/fuentes/jg/revista.pdf';
const SALIDA = 'docs/aprobacion';

/** Términos de uso publicados por cada fabricante (consultados el 2026-12-05). Ninguno concede permiso a JG. */
export const DERECHOS: Record<string, { terminos: string; condicion: string; estado: string }> = {
  Rugo: { terminos: 'https://www.rugo.com.mx/', condicion: 'El sitio no publica términos de uso (solo aviso de privacidad).', estado: 'Pendiente: pedir autorización escrita a Rugo' },
  Rotoplas: {
    terminos: 'https://rotoplas.com.mx/terminos-y-condiciones/',
    condicion: 'Prohíbe copiar, reproducir o distribuir el contenido del sitio con fines comerciales; el uso de la marca requiere autorización previa por escrito.',
    estado: 'Pendiente: requiere autorización escrita de Rotoplas',
  },
  Coflex: {
    terminos: 'https://www.coflex.com.mx/contents/view/40',
    condicion: 'Todo el contenido, incluidas las imágenes, es propiedad de Coflex; prohíbe su reproducción, distribución y publicación.',
    estado: 'Pendiente: requiere autorización escrita de Coflex',
  },
  CATO: { terminos: 'https://cato.com.mx/', condicion: 'El sitio no publica términos de uso (solo aviso de privacidad).', estado: 'Pendiente: pedir autorización escrita a CATO' },
  Truper: {
    terminos: 'https://www.truper.com/terminos-y-condiciones/',
    condicion: 'Las imágenes son de Grupo Truper; solo permite uso personal, informativo o profesional no comercial. Reproducir o publicar requiere autorización previa y por escrito.',
    estado: 'Pendiente: requiere autorización escrita de Grupo Truper (Truper, Pretul, Foset)',
  },
  Calorex: { terminos: 'https://www.calorex.com.mx/', condicion: 'El sitio no publica términos de uso (solo aviso de privacidad).', estado: 'Pendiente: pedir autorización escrita a Calorex' },
  Impac: { terminos: 'https://impac.com.mx/', condicion: 'El sitio no publica términos de uso (solo aviso de privacidad).', estado: 'Pendiente: pedir autorización escrita a Impac' },
};
export const titular = (fuente: string) => {
  const t = Object.keys(DERECHOS).find((k) => fuente.startsWith(k));
  if (!t) throw new Error(`Fuente de foto sin términos registrados: ${fuente}`);
  return t;
};

/** Fotos donde aparece algo más que el producto (revisadas en la hoja de contacto). */
export const ACCESORIOS: Record<string, string> = {
  181045: 'La foto oficial muestra válvula, flotador, filtro y conexiones: confirmar que son los herrajes que incluye el producto.',
  181075: 'La foto oficial muestra válvula, flotador, filtro y conexiones: confirmar que son los herrajes que incluye el producto.',
  181085: 'La foto oficial muestra válvula, flotador, filtro y conexiones: confirmar que son los herrajes que incluye el producto.',
  250087: 'La foto incluye el lavabo Niza, la mezcladora y decoración, que no forman parte del gabinete.',
  250101: 'La foto muestra el gabinete con lavabo y mezcladora: confirmar si el precio incluye el lavabo Cuadrato.',
};

/** La coincidencia registrada no es del modelo exacto, o deja algo por confirmar. */
export const variantePorComprobar = (coincidencia: string) => !/exact/i.test(coincidencia) || /verificar|confirmar|no se distingue|no se ve/i.test(coincidencia);

const AVISOS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^sin precio$/, () => 'Sin precio en el tabloide: la revista lo muestra como "Promoción".'],
  [/^precio sin centavos$/, () => 'El tabloide imprime el precio sin centavos: confirmar el precio.'],
  [/^corregido a mano: (.*)$/, (m) => `Dato corregido a mano (${m[1]}): confirmar contra el recorte del tabloide.`],
  [/^varios SKU: (.*)$/, (m) => `La etiqueta trae otro SKU (${m[1]}), probablemente otra pieza del juego: confirmar cuál se vende.`],
  [/^cifras sin asignar: (.*)$/, (m) => `La etiqueta trae cifras sueltas (${m[1]}): confirmar el precio contra el recorte.`],
  [/^precio anterior distinto entre páginas \((.*)\): se omite$/, (m) => `Dos etiquetas imprimen precio anterior distinto (${m[1]}): no se muestra precio anterior.`],
];
export const observacionDeAviso = (a: string) => {
  for (const [re, f] of AVISOS) {
    const m = a.match(re);
    if (m) return f(m);
  }
  return a;
};

const pesos = (n?: number) => (n === undefined ? '' : `$${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const csv = (v: string | number | undefined) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const md = (s: string) => s.replace(/\|/g, '\\|');

interface Fila {
  p: Producto;
  paginaRevista: number;
  observaciones: string[];
  derechos?: (typeof DERECHOS)[string];
  variante: boolean;
}

export function filas(productos: Producto[]): Fila[] {
  const paginas = paginar(productos);
  return productos.map((p) => {
    const paginaRevista = paginas.findIndex((g) => g.productos.includes(p)) + 1;
    const f = p.ficha.foto;
    const variante = !!f && variantePorComprobar(f.coincidencia);
    const observaciones = [
      ...p.avisos.map(observacionDeAviso),
      ...(variante ? [`Variante por comprobar: ${f!.coincidencia}.`] : []),
      ...(ACCESORIOS[p.id] ? [ACCESORIOS[p.id]!] : []),
      ...(p.ficha.sinFoto ? [`Sin foto: ${p.ficha.sinFoto}`] : []),
      ...(p.paginas.length > 1 ? [`Aparece en ${p.paginas.length} páginas del tabloide con el mismo precio de oferta.`] : []),
    ];
    return { p, paginaRevista, observaciones, variante, ...(f && { derechos: DERECHOS[titular(f.fuente)] }) };
  });
}

// ── Verificación contra el tabloide ──

/** Números del texto de una página, sin "$", comas finales ni puntos sueltos. */
const numerosDe = (texto: string) => new Set(texto.split(/\s+/).map((t) => t.replace(/^\$/, '').replace(/\.$/, '')).filter((t) => /^\d[\d,]*$/.test(t)));
/** El precio aparece en el texto de la página: entero con comas y, si los hay, centavos. */
export function precioEnTexto(precio: number, numeros: Set<string>) {
  const [entero, centavos] = precio.toFixed(2).split('.');
  const conComas = Number(entero).toLocaleString('en-US');
  return numeros.has(conComas) && (centavos === '00' || numeros.has(centavos!));
}

async function abrirPdf() {
  const { getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const base = pathToFileURL(resolve('node_modules/pdfjs-dist')).href;
  return getDocument({ data: new Uint8Array(await readFile(PDF)), standardFontDataUrl: `${base}/standard_fonts/`, cMapUrl: `${base}/cmaps/`, cMapPacked: true, verbosity: 0 });
}

async function main() {
  if (!existsSync(PDF)) throw new Error(`Falta ${PDF}: copiar ahí Recursos/tabloides.pdf (no se versiona)`);
  const inv = JSON.parse(await readFile('content/fuentes/jg/productos.json', 'utf8'));
  const fichas = JSON.parse(await readFile('content/fuentes/jg/fichas.json', 'utf8'));
  const catalogo = JSON.parse(await readFile('content/catalogo.json', 'utf8'));
  const sha = createHash('sha256').update(await readFile(PDF)).digest('hex');
  if (sha !== inv.pdf.sha256) throw new Error(`El PDF no es el del inventario (${sha} ≠ ${inv.pdf.sha256})`);
  const v = fichas.vigencia;
  const vigencia = `${textoVigencia(v).replace(/^Ofertas del /, '')}${v.confirmada ? '' : ' (SIN CONFIRMAR)'}`;
  const productos = unir(inv.productos, fichas.productos);
  const tabla = filas(productos);
  const hallazgos: string[] = [];
  const ok: string[] = [];

  // 1. Extraer de nuevo el PDF original: el inventario no cambió desde que se generó
  console.log('aprobación: leyendo el tabloide original…');
  const r = await extraer(PDF);
  const etiquetas = corregir(r.productos, JSON.parse(await readFile('content/fuentes/jg/correcciones.json', 'utf8')), sha);
  const reextraido = inventario(etiquetas);
  const igual = JSON.stringify(reextraido) === JSON.stringify(inv.productos);
  (igual ? ok : hallazgos).push(igual ? `Extraer de nuevo el PDF original da el mismo inventario: ${reextraido.length} productos, mismos precios.` : 'El inventario guardado no coincide con una extracción nueva del PDF.');

  // 2. Cada etiqueta, contra el texto de su página (sin pasar por el extractor)
  const tarea = await abrirPdf();
  const doc = await tarea.promise;
  const texto = new Map<number, string>();
  for (let n = 1; n <= doc.numPages; n++) {
    const c = await (await doc.getPage(n)).getTextContent();
    texto.set(n, c.items.map((i) => ('str' in i ? i.str : '')).join(' '));
  }
  const corregidas = new Set(etiquetas.filter((e) => e.avisos.some((a) => a.startsWith('corregido a mano'))));
  let enTexto = 0;
  const idDe = (e: Etiqueta) =>
    inv.productos.find((p: Producto) => p.sku === e.sku && p.precio === e.precio && p.paginas.includes(e.pagina))?.id ??
    inv.productos.find((p: Producto) => p.descripcion === e.descripcion && p.paginas.includes(e.pagina))?.id;
  for (const e of etiquetas) {
    const id = idDe(e);
    if (!id) {
      hallazgos.push(`Pág. ${e.pagina}: etiqueta "${e.descripcion}" sin producto en el inventario.`);
      continue;
    }
    const t = texto.get(e.pagina)!;
    const nums = numerosDe(t);
    const fallas = [
      e.sku && !t.replace(/\s+/g, '').includes(e.sku) && 'SKU',
      e.precio !== undefined && !precioEnTexto(e.precio, nums) && `oferta ${pesos(e.precio)}`,
      e.precioAntes !== undefined && !precioEnTexto(e.precioAntes, nums) && `antes ${pesos(e.precioAntes)}`,
    ].filter(Boolean);
    if (!fallas.length) enTexto++;
    else if (corregidas.has(e)) continue; // capa oculta o texto en desorden: se revisa en el recorte
    else hallazgos.push(`SKU ${e.sku ?? '—'} (pág. ${e.pagina}): no aparece en el texto del PDF: ${fallas.join(', ')}.`);
  }
  ok.push(`${enTexto} de ${etiquetas.length} etiquetas: SKU, precio de oferta y precio anterior aparecen tal cual en el texto de su página. Las ${corregidas.size} corregidas a mano se revisan en el recorte.`);

  // 3. Duplicados
  const skus = new Map<string, string[]>();
  for (const p of inv.productos as Producto[]) if (p.sku) skus.set(p.sku, [...(skus.get(p.sku) ?? []), p.id]);
  const repetidos = [...skus].filter(([, ids]) => ids.length > 1);
  const descripciones = new Set<string>();
  for (const p of inv.productos as Producto[]) {
    const k = `${p.descripcion}|${p.precio}`;
    if (descripciones.has(k)) hallazgos.push(`Producto duplicado: ${p.descripcion} ${pesos(p.precio)}.`);
    descripciones.add(k);
  }
  ok.push(
    `Sin duplicados accidentales: ${new Set(inv.productos.map((p: Producto) => p.id)).size} ids únicos. ` +
      (repetidos.length ? `SKU repetido a propósito: ${repetidos.map(([s, ids]) => `${s} (${ids.join(', ')}: el PDF usa el mismo SKU para dos medidas con precios distintos)`).join('; ')}.` : ''),
  );

  // 4. Precio anterior: solo si toda etiqueta que imprime "DE:" imprime el mismo
  let conAntes = 0;
  for (const p of inv.productos as Producto[]) {
    const des = new Set(etiquetas.filter((e) => idDe(e) === p.id && e.precioAntes !== undefined).map((e) => e.precioAntes));
    if (p.precioAntes !== undefined) conAntes++;
    if (p.precioAntes !== undefined && (des.size !== 1 || !des.has(p.precioAntes) || p.precioAntes <= p.precio!)) hallazgos.push(`${p.id}: precio anterior no confirmado.`);
    if (p.precioAntes === undefined && des.size === 1) hallazgos.push(`${p.id}: el tabloide imprime precio anterior y no se publica.`);
  }
  ok.push(`${conAntes} productos con precio anterior, todos impresos igual en cada etiqueta y mayores que la oferta; ${inv.productos.length - conAntes} sin precio anterior.`);

  // 5. El catálogo publica exactamente esos precios
  const zonas = catalogo.secciones.flatMap((s: { zonas: { titulo: string; sku?: string; precio?: number; precioAntes?: number }[] }) => s.zonas);
  for (const p of productos) {
    const z = zonas.filter((z: { titulo: string; sku?: string }) => z.titulo.endsWith(p.descripcion) && z.sku === (/^\d{3,8}$/.test(p.sku ?? '') ? p.sku : undefined));
    // Sin foto oficial el producto no va en la revista: 0 zonas
    const esperadas = p.ficha.foto ? 1 : 0;
    if (z.length !== esperadas) hallazgos.push(`${p.id}: ${z.length} zonas en content/catalogo.json (se espera ${esperadas}).`);
    else if (!esperadas) continue;
    else if (z[0].precio !== p.precio || z[0].precioAntes !== p.precioAntes) hallazgos.push(`${p.id}: content/catalogo.json publica ${pesos(z[0].precio)} / ${pesos(z[0].precioAntes)}.`);
  }
  const publicados = productos.filter((p) => p.ficha.foto).length;
  if (zonas.length !== publicados) hallazgos.push(`content/catalogo.json tiene ${zonas.length} zonas para ${publicados} productos con foto.`);
  ok.push(`content/catalogo.json: ${zonas.length} zonas, una por producto con foto, con el mismo precio de oferta y anterior que el tabloide; los ${inv.productos.length - publicados} sin foto no se publican.`);
  if (existsSync('dist/index.html')) {
    const html = await readFile('dist/index.html', 'utf8');
    const mx = new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' });
    const faltan = productos.filter((p) => p.ficha.foto && p.precio !== undefined && !html.includes(mx.format(p.precio)));
    (faltan.length ? hallazgos : ok).push(faltan.length ? `dist/index.html no muestra el precio de ${faltan.map((p) => p.id).join(', ')}.` : 'El sitio construido (dist/index.html) muestra el precio de oferta de cada producto publicado con precio.');
  }

  // ── Salidas ──
  await rm(SALIDA, { recursive: true, force: true });
  await mkdir(SALIDA, { recursive: true });

  const cab = ['SKU', 'Nombre', 'Marca', 'Modelo', 'Precio de oferta', 'Precio anterior', 'Vigencia', 'Categoría', 'Página revista', 'Página tabloide', 'Fotografía', 'Fuente de la fotografía', 'Página de la fotografía', 'Autorización de la fotografía', 'Observaciones'];
  const valores = (f: Fila) => [
    f.p.sku ?? '',
    f.p.descripcion,
    f.p.ficha.marca ?? '',
    f.p.ficha.modelo ?? '',
    f.p.precio?.toFixed(2) ?? 'Sin precio (Promoción)',
    f.p.precioAntes?.toFixed(2) ?? '',
    vigencia,
    f.p.categoria,
    f.paginaRevista || 'No va en la revista (sin foto)',
    f.p.paginas.join(', '),
    f.p.ficha.foto ? 'Sí' : 'No',
    f.p.ficha.foto?.fuente ?? '',
    f.p.ficha.foto?.pagina ?? '',
    f.derechos?.estado ?? '',
    f.observaciones.join(' '),
  ];
  // BOM: Excel abre el UTF-8 con acentos
  await writeFile(`${SALIDA}/productos.csv`, '﻿' + [cab, ...tabla.map(valores)].map((l) => l.map(csv).join(',')).join('\r\n') + '\r\n');

  await writeFile(
    `${SALIDA}/PRODUCTOS.md`,
    [
      '# Productos para aprobación comercial',
      '',
      `Generado por \`scripts/aprobacion-comercial.ts\`. Vigencia de todos: **${vigencia}**. Precios del tabloide original (SHA-256 \`${sha.slice(0, 16)}…\`). Misma información en \`productos.csv\`.`,
      '',
      '| SKU | Producto | Marca · modelo | Oferta | Antes | Categoría | Pág. revista | Pág. tabloide | Foto | Observaciones |',
      '|---|---|---|---:|---:|---|---:|---|---|---|',
      ...tabla.map(
        (f) =>
          `| ${f.p.sku ?? '—'} | ${md(f.p.descripcion)} | ${md([f.p.ficha.marca, f.p.ficha.modelo].filter(Boolean).join(' · ') || '—')} | ${pesos(f.p.precio) || 'Promoción'} | ${pesos(f.p.precioAntes) || '—'} | ${f.p.categoria} | ${f.paginaRevista} | ${f.p.paginas.join(', ')} | ${f.p.ficha.foto ? titular(f.p.ficha.foto.fuente) : 'no'} | ${md(f.observaciones.join(' ')) || '—'} |`,
      ),
      '',
    ].join('\n'),
  );

  const lista = (titulo: string, sel: Fila[], txt: (f: Fila) => string) => [`## ${titulo} (${sel.length})`, '', ...(sel.length ? sel.map((f) => `- **${f.p.sku ?? f.p.id}** ${f.p.descripcion} — ${txt(f)}`) : ['Ninguno.']), ''];
  const conFoto = tabla.filter((f) => f.p.ficha.foto);
  const porTitular = Object.entries(DERECHOS).map(([t, d]) => ({ t, d, n: conFoto.filter((f) => titular(f.p.ficha.foto!.fuente) === t) }));
  await writeFile(
    `${SALIDA}/OBSERVACIONES.md`,
    [
      '# Observaciones para JG',
      '',
      'Generado por `scripts/aprobacion-comercial.ts`. Cada punto necesita una respuesta de JG antes de publicar.',
      '',
      '## Verificación de precios contra el tabloide original',
      '',
      ...ok.map((o) => `- ✅ ${o}`),
      ...hallazgos.map((h) => `- ❌ ${h}`),
      '',
      ...lista('Precios y datos por confirmar', tabla.filter((f) => f.p.avisos.length), (f) => f.p.avisos.map(observacionDeAviso).join(' ')),
      ...lista('Fotos cuya variante debe comprobarse', tabla.filter((f) => f.variante), (f) => `${f.p.ficha.foto!.modelo}: ${f.p.ficha.foto!.coincidencia}.`),
      ...lista('Fotos donde aparecen accesorios u otros productos', tabla.filter((f) => ACCESORIOS[f.p.id]), (f) => ACCESORIOS[f.p.id]!),
      `## Fotos que necesitan autorización (${conFoto.length}: todas)`,
      '',
      'Que JG venda el producto no le da derechos sobre las fotografías del fabricante. Ninguna tiene autorización escrita.',
      '',
      '| Titular | Fotos | Términos publicados | Condición | Estado |',
      '|---|---:|---|---|---|',
      ...porTitular.map(({ t, d, n }) => `| ${t} | ${n.length} | ${d.terminos} | ${d.condicion} | ${d.estado} |`),
      '',
      ...lista('Productos sin fotografía', tabla.filter((f) => f.p.ficha.sinFoto), (f) => f.p.ficha.sinFoto!),
    ].join('\n'),
  );

  // Hoja de contacto de las fotos, con sus banderas
  const W = 300, H = 380, COL = 6, FIL = 4;
  const lineas = (f: Fila) => [
    [`${f.p.sku} · pág. ${f.paginaRevista}`, '#002E70', 15, 'bold'],
    [f.p.descripcion.slice(0, 44), '#222', 11, 'normal'],
    [`Modelo: ${f.p.ficha.foto!.modelo}`.slice(0, 46), '#222', 11, 'normal'],
    [`Fuente: ${f.p.ficha.foto!.fuente}`.slice(0, 46), '#555', 11, 'normal'],
    ...(f.variante ? [['VARIANTE POR COMPROBAR', '#B00020', 12, 'bold']] : []),
    ...(ACCESORIOS[f.p.id] ? [['APARECEN ACCESORIOS', '#B35C00', 12, 'bold']] : []),
    ['AUTORIZACIÓN PENDIENTE', '#666', 11, 'bold'],
  ] as [string, string, number, string][];
  for (let h = 0; h * COL * FIL < conFoto.length; h++) {
    const capas: OverlayOptions[] = [];
    for (const [i, f] of conFoto.slice(h * COL * FIL, (h + 1) * COL * FIL).entries()) {
      const x = (i % COL) * W, y = Math.floor(i / COL) * H;
      const marco = f.variante || ACCESORIOS[f.p.id] ? '#B00020' : '#ccc';
      capas.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect x="2" y="2" width="${W - 4}" height="${H - 4}" fill="#fff" stroke="${marco}" stroke-width="3"/></svg>`), left: x, top: y });
      capas.push({ input: await sharp(`content/fuentes/jg/fotos/${f.p.id}.webp`).resize(W - 20, 200, { fit: 'contain', background: '#fff' }).flatten({ background: '#fff' }).toBuffer(), left: x + 10, top: y + 8 });
      const txt = lineas(f).map(([t, c, s, w], k) => `<text x="10" y="${20 + k * 18}" font-family="Arial" font-size="${s}" font-weight="${w}" fill="${c}">${esc(t)}</text>`).join('');
      capas.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W - 6}" height="${H - 214}">${txt}</svg>`), left: x + 3, top: y + 210 });
    }
    await sharp({ create: { width: W * COL, height: H * FIL, channels: 3, background: '#eee' } }).composite(capas).jpeg({ quality: 82 }).toFile(`${SALIDA}/fotos-${h + 1}.jpg`);
  }

  // Recorte de cada etiqueta del tabloide junto al precio que publica la revista
  const { createCanvas } = await import('@napi-rs/canvas');
  const ESCALA = 2, CW = 470, CH = 340, CC = 4, CF = 6;
  const porPagina = new Map<number, Buffer>();
  const celdas: OverlayOptions[][] = [];
  const porId = new Map(tabla.map((f) => [f.p.id, f]));
  const ordenadas = [...etiquetas].sort((a, b) => (porId.get(idDe(a)!)?.paginaRevista ?? 0) - (porId.get(idDe(b)!)?.paginaRevista ?? 0) || a.pagina - b.pagina);
  for (const [i, e] of ordenadas.entries()) {
    if (!porPagina.has(e.pagina)) {
      const pg = await doc.getPage(e.pagina);
      const vista = pg.getViewport({ scale: ESCALA });
      const canvas = createCanvas(Math.round(vista.width), Math.round(vista.height));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await pg.render({ canvasContext: ctx as never, canvas: canvas as never, viewport: vista }).promise;
      porPagina.set(e.pagina, await canvas.encode('png'));
      pg.cleanup();
    }
    const img = porPagina.get(e.pagina)!;
    const { width = 0, height = 0 } = await sharp(img).metadata();
    const m = 6;
    const left = Math.max(0, Math.floor((e.caja.x - m) * ESCALA)), top = Math.max(0, Math.floor((e.caja.y - m) * ESCALA));
    const recorte = await sharp(img)
      .extract({ left, top, width: Math.min(width - left, Math.ceil((e.caja.ancho + 2 * m) * ESCALA)), height: Math.min(height - top, Math.ceil((e.caja.alto + 2 * m) * ESCALA)) })
      .resize(CW - 20, 220, { fit: 'contain', background: '#fff' })
      .toBuffer();
    const f = porId.get(idDe(e)!)!;
    const corr = corregidas.has(e);
    const t = [
      [`Revista pág. ${f.paginaRevista} · Tabloide pág. ${e.pagina} · SKU ${f.p.sku ?? '—'}`, '#002E70', 14, 'bold'],
      [f.p.descripcion.slice(0, 66), '#222', 12, 'normal'],
      [`Publica: ${pesos(f.p.precio) || 'Promoción'}${f.p.precioAntes ? `   Antes: ${pesos(f.p.precioAntes)}` : '   (sin precio anterior)'}`, '#000', 16, 'bold'],
      // La nota en rojo, partida en renglones de 80 caracteres
      ...(f.p.avisos.map(observacionDeAviso).join(' ').match(/.{1,80}(s|$)/g) ?? []).slice(0, 2).map((l) => [l.trim(), '#B00020', 11, 'bold']),
    ] as [string, string, number, string][];
    const n = Math.floor(i / (CC * CF)), k = i % (CC * CF);
    const x = (k % CC) * CW, y = Math.floor(k / CC) * CH;
    (celdas[n] ??= []).push(
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW}" height="${CH}"><rect x="2" y="2" width="${CW - 4}" height="${CH - 4}" fill="#fff" stroke="${corr || f.p.avisos.length ? '#B00020' : '#ccc'}" stroke-width="3"/></svg>`), left: x, top: y },
      { input: recorte, left: x + 10, top: y + 8 },
      { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${CW - 6}" height="${CH - 234}">${t.map(([s, c, z, w], j) => `<text x="8" y="${18 + j * 21 - Math.max(0, j - 2) * 6}" font-family="Arial" font-size="${z}" font-weight="${w}" fill="${c}">${esc(s)}</text>`).join('')}</svg>`), left: x + 3, top: y + 232 },
    );
  }
  for (const [n, capas] of celdas.entries())
    await sharp({ create: { width: CW * CC, height: CH * CF, channels: 3, background: '#eee' } }).composite(capas).jpeg({ quality: 72 }).toFile(`${SALIDA}/precios-${n + 1}.jpg`);
  await tarea.destroy();

  const pesoKb = Math.round((await Promise.all((await readdir(SALIDA)).map(async (a) => (await readFile(`${SALIDA}/${a}`)).length))).reduce((a, b) => a + b, 0) / 1024);
  for (const o of ok) console.log(`  ✓ ${o}`);
  for (const h of hallazgos) console.error(`  ✗ ${h}`);
  console.log(`aprobación: ${tabla.length} productos, ${conFoto.length} fotos, ${etiquetas.length} etiquetas → ${SALIDA}/ [${pesoKb} KB]`);
  if (hallazgos.length) throw new Error(`${hallazgos.length} diferencia(s) contra el tabloide: revisar antes de aprobar`);
}

if (import.meta.main) {
  try {
    await main();
  } catch (e) {
    console.error(`aprobación: ${(e as Error).message}`);
    process.exit(1);
  }
}
