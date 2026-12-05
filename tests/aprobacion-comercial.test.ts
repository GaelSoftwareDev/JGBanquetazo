import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { DERECHOS, observacionDeAviso, precioEnTexto, titular, variantePorComprobar } from '../scripts/aprobacion-comercial.ts';
import { estaVigente, hoyEnSabinas } from '../src/lib/vigencia.ts';

describe('aprobación comercial', () => {
  it('el precio se busca en el texto del PDF como entero con comas y centavos', () => {
    const nums = new Set(['1,844', '99', '2,086', '375']);
    expect(precioEnTexto(1844.99, nums)).toBe(true);
    expect(precioEnTexto(2086, nums)).toBe(true);
    expect(precioEnTexto(375, nums)).toBe(true);
    expect(precioEnTexto(1844.98, nums)).toBe(false);
    expect(precioEnTexto(1845.99, nums)).toBe(false);
  });

  it('cada foto tiene titular con términos registrados; una fuente desconocida detiene el script', () => {
    const fichas = JSON.parse(readFileSync('content/fuentes/jg/fichas.json', 'utf8'));
    for (const f of Object.values(fichas.productos) as { foto?: { fuente: string } }[]) if (f.foto) expect(DERECHOS[titular(f.foto.fuente)]).toBeDefined();
    expect(() => titular('Otra marca — sitio')).toThrow(/sin términos/);
    for (const d of Object.values(DERECHOS)) expect(d.estado).toMatch(/^Pendiente/);
  });

  it('variante por comprobar: todo lo que no es el modelo exacto o deja algo por confirmar', () => {
    expect(variantePorComprobar('modelo exacto (clave del fabricante)')).toBe(false);
    expect(variantePorComprobar('marca y capacidad')).toBe(true);
    expect(variantePorComprobar('producto exacto (envase); el color terracota no se ve en el envase')).toBe(true);
  });

  it('los avisos del extractor se explican en español', () => {
    expect(observacionDeAviso('sin precio')).toMatch(/Promoción/);
    expect(observacionDeAviso('corregido a mano: capa oculta')).toMatch(/^Dato corregido a mano \(capa oculta\)/);
  });
});

describe('retiro programado de la revista', () => {
  const cron = readFileSync('.github/workflows/actualizar-vigencias.yml', 'utf8').match(/cron: '(\d+) (\d+) \* \* \*'/);
  const corrida = (dia: string) => new Date(`${dia}T${cron![2]!.padStart(2, '0')}:${cron![1]!.padStart(2, '0')}:00Z`);
  const vigencia = JSON.parse(readFileSync('content/fuentes/jg/fichas.json', 'utf8')).vigencia;

  it('la reconstrucción diaria corre en un día nuevo de Sabinas: la del 8 de diciembre ya no publica la revista', () => {
    expect(cron).not.toBeNull();
    expect(hoyEnSabinas(corrida('2026-12-07'))).toBe('2026-12-07');
    expect(estaVigente(vigencia, hoyEnSabinas(corrida('2026-12-07')))).toBe(true);
    expect(hoyEnSabinas(corrida('2026-12-08'))).toBe('2026-12-08');
    expect(estaVigente(vigencia, hoyEnSabinas(corrida('2026-12-08')))).toBe(false);
    // Antes de la medianoche de Sabinas sigue siendo 7: una corrida a las 05:59 UTC no la retiraría
    expect(hoyEnSabinas(new Date('2026-12-08T05:59:00Z'))).toBe('2026-12-07');
  });
});
