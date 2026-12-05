/**
 * Esquema de content/catalogo.json: la única fuente de verdad del sitio.
 * Lo usan la página (src/pages/index.astro) y el pipeline (scripts/catalogo.ts):
 * un dato inválido detiene el build.
 */
import { z } from 'astro/zod';

const fecha = z.iso.date(); // AAAA-MM-DD

/** Ruta relativa dentro de content/fuentes/: sin "..", sin rutas absolutas ni barras invertidas. */
const archivo = (extensiones: RegExp) =>
  z
    .string()
    .min(1)
    .refine((r) => !r.startsWith('/') && !/^[a-zA-Z]:/.test(r) && !r.includes('\\') && !r.split('/').includes('..'), {
      message: 'Debe ser una ruta relativa dentro de content/fuentes/ (sin "..", "\\" ni rutas absolutas)',
    })
    .refine((r) => extensiones.test(r), { message: `Extensión no permitida (se espera ${extensiones.source})` });

export const archivoPdf = archivo(/\.pdf$/i);
export const archivoImagen = archivo(/\.(png|jpe?g|webp)$/i);

/** Número de WhatsApp de México en formato internacional sin "+": 52 + 10 dígitos. */
export const whatsapp = z.string().regex(/^52\d{10}$/, 'WhatsApp: 52 seguido de 10 dígitos, sin espacios ni "+"');

const vigencia = z
  .object({ inicio: fecha, fin: fecha, confirmada: z.boolean() })
  .refine((v) => v.fin >= v.inicio, { message: 'La vigencia termina antes de iniciar', path: ['fin'] });

const porcentaje = z.number().min(0).max(100);

const zona = z
  .object({
    /** Página dentro de su sección, empezando en 1. */
    pagina: z.int().min(1),
    x: porcentaje,
    y: porcentaje,
    ancho: porcentaje.positive(),
    alto: porcentaje.positive(),
    tipo: z.enum(['producto', 'promocion']),
    titulo: z.string().trim().min(1),
    precio: z.number().positive().optional(),
    precioAntes: z.number().positive().optional(),
    descuento: z.int().min(1).max(100).optional(),
    /** https://… o "whatsapp:<mensaje>". Sin enlace: WhatsApp del comercio con mensaje prellenado. */
    enlace: z
      .string()
      .refine((e) => e.startsWith('https://') || e.startsWith('whatsapp:'), { message: 'El enlace debe empezar con https:// o whatsapp:' })
      .optional(),
  })
  .refine((zn) => zn.x + zn.ancho <= 100 && zn.y + zn.alto <= 100, { message: 'La zona se sale de la página' })
  .refine((zn) => zn.precioAntes === undefined || (zn.precio !== undefined && zn.precioAntes > zn.precio), {
    message: 'precioAntes exige precio y debe ser mayor',
    path: ['precioAntes'],
  });

const propietario = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('comercio'), nombre: z.string().trim().min(1), whatsapp: whatsapp.optional() }),
  z.object({ tipo: z.literal('evento') }), // páginas del organizador
]);

const fuente = z.discriminatedUnion('tipo', [
  z.object({
    tipo: z.literal('pdf'),
    archivo: archivoPdf,
    /** Rango de páginas del PDF [desde, hasta]; sin rango = todas. Flujo A: varias secciones del mismo PDF. */
    paginas: z
      .tuple([z.int().min(1), z.int().min(1)])
      .refine(([d, h]) => h >= d, { message: 'Rango de páginas invertido' })
      .optional(),
  }),
  z.object({ tipo: z.literal('imagenes'), archivos: z.array(archivoImagen).min(1) }),
]);

const seccion = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'id en minúsculas-con-guiones'),
    propietario,
    fuente,
    /** PDF original que se ofrece para descarga mientras se ve esta sección. */
    pdfDescargable: archivoPdf.optional(),
    vigencia,
    zonas: z.array(zona).default([]),
  })
  .superRefine((s, ctx) => {
    s.zonas.forEach((zn, i) => {
      if ((zn.precio !== undefined || zn.precioAntes !== undefined) && !s.vigencia.confirmada)
        ctx.addIssue({ code: 'custom', path: ['zonas', i, 'precio'], message: 'Solo se publican precios con vigencia confirmada' });
      const sinWhatsapp = s.propietario.tipo !== 'comercio' || !s.propietario.whatsapp;
      if (!zn.enlace && sinWhatsapp)
        ctx.addIssue({ code: 'custom', path: ['zonas', i, 'enlace'], message: 'Zona sin enlace: el propietario necesita WhatsApp confirmado' });
    });
    // Páginas conocidas sin leer el PDF: imágenes = una por archivo; PDF con rango = tamaño del rango.
    const total =
      s.fuente.tipo === 'imagenes' ? s.fuente.archivos.length : s.fuente.paginas ? s.fuente.paginas[1] - s.fuente.paginas[0] + 1 : undefined;
    if (total !== undefined)
      s.zonas.forEach((zn, i) => {
        if (zn.pagina > total) ctx.addIssue({ code: 'custom', path: ['zonas', i, 'pagina'], message: `La sección solo tiene ${total} página(s)` });
      });
  });

export const catalogoSchema = z
  .object({
    evento: z.object({
      nombre: z.string().trim().min(1),
      edicion: z.string().trim().min(1),
      /** Opcional mientras el organizador no confirme las fechas: la portada muestra "Fechas por confirmar". */
      fechas: z
        .object({ inicio: fecha, fin: fecha })
        .refine((f) => f.fin >= f.inicio, { message: 'El evento termina antes de iniciar', path: ['fin'] })
        .optional(),
      organizador: z.string().trim().min(1).optional(),
      descripcion: z.string().trim().min(1).max(200),
    }),
    revista: z.object({
      titulo: z.string().trim().min(1),
      /** Lienzo común (D8): todas las páginas se encajan sin recortar en esta proporción. */
      lienzo: z.object({ ancho: z.int().positive(), alto: z.int().positive() }),
      fondo: z.string().regex(/^#[0-9a-fA-F]{6}$/),
      /** Flujo A: PDF completo descargable de toda la revista. */
      pdfCompleto: archivoPdf.optional(),
    }),
    secciones: z.array(seccion),
  })
  .superRefine((c, ctx) => {
    const ids = new Set<string>();
    c.secciones.forEach((s, i) => {
      if (ids.has(s.id)) ctx.addIssue({ code: 'custom', path: ['secciones', i, 'id'], message: `id repetido: ${s.id}` });
      ids.add(s.id);
    });
  });

export type Catalogo = z.infer<typeof catalogoSchema>;
export type Seccion = Catalogo['secciones'][number];
export type Zona = Seccion['zonas'][number];

/** Valida y devuelve el catálogo; el mensaje de error lista cada problema con su ruta. */
export function validarCatalogo(datos: unknown): Catalogo {
  const r = catalogoSchema.safeParse(datos);
  if (r.success) return r.data;
  const lista = r.error.issues.map((i) => `  - ${i.path.join('.') || '(raíz)'}: ${i.message}`).join('\n');
  throw new Error(`content/catalogo.json no es válido:\n${lista}`);
}
