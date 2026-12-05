import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { catalogoSchema, validarCatalogo } from '../src/lib/esquema.ts';

const base = () => ({
  sitio: { titulo: 'Tienda — Especial', descripcion: 'Prueba.' },
  tienda: { nombre: 'Tienda de prueba', ciudad: 'Sabinas, Coahuila', whatsapp: '528611234567' },
  evento: { nombre: 'Banquetazo Comercial', edicion: '2026', selloAutorizado: false },
  revista: { titulo: 'Catálogo', lienzo: { ancho: 1296, alto: 864 }, fondo: '#FFFFFF' },
  secciones: [] as unknown[],
  promociones: [] as unknown[],
});

const promo = (extra: Record<string, unknown> = {}) => ({
  id: 'promo-1',
  campana: 'Mega Fin',
  titulo: 'Hasta 30% OFF',
  archivo: 'megafin/1.png',
  vigencia: { inicio: '2026-12-04', fin: '2026-12-07', confirmada: true },
  ...extra,
});

const seccion = (extra: Record<string, unknown> = {}) => ({
  id: 'tinacos',
  categoria: 'Tinacos y cisternas',
  fuente: { tipo: 'imagenes', archivos: ['comercio-prueba/p1.png', 'comercio-prueba/p2.png'] },
  vigencia: { inicio: '2026-12-01', fin: '2026-12-31', confirmada: true },
  zonas: [{ pagina: 1, x: 10, y: 10, ancho: 30, alto: 30, tipo: 'producto', titulo: 'Producto', precio: 100, precioAntes: 120 }],
  ...extra,
});

const errores = (datos: unknown) => {
  const r = catalogoSchema.safeParse(datos);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};

describe('esquema del catálogo', () => {
  it('acepta el content/catalogo.json real', () => {
    expect(() => validarCatalogo(JSON.parse(readFileSync('content/catalogo.json', 'utf8')))).not.toThrow();
  });

  it('acepta una sección completa válida', () => {
    expect(errores({ ...base(), secciones: [seccion()] })).toEqual([]);
  });

  it('rechaza precios con vigencia sin confirmar', () => {
    const e = errores({ ...base(), secciones: [seccion({ vigencia: { inicio: '2026-12-01', fin: '2026-12-31', confirmada: false } })] });
    expect(e.join()).toMatch(/vigencia confirmada/);
  });

  it('exige categoría en cada sección', () => {
    expect(errores({ ...base(), secciones: [seccion({ categoria: ' ' })] }).join()).toMatch(/categoria/);
  });

  it('valida promociones: imagen, ids únicos, vigencia y redes https', () => {
    expect(errores({ ...base(), promociones: [promo()] })).toEqual([]);
    expect(errores({ ...base(), promociones: [promo({ archivo: 'megafin/1.pdf' })] }).join()).toMatch(/Extensión/);
    expect(errores({ ...base(), promociones: [promo(), promo()] }).join()).toMatch(/id repetido/);
    expect(errores({ ...base(), promociones: [promo({ vigencia: { inicio: '2026-12-07', fin: '2026-12-04', confirmada: true } })] }).join()).toMatch(/termina antes/);
    const conRed = (url: string) => errores({ ...base(), tienda: { ...base().tienda, redes: [{ nombre: 'Facebook', url }] } });
    expect(conRed('https://www.facebook.com/x')).toEqual([]);
    expect(conRed('javascript:alert(1)').length).toBeGreaterThan(0);
  });

  it('rechaza zonas en páginas que la sección no tiene', () => {
    const zonas = [{ pagina: 3, x: 0, y: 0, ancho: 10, alto: 10, tipo: 'promocion', titulo: 'Fuera' }];
    expect(errores({ ...base(), secciones: [seccion({ zonas })] }).join()).toMatch(/solo tiene 2 página/);
  });

  it('el SKU son solo dígitos', () => {
    const zona = (sku: string) => ({ pagina: 1, x: 0, y: 0, ancho: 10, alto: 10, tipo: 'producto', titulo: 'Tinaco', sku });
    expect(errores({ ...base(), secciones: [seccion({ zonas: [zona('224823'), zona('006399')] })] })).toEqual([]);
    expect(errores({ ...base(), secciones: [seccion({ zonas: [zona('SKU:12')] })] }).join()).toMatch(/SKU son de 3 a 8 dígitos/);
  });

  it('rechaza zonas que se salen de la página', () => {
    const zonas = [{ pagina: 1, x: 80, y: 0, ancho: 30, alto: 10, tipo: 'producto', titulo: 'Fuera' }];
    expect(errores({ ...base(), secciones: [seccion({ zonas })] }).join()).toMatch(/se sale de la página/);
  });

  it('rechaza rutas de archivo peligrosas o con extensión no permitida', () => {
    for (const archivo of ['../secreto.pdf', '/abs/x.pdf', 'C:/x.pdf', 'a\\b.pdf', 'x.exe']) {
      const s = seccion({ fuente: { tipo: 'pdf', archivo }, zonas: [] });
      expect(errores({ ...base(), secciones: [s] }).length, archivo).toBeGreaterThan(0);
    }
  });

  it('rechaza WhatsApp mal formado, ids repetidos y vigencias invertidas', () => {
    expect(errores({ ...base(), tienda: { ...base().tienda, whatsapp: '+52 861 123 4567' } }).join()).toMatch(/52 seguido/);
    expect(errores({ ...base(), secciones: [seccion(), seccion()] }).join()).toMatch(/id repetido/);
    expect(errores({ ...base(), secciones: [seccion({ vigencia: { inicio: '2026-12-31', fin: '2026-12-01', confirmada: true } })] }).join()).toMatch(/termina antes/);
  });

  it('valida rangos de PDF del flujo A (un solo PDF dividido en secciones)', () => {
    const a = seccion({ id: 'a', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [1, 4] }, zonas: [] });
    const b = seccion({ id: 'b', fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [5, 8] }, zonas: [] });
    expect(errores({ ...base(), secciones: [a, b] })).toEqual([]);
    const mal = seccion({ fuente: { tipo: 'pdf', archivo: 'revista.pdf', paginas: [4, 1] }, zonas: [] });
    expect(errores({ ...base(), secciones: [mal] }).join()).toMatch(/invertido/);
  });

  it('el mensaje de error lista la ruta del dato inválido', () => {
    expect(() => validarCatalogo({ ...base(), revista: { ...base().revista, fondo: 'blanco' } })).toThrow(/revista\.fondo/);
  });
});
