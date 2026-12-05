import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { armarSecciones, categoriaDe, corregir, extraer, inventario, leerEtiqueta, type Item, type Producto } from '../scripts/extraer-tabloide.ts';
import { crearPdf, type Color, type Operacion } from '../scripts/qa/pdf-prueba.ts';

const item = (x: number, y: number, t: number, s: string): Item => ({ x, y, t, s });

describe('lectura de una etiqueta', () => {
  it('SKU, descripción, oferta con centavos y precio anterior "DE:"', () => {
    const r = leerEtiqueta([
      item(140, 40, 38, 'OFERTA'),
      item(80, 95, 12, 'DE:'),
      item(110, 95, 13, '1,097'),
      item(105, 120, 33, '$'),
      item(150, 100, 80, '933'),
      item(300, 105, 28, '08'),
      item(298, 140, 70, '.'),
      item(90, 175, 10, 'SKU:238574'),
      item(88, 187, 12, 'MEZCLADORA MONOMANDO P-FREG'),
      item(88, 199, 12, 'RUGO 7-C'),
      item(150, 207, 7, 'V'), // letras sueltas de la vigencia impresa
      item(154, 207, 7, '1'),
    ]);
    expect(r).toEqual({ sku: '238574', descripcion: 'MEZCLADORA MONOMANDO P-FREG RUGO 7-C', precio: 933.08, precioAntes: 1097, avisos: [] });
  });

  it('una medida ("20" + "KG") no es el precio, aunque sea la cifra más grande', () => {
    const r = leerEtiqueta([
      item(160, 300, 270, '20'),
      item(414, 360, 112, 'KG'),
      item(125, 494, 118, 'TANQUE'),
      item(144, 557, 69, 'DE GAS'),
      item(386, 654, 23, 'DE:'),
      item(456, 659, 37, '2,053'),
      item(150, 700, 170, '1,672'),
      item(493, 690, 61, '50'),
      item(98, 881, 27, 'SKU:140102'),
    ]);
    expect(r).toMatchObject({ sku: '140102', descripcion: '20 KG TANQUE DE GAS', precio: 1672.5, precioAntes: 2053 });
  });

  it('precio anterior tachado sin "DE:" y SKU partido en dos textos', () => {
    const r = leerEtiqueta([
      item(60, 60, 14, '$ 775'),
      item(80, 70, 80, '697'),
      item(220, 75, 25, '35'),
      item(60, 160, 10, 'SKU'),
      item(90, 160, 10, ': 723837'),
      item(60, 172, 10, 'BOTE DE BASURA 15L'),
    ]);
    expect(r).toMatchObject({ sku: '723837', descripcion: 'BOTE DE BASURA 15L', precio: 697.35, precioAntes: 775, avisos: [] });
  });

  it('lo que no puede leer queda marcado para revisar, sin inventar', () => {
    const r = leerEtiqueta([item(60, 60, 40, 'GRATIS'), item(60, 120, 12, 'GALÓN 3.75 L'), item(60, 140, 8, 'SKU:6398')]);
    expect(r).toMatchObject({ sku: '6398', precio: undefined, precioAntes: undefined });
    expect(r.avisos).toContain('sin precio');
  });
});

describe('categorías', () => {
  it('por palabras de la descripción; los gabinetes con mezcladora son de baño', () => {
    expect(categoriaDe('TINACO 600L EQUIPADO')).toBe('Tinacos y cisternas');
    expect(categoriaDe('MEZCLADORA MONOMANDO P-LAVABO')).toBe('Plomería');
    expect(categoriaDe('WENGUE c/ Lavabo Marcela Gabinete Rubí Mezcladora Suchiate')).toBe('Baño');
    expect(categoriaDe('ALGO DESCONOCIDO')).toBeUndefined();
  });

  const p = (pagina: number, descripcion: string, precio?: number, precioAntes?: number): Producto => ({
    pagina,
    caja: { x: 0, y: 0, ancho: 648, alto: 432 },
    sku: String(100000 + pagina),
    descripcion,
    precio,
    precioAntes,
    avisos: [],
  });

  it('páginas consecutivas de la misma categoría forman una sección, en el orden del PDF', () => {
    const vigencia = { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true };
    const s = armarSecciones([p(1, 'TINACO 450L', 100, 200), p(2, 'TINACO 800L', 100, 110), p(3, 'MEZCLADORA', 100), p(4, 'ARTÍCULO SIN CATEGORÍA')], 4, { ancho: 1296, alto: 864 }, vigencia);
    expect(s.map((x) => [x.id, x.fuente.paginas])).toEqual([
      ['tinacos-y-cisternas', [1, 2]],
      ['plomeria', [3, 4]], // la página 4 no se reconoce: sigue la categoría anterior
    ]);
    expect(s[0]!.zonas[0]).toMatchObject({ pagina: 1, x: 0, y: 0, ancho: 50, alto: 50, sku: '100001', destacado: true, precioAntes: 200 });
    expect(s[1]!.zonas[1]).toMatchObject({ pagina: 2, tipo: 'promocion' }); // sin precio
  });

  it('con vigencia sin confirmar no se escriben precios', () => {
    const [s] = armarSecciones([p(1, 'TINACO 450L', 100, 200)], 1, { ancho: 1296, alto: 864 }, { inicio: '2026-12-01', fin: '2026-12-31', confirmada: false });
    expect(s!.zonas[0]).not.toHaveProperty('precio');
    expect(s!.zonas[0]).not.toHaveProperty('precioAntes');
  });
});

describe('inventario', () => {
  const e = (pagina: number, sku: string, descripcion: string, precio?: number, precioAntes?: number): Producto => ({
    pagina,
    caja: { x: 0, y: 0, ancho: 1, alto: 1 },
    sku,
    descripcion,
    precio,
    precioAntes,
    avisos: [],
  });

  it('une la misma etiqueta de varias páginas, con la descripción más completa y el "DE:" que sí se imprimió', () => {
    const [p, ...resto] = inventario([e(7, '181075', 'TINACO 1,100L', 3299.09), e(9, '181075', 'TINACO 1,100L EQUIPADO', 3299.09, 5100)]);
    expect(resto).toEqual([]);
    expect(p).toMatchObject({ id: '181075', descripcion: 'TINACO 1,100L EQUIPADO', precio: 3299.09, precioAntes: 5100, paginas: [7, 9], categoria: 'Tinacos y cisternas' });
  });

  it('dos "DE:" distintos no están confirmados: se omite el precio anterior y queda el aviso', () => {
    const [p] = inventario([e(13, '192557', 'TINACO 800L', 1799.06, 1949), e(14, '192557', 'TINACO 800L', 1799.06, 1950)]);
    expect(p).not.toHaveProperty('precioAntes');
    expect(p!.avisos.join()).toMatch(/precio anterior distinto/);
  });

  it('un SKU repetido por error en el PDF con otro producto y otro precio es otro producto; con la misma descripción se detiene', () => {
    expect(inventario([e(41, '182026', '2" PROTECTOR', 114.99), e(42, '182026', '1 1/4" PROTECTOR', 69.99)]).map((p) => p.id)).toEqual(['182026', '182026-2']);
    expect(() => inventario([e(1, '1234', 'MESA', 10), e(2, '1234', 'MESA', 12)])).toThrow(/precios de oferta distintos/);
  });
});

describe('correcciones verificadas a mano', () => {
  const base: Producto[] = [{ pagina: 30, caja: { x: 0, y: 0, ancho: 1, alto: 1 }, sku: '791098', descripcion: 'oculta', precio: 849.99, avisos: ['varios SKU'] }];
  const hash = 'a'.repeat(64);

  it('reemplaza lo leído de una capa oculta por lo visible', () => {
    const [r] = corregir(base, { pdf: hash, productos: [{ pagina: 30, sku: '791098', motivo: 'capa oculta', cambio: { sku: '171162', precio: 599.99 } }] }, hash);
    expect(r).toMatchObject({ sku: '171162', precio: 599.99, descripcion: 'oculta', avisos: ['corregido a mano: capa oculta'] });
    expect(base[0]!.sku).toBe('791098'); // no modifica la entrada
  });

  it('no se aplican a otro PDF ni a un producto que no existe', () => {
    expect(() => corregir(base, { pdf: 'b'.repeat(64), productos: [] }, hash)).toThrow(/otro PDF/);
    expect(() => corregir(base, { pdf: hash, productos: [{ pagina: 1, sku: '1', motivo: 'x', cambio: {} }] }, hash)).toThrow(/sin producto/);
  });
});

describe('extracción de un PDF', () => {
  let dir = '';
  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  const AZUL: Color = [0.02, 0.29, 0.66];
  const etiqueta = (x: number, y: number): Operacion[] => [
    { tipo: 'rect', x, y, ancho: 400, alto: 300, relleno: AZUL },
    { tipo: 'rect', x: x + 20, y: y + 60, ancho: 360, alto: 220, relleno: [1, 1, 1] },
    { tipo: 'texto', x: x + 120, y: y + 10, tam: 38, texto: 'OFERTA', color: [1, 0.85, 0] },
    { tipo: 'texto', x: x + 40, y: y + 70, tam: 12, texto: 'DE:' },
    { tipo: 'texto', x: x + 70, y: y + 70, tam: 12, texto: '1,097' },
    { tipo: 'texto', x: x + 80, y: y + 100, tam: 80, texto: '933' },
    { tipo: 'texto', x: x + 260, y: y + 105, tam: 28, texto: '08' },
    { tipo: 'texto', x: x + 40, y: y + 230, tam: 10, texto: 'SKU:238574' },
    { tipo: 'texto', x: x + 40, y: y + 250, tam: 12, texto: 'MEZCLADORA RUGO 7-C' },
  ];

  it('detecta cada etiqueta, une las duplicadas y da la zona en el recuadro', async () => {
    dir = await mkdtemp(join(tmpdir(), 'tabloide-'));
    const ruta = join(dir, 'tabloide.pdf');
    await writeFile(ruta, crearPdf([{ ancho: 1296, alto: 864, ops: [...etiqueta(40, 40), ...etiqueta(600, 40)] }]));
    const r = await extraer(ruta);
    expect(r.paginas).toBe(1);
    expect(r.productos).toHaveLength(1); // la misma etiqueta dos veces en la hoja
    const [p] = r.productos;
    expect(p).toMatchObject({ pagina: 1, sku: '238574', descripcion: 'MEZCLADORA RUGO 7-C', precio: 933.08, precioAntes: 1097 });
    expect(p!.caja.x).toBeCloseTo(40, -1);
    expect(p!.caja.ancho).toBeCloseTo(400, -1);
  });
});
