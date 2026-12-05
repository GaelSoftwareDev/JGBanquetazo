import { describe, expect, it } from 'vitest';
import { CATEGORIAS, destacados, paginar, RETICULA, secciones, tarjeta, textoVigencia, unir, type Producto } from '../scripts/revista-editorial.ts';
import { catalogoSchema } from '../src/lib/esquema.ts';
import { readFileSync } from 'node:fs';

const prod = (id: string, categoria: string, precio?: number, precioAntes?: number, foto = false): Producto => ({
  id,
  sku: id,
  descripcion: `PRODUCTO ${id}`,
  ...(precio !== undefined && { precio }),
  ...(precioAntes !== undefined && { precioAntes }),
  categoria,
  paginas: [1],
  avisos: [],
  ficha: foto
    ? { marca: 'Rugo', foto: { imagen: 'https://x.mx/a.jpg', pagina: 'https://x.mx/', fuente: 'Rugo', modelo: '7-C', coincidencia: 'exacto', autorizacion: 'pendiente' } }
    : { sinFoto: 'sin foto oficial' },
});
const DIC = { inicio: '2026-12-04', fin: '2026-12-07', confirmada: true };

describe('revista editorial', () => {
  it('cada producto necesita su ficha y cada ficha su producto', () => {
    const base = [{ id: '1001', descripcion: 'A', categoria: 'Plomería', paginas: [1], avisos: [] }];
    expect(() => unir(base, {})).toThrow(/Sin ficha: 1001/);
    expect(() => unir(base, { 1001: { sinFoto: 'x' }, 9999: { sinFoto: 'x' } })).toThrow(/Sin producto: 9999/);
  });

  it('páginas por categoría en orden fijo, 4 productos por página', () => {
    const lista = [...Array.from({ length: 5 }, (_, i) => prod(`10${i}`, 'Plomería', 10)), prod('200', 'Tinacos y cisternas', 10)];
    expect(paginar(lista).map((p) => [p.categoria, p.n, p.total, p.productos.length])).toEqual([
      ['Tinacos y cisternas', 1, 1, 1],
      ['Plomería', 1, 2, 4],
      ['Plomería', 2, 2, 1],
    ]);
    expect(CATEGORIAS[0]).toBe('Tinacos y cisternas');
  });

  it('las tarjetas caben en la retícula y no se enciman', () => {
    const t = Array.from({ length: 4 }, (_, i) => tarjeta(i));
    expect(t[3]!.x + t[3]!.ancho).toBeCloseTo(RETICULA.x + RETICULA.ancho);
    expect(t[3]!.y + t[3]!.alto).toBeCloseTo(RETICULA.y + RETICULA.alto);
    const encima = (a: (typeof t)[number], b: (typeof t)[number]) => a.x < b.x + b.ancho && b.x < a.x + a.ancho && a.y < b.y + b.alto && b.y < a.y + a.alto;
    for (const [i, a] of t.entries()) for (const b of t.slice(i + 1)) expect(encima(a, b)).toBe(false);
  });

  it('zonas: una por tarjeta con SKU, precios del tabloide y destacados por descuento; válidas para el esquema', () => {
    const lista = [prod('1001', 'Plomería', 100, 200), prod('1002', 'Plomería', 100, 110), prod('6398', 'Construcción')];
    const s = secciones(paginar(lista), DIC, destacados(lista));
    expect(s.map((x) => [x.id, x.fuente.archivos])).toEqual([
      ['plomeria', ['jg/revista/plomeria-1.webp']],
      ['construccion', ['jg/revista/construccion-1.webp']],
    ]);
    expect(s[0]!.zonas[0]).toMatchObject({ pagina: 1, tipo: 'producto', sku: '1001', precio: 100, precioAntes: 200, destacado: true, precioImpreso: true });
    expect(s[1]!.zonas[0]).toMatchObject({ tipo: 'promocion' });
    expect(s[1]!.zonas[0]).not.toHaveProperty('precio');
    const catalogo = JSON.parse(readFileSync('content/catalogo.json', 'utf8'));
    expect(catalogoSchema.safeParse({ ...catalogo, secciones: s }).success).toBe(true);
  });

  it('sin vigencia confirmada no se escriben precios', () => {
    const s = secciones(paginar([prod('1001', 'Plomería', 100, 200)]), { ...DIC, confirmada: false }, new Set());
    expect(s[0]!.zonas[0]).not.toHaveProperty('precio');
    expect(s[0]!.zonas[0]).not.toHaveProperty('precioAntes');
  });

  it('texto de la vigencia', () => {
    expect(textoVigencia(DIC)).toBe('Ofertas del 4 al 7 de diciembre de 2026');
    expect(textoVigencia({ inicio: '2026-11-28', fin: '2026-12-02' })).toBe('Ofertas del 28 de noviembre al 2 de diciembre de 2026');
  });

  it('el contenido real: 4–7 dic confirmada y cada foto con procedencia; ninguna sin motivo', () => {
    const fichas = JSON.parse(readFileSync('content/fuentes/jg/fichas.json', 'utf8'));
    expect(fichas.vigencia).toMatchObject({ inicio: '2026-12-04', fin: '2026-12-07', confirmada: true });
    for (const f of Object.values(fichas.productos) as { foto?: { pagina: string; autorizacion: string }; sinFoto?: string }[]) {
      expect(!!f.foto !== !!f.sinFoto).toBe(true);
      if (f.foto) expect(f.foto.pagina.startsWith('https://')).toBe(true);
    }
  });
});

describe('ilustraciones genéricas', () => {
  it('cada producto sin foto oficial tiene ilustración de su tipo; un tipo desconocido detiene el build', async () => {
    const { tipoDe } = await import('../scripts/revista/ilustraciones.ts');
    const fichas = JSON.parse(readFileSync('content/fuentes/jg/fichas.json', 'utf8')).productos;
    const productos = JSON.parse(readFileSync('content/fuentes/jg/productos.json', 'utf8')).productos as { id: string; descripcion: string }[];
    for (const p of productos.filter((p) => !fichas[p.id].foto)) expect(tipoDe(p.descripcion)).toBeTruthy();
    expect(tipoDe('CALENTADOR MOVIL FENIX PLEGABLE FNXN TANQUE GAS 9KG')).toBe('calentador');
    expect(tipoDe('línea Minimalista CUADRATO Sobreponer Para Gabinete Cristal')).toBe('lavabo');
    expect(tipoDe('TANQUE 120L ESTACIONARIO')).toBe('estacionario');
    expect(() => tipoDe('ARTÍCULO DESCONOCIDO')).toThrow(/Sin ilustración/);
  });
});
