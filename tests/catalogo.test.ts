import { afterEach, describe, expect, it } from 'vitest';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { generar } from '../scripts/catalogo.ts';

let raiz: string;
afterEach(() => rm(raiz, { recursive: true, force: true }));

async function proyecto(secciones: unknown[], archivos: string[] = []) {
  raiz = await mkdtemp(join(tmpdir(), 'banquetazo-'));
  await mkdir(join(raiz, 'content/fuentes'), { recursive: true });
  for (const a of archivos) {
    await mkdir(join(raiz, 'content/fuentes', a, '..'), { recursive: true });
    await writeFile(join(raiz, 'content/fuentes', a), '');
  }
  await writeFile(
    join(raiz, 'content/catalogo.json'),
    JSON.stringify({
      evento: { nombre: 'Banquetazo', edicion: '2026', descripcion: 'Prueba.' },
      revista: { titulo: 'Catálogo', lienzo: { ancho: 1296, alto: 864 }, fondo: '#FFFFFF' },
      secciones,
    }),
  );
}

const seccion = (id: string, vigencia: { inicio: string; fin: string; confirmada: boolean }) => ({
  id,
  propietario: { tipo: 'evento' },
  fuente: { tipo: 'imagenes', archivos: [`${id}/p1.png`] },
  vigencia,
  zonas: [],
});

describe('pipeline del catálogo (Fase 1)', () => {
  it('sin secciones genera un manifiesto vacío con el lienzo 3:2', async () => {
    await proyecto([]);
    const m = await generar(raiz, '2026-12-04');
    expect(m).toMatchObject({ paginas: [], lienzo: { ancho: 1296, alto: 864 } });
    expect(JSON.parse(await readFile(join(raiz, 'public/catalogo/paginas.json'), 'utf8')).generado).toBe('2026-12-04');
  });

  it('falla si un archivo referenciado no existe', async () => {
    await proyecto([seccion('a', { inicio: '2026-01-01', fin: '2026-01-02', confirmada: true })]);
    await expect(generar(raiz, '2026-12-04')).rejects.toThrow(/Faltan archivos[\s\S]*a\/p1\.png/);
  });

  it('omite secciones vencidas o sin confirmar e informa el motivo', async () => {
    await proyecto(
      [seccion('vencida', { inicio: '2026-11-13', fin: '2026-11-17', confirmada: true }), seccion('pendiente', { inicio: '2026-12-01', fin: '2026-12-31', confirmada: false })],
      ['vencida/p1.png', 'pendiente/p1.png'],
    );
    const m = await generar(raiz, '2026-12-04');
    expect(m.omitidas.map((o) => o.motivo)).toEqual(['fuera de vigencia (2026-11-13 a 2026-11-17)', 'vigencia sin confirmar']);
  });

  it('detiene el build si hay secciones vigentes antes de que exista la conversión (Fase 2)', async () => {
    await proyecto([seccion('vigente', { inicio: '2026-12-01', fin: '2026-12-31', confirmada: true })], ['vigente/p1.png']);
    await expect(generar(raiz, '2026-12-04')).rejects.toThrow(/Fase 2/);
  });

  it('un catálogo inválido detiene el build', async () => {
    await proyecto([{ id: 'MAL ID' }]);
    await expect(generar(raiz, '2026-12-04')).rejects.toThrow(/no es válido/);
  });
});
