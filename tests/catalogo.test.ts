import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { existsSync } from 'node:fs';
import sharp from 'sharp';
import { ANCHO_ZOOM, areaEncajada, generar, zonaEnLienzo } from '../scripts/catalogo.ts';
import { crearPdf, type PaginaPdf } from '../scripts/qa/pdf-prueba.ts';

const HOY = '2026-12-04';
const VIGENTE = { inicio: '2026-12-01', fin: '2026-12-31', confirmada: true };
let raiz = '';
afterEach(async () => {
  await rm(raiz, { recursive: true, force: true });
  raiz = '';
});

/** Escribe catalogo.json y fuentes; una segunda llamada en la misma prueba reutiliza la carpeta. */
async function proyecto(secciones: unknown[], archivos: Record<string, Buffer> = {}, revista: Record<string, unknown> = {}, promociones: unknown[] = []) {
  raiz ||= await mkdtemp(join(tmpdir(), 'banquetazo-'));
  await mkdir(join(raiz, 'content/fuentes'), { recursive: true });
  for (const [ruta, datos] of Object.entries(archivos)) {
    await mkdir(join(raiz, 'content/fuentes', ruta, '..'), { recursive: true });
    await writeFile(join(raiz, 'content/fuentes', ruta), datos);
  }
  await writeFile(
    join(raiz, 'content/catalogo.json'),
    JSON.stringify({
      sitio: { titulo: 'Tienda — Especial', descripcion: 'Prueba.' },
      tienda: { nombre: 'Tienda de prueba', ciudad: 'Sabinas, Coahuila', whatsapp: '528610000000' },
      evento: { nombre: 'Banquetazo', edicion: '2026', selloAutorizado: false },
      revista: { titulo: 'Especial 2026', lienzo: { ancho: 1296, alto: 864 }, fondo: '#FFFFFF', ...revista },
      secciones,
      promociones,
    }),
  );
}

const seccion = (id: string, vigencia: { inicio: string; fin: string; confirmada: boolean }, extra: Record<string, unknown> = {}) => ({
  id,
  categoria: 'Portada',
  fuente: { tipo: 'imagenes', archivos: [`${id}/p1.png`] },
  vigencia,
  zonas: [],
  ...extra,
});
const roja = (ancho: number, alto: number) => sharp({ create: { width: ancho, height: alto, channels: 3, background: '#d40526' } }).png().toBuffer();
const pdf = (n: number, ancho = 1296, alto = 864) =>
  crearPdf(Array.from({ length: n }, (): PaginaPdf => ({ ancho, alto, ops: [{ tipo: 'rect', x: 0, y: 0, ancho, alto, relleno: [0.2, 0.22, 0.62] }] })));
const pixel = async (ruta: string, x: number, y: number) => {
  const { data, info } = await sharp(ruta).raw().toBuffer({ resolveWithObject: true });
  const i = (y * info.width + x) * info.channels;
  return [data[i]!, data[i + 1]!, data[i + 2]!];
};
const sha = (b: Buffer) => createHash('sha256').update(b).digest('hex');

describe('geometría del lienzo', () => {
  it('una página vertical queda centrada y completa (sin recortar) en el lienzo 3:2', () => {
    const area = areaEncajada({ ancho: 600, alto: 1800 }, { ancho: 1296, alto: 864 });
    expect(area).toMatchObject({ y: 0, alto: 100 });
    expect(area.ancho).toBeCloseTo((288 / 1296) * 100);
    expect(area.x).toBeCloseTo((100 - area.ancho) / 2);
  });

  it('traslada una zona de la página original al lienzo', () => {
    expect(zonaEnLienzo({ x: 0, y: 10, ancho: 100, alto: 20 }, { x: 25, y: 0, ancho: 50, alto: 100 })).toEqual({ x: 25, y: 10, ancho: 50, alto: 20 });
  });
});

describe('pipeline del catálogo', () => {
  it('sin secciones genera un manifiesto vacío con el lienzo 3:2', async () => {
    await proyecto([]);
    const m = await generar({ raiz, hoy: HOY });
    expect(m).toMatchObject({ paginas: [], zonas: [], lienzo: { ancho: 1296, alto: 864 } });
    expect(JSON.parse(await readFile(join(raiz, 'public/catalogo/paginas.json'), 'utf8')).generado).toBe(HOY);
  });

  it('falla si un archivo referenciado no existe', async () => {
    await proyecto([seccion('a', VIGENTE)]);
    await expect(generar({ raiz, hoy: HOY })).rejects.toThrow(/Faltan archivos[\s\S]*a\/p1\.png/);
  });

  it('no exige los archivos de lo vencido (el PDF vencido puede quedar fuera del repositorio)', async () => {
    await proyecto([seccion('vencida', { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true })], {}, { pdfCompleto: 'jg/revista.pdf' });
    const m = await generar({ raiz, hoy: HOY });
    expect(m.paginas).toEqual([]);
    expect(m.omitidas).toEqual([{ seccion: 'vencida', motivo: 'fuera de vigencia (2026-11-13 a 2026-11-17)' }]);
  });

  it('SKU y destacado pasan al manifiesto; el SKU va en el mensaje de WhatsApp', async () => {
    const zona = { pagina: 1, x: 0, y: 0, ancho: 10, alto: 10, tipo: 'producto', titulo: 'TINACO 600L', sku: '224823', destacado: true, precioImpreso: true };
    await proyecto([seccion('a', VIGENTE, { zonas: [zona] })], { 'a/p1.png': await roja(1296, 864) });
    const [z] = (await generar({ raiz, hoy: HOY })).zonas;
    expect(z).toMatchObject({ sku: '224823', destacado: true, precioImpreso: true });
    expect(decodeURIComponent(z!.href)).toContain('Hola, vi "TINACO 600L" (SKU 224823) en la revista Especial 2026 (pág. 1)');
  });

  it('un catálogo inválido detiene el build', async () => {
    await proyecto([{ id: 'MAL ID' }]);
    await expect(generar({ raiz, hoy: HOY })).rejects.toThrow(/no es válido/);
  });

  it('omite secciones vencidas o sin confirmar: sus precios no se publican', async () => {
    await proyecto(
      [
        seccion('vencida', { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true }, {
          categoria: 'Herramientas',
          zonas: [{ pagina: 1, x: 10, y: 10, ancho: 20, alto: 20, tipo: 'producto', titulo: 'Taladro', precio: 999 }],
        }),
        seccion('pendiente', { inicio: '2026-12-01', fin: '2026-12-31', confirmada: false }),
      ],
      { 'vencida/p1.png': await roja(300, 200), 'pendiente/p1.png': await roja(300, 200) },
    );
    const m = await generar({ raiz, hoy: HOY });
    expect(m.omitidas.map((o) => o.motivo)).toEqual(['fuera de vigencia (2026-11-13 a 2026-11-17)', 'vigencia sin confirmar']);
    expect(m.paginas).toEqual([]);
    expect(JSON.stringify(m)).not.toMatch(/999|Taladro/);
  });

  it('flujo B: imagen vertical → página, zoom y miniatura del lienzo, con bandas de fondo y zona trasladada', async () => {
    await proyecto(
      [
        seccion('vertical', VIGENTE, {
          categoria: 'Herramientas',
          zonas: [{ pagina: 1, x: 0, y: 50, ancho: 100, alto: 25, tipo: 'producto', titulo: 'Martillo', precio: 120 }],
        }),
      ],
      { 'vertical/p1.png': await roja(600, 1800) },
    );
    const m = await generar({ raiz, hoy: HOY });
    expect(m.paginas).toHaveLength(1);
    const p = m.paginas[0]!;
    expect(p).toMatchObject({ n: 1, categoria: 'Herramientas', origen: { ancho: 600, alto: 1800 } });

    const dir = join(raiz, 'public/catalogo/p');
    for (const [ancho, alto] of [[1600, 1067], [800, 533], [240, 160]])
      expect(await sharp(join(dir, `${p.clave}-${ancho}.webp`)).metadata()).toMatchObject({ width: ancho, height: alto, format: 'webp' });
    // Sin recorte: los costados son fondo blanco y el centro conserva el rojo del original
    const zoom = join(dir, `${p.clave}-${ANCHO_ZOOM}.webp`);
    expect((await pixel(zoom, 20, 500)).every((c) => c > 240)).toBe(true);
    const [r, g] = await pixel(zoom, 800, 500);
    expect(r).toBeGreaterThan(180);
    expect(g).toBeLessThan(60);

    const z = m.zonas[0]!;
    expect(z).toMatchObject({ n: 1, precio: 120, externo: true, caja: { y: 50, alto: 25 } });
    expect(z.caja.x).toBeCloseTo(38.889, 2);
    expect(z.href).toBe(`https://wa.me/528610000000?text=${encodeURIComponent('Hola, vi "Martillo" en la revista Especial 2026 (pág. 1) y me interesa.')}`);
    const css = await readFile(join(raiz, 'public/catalogo/catalogo.css'), 'utf8');
    expect(css).toContain(`.zona--vertical-1 { left: ${z.caja.x}%; top: 50%;`);
    expect(css).toContain('.hoja { aspect-ratio: 1296 / 864; }');
    expect(existsSync(join(raiz, 'public/catalogo/og.jpg'))).toBe(false); // la vista previa es fija de la marca (scripts/og.ts)
  });

  it('flujo A: un PDF dividido por rangos, copia descargable y original intacto', async () => {
    const original = pdf(5);
    await proyecto(
      [
        seccion('portada', VIGENTE, { fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [1, 1] } }),
        seccion('tinacos', VIGENTE, { categoria: 'Tinacos', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [3, 5] } }),
      ],
      { 'revista.pdf': original },
      { pdfCompleto: 'revista.pdf' },
    );
    const m = await generar({ raiz, hoy: HOY });
    expect(m.paginas.map((p) => `${p.seccion}#${p.origen.pagina}`)).toEqual(['portada#1', 'tinacos#3', 'tinacos#4', 'tinacos#5']);
    expect(m.secciones).toEqual([
      { id: 'portada', categoria: 'Portada', desde: 1, hasta: 1 },
      { id: 'tinacos', categoria: 'Tinacos', desde: 2, hasta: 4 },
    ]);
    expect(m.pdfCompleto).toBe('/pdf/revista.pdf');
    expect(sha(await readFile(join(raiz, 'public/pdf/revista.pdf')))).toBe(sha(original));
    expect(sha(await readFile(join(raiz, 'content/fuentes/revista.pdf')))).toBe(sha(original));
    // La página del PDF (azul, ya 3:2) llena el lienzo de borde a borde
    const [r, , b] = await pixel(join(raiz, 'public/catalogo/p', `${m.paginas[1]!.clave}-800.webp`), 3, 3);
    expect(r).toBeLessThan(80);
    expect(b).toBeGreaterThan(120);
  });

  it('falla si el rango pide más páginas de las que tiene el PDF', async () => {
    await proyecto([seccion('c', VIGENTE, { fuente: { tipo: 'pdf', archivo: 'r.pdf', paginas: [2, 9] } })], { 'r.pdf': pdf(3) });
    await expect(generar({ raiz, hoy: HOY })).rejects.toThrow(/hasta la página 9 pero r\.pdf tiene 3/);
  });

  it('promociones: banner vertical entero en WebP 360/720 con WhatsApp; vencidas y sin confirmar no se publican', async () => {
    const vencida = { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true };
    await proyecto([], { 'promo/v.png': await roja(378, 1134), 'promo/h.png': await roja(1134, 378) }, {}, [
      { id: 'vertical', campana: 'Mega Fin', titulo: 'Hasta 30% OFF', archivo: 'promo/v.png', vigencia: { inicio: '2026-12-04', fin: '2026-12-07', confirmada: true } },
      { id: 'horizontal', campana: 'Mega Fin', titulo: '15% Rugo', archivo: 'promo/h.png', vigencia: VIGENTE },
      { id: 'vencida', campana: 'Mega Fin', titulo: 'Vieja 999', archivo: 'promo/v.png', vigencia: vencida },
      { id: 'pendiente', campana: 'Mega Fin', titulo: 'Pendiente 888', archivo: 'promo/v.png', vigencia: { ...VIGENTE, confirmada: false } },
    ]);
    const m = await generar({ raiz, hoy: HOY });
    expect(m.promociones.map((p) => p.id)).toEqual(['vertical', 'horizontal']);
    expect(m.omitidas.map((o) => o.seccion)).toEqual(['vencida', 'pendiente']);
    expect(JSON.stringify(m.promociones)).not.toMatch(/999|888/);
    const [v, h] = m.promociones;
    expect(v).toMatchObject({ desde: '2026-12-04', hasta: '2026-12-07', ancho: 378, alto: 1134 });
    expect(Object.keys(v!.src)).toEqual(['360']); // el original (378 px) no alcanza para 720
    expect(Object.keys(h!.src)).toEqual(['800']);
    // Se reduce sin recortar
    expect(await sharp(join(raiz, 'public', v!.src[360]!)).metadata()).toMatchObject({ width: 360, height: 1080, format: 'webp' });
    expect(v!.href).toBe(`https://wa.me/528610000000?text=${encodeURIComponent('Hola, me interesa la promoción Mega Fin: Hasta 30% OFF.')}`);
    // Al vencer, su archivo desaparece de public/
    await proyecto([], {}, {}, []);
    await generar({ raiz, hoy: HOY });
    expect(await readdir(join(raiz, 'public/catalogo/promo'))).toEqual([]);
  });

  it('reutiliza las páginas ya generadas y borra las que dejan de usarse', async () => {
    await proyecto([seccion('a', VIGENTE), seccion('b', VIGENTE)], { 'a/p1.png': await roja(300, 200), 'b/p1.png': await roja(200, 300) });
    const clave = (await generar({ raiz, hoy: HOY })).paginas[1]!.clave;
    expect(await readdir(join(raiz, 'public/catalogo/p'))).toHaveLength(6);
    await proyecto([seccion('b', VIGENTE)]);
    expect((await generar({ raiz, hoy: HOY })).paginas[0]!.clave).toBe(clave);
    expect((await readdir(join(raiz, 'public/catalogo/p'))).sort()).toEqual([1600, 240, 800].map((w) => `${clave}-${w}.webp`));
  });
});
