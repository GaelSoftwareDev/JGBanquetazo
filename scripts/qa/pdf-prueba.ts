/**
 * Generador mínimo de PDF para material de prueba (QA). Sin dependencias: rectángulos y texto en Helvetica-Bold
 * (fuente estándar, WinAnsi). Coordenadas en puntos con origen arriba-izquierda, como las zonas del catálogo.
 */

export type Color = [number, number, number]; // 0–1
export type Operacion =
  | { tipo: 'rect'; x: number; y: number; ancho: number; alto: number; relleno?: Color; borde?: Color; grosor?: number }
  | { tipo: 'texto'; x: number; y: number; tam: number; texto: string; color?: Color };

export interface PaginaPdf {
  ancho: number;
  alto: number;
  ops: Operacion[];
}

const num = (v: number) => (Math.round(v * 100) / 100).toString();
const rgb = (c: Color) => c.map(num).join(' ');
// Texto PDF literal en WinAnsi (latin1): se escapan \, ( y )
const literal = (t: string) => `(${t.replace(/[\\()]/g, (m) => `\\${m}`)})`;

function contenido(p: PaginaPdf): string {
  const y = (v: number) => p.alto - v; // de arriba-izquierda a abajo-izquierda
  return p.ops
    .map((o) => {
      if (o.tipo === 'rect') {
        const r = `${num(o.x)} ${num(y(o.y + o.alto))} ${num(o.ancho)} ${num(o.alto)} re`;
        if (o.relleno && o.borde) return `${rgb(o.relleno)} rg ${rgb(o.borde)} RG ${num(o.grosor ?? 2)} w ${r} B`;
        if (o.relleno) return `${rgb(o.relleno)} rg ${r} f`;
        return `${rgb(o.borde ?? [0, 0, 0])} RG ${num(o.grosor ?? 2)} w ${r} S`;
      }
      return `BT /F1 ${num(o.tam)} Tf ${rgb(o.color ?? [0, 0, 0])} rg ${num(o.x)} ${num(y(o.y + o.tam))} Td ${literal(o.texto)} Tj ET`;
    })
    .join('\n');
}

export function crearPdf(paginas: PaginaPdf[]): Buffer {
  const objetos: string[] = [];
  const agregar = (cuerpo: string) => objetos.push(cuerpo); // número de objeto = índice + 1
  agregar('<< /Type /Catalog /Pages 2 0 R >>');
  agregar(''); // Pages: se completa al final
  agregar('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids: string[] = [];
  for (const p of paginas) {
    const flujo = contenido(p);
    agregar(`<< /Length ${Buffer.byteLength(flujo, 'latin1')} >>\nstream\n${flujo}\nendstream`);
    const contenidoId = objetos.length;
    agregar(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${num(p.ancho)} ${num(p.alto)}] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contenidoId} 0 R >>`);
    kids.push(`${objetos.length} 0 R`);
  }
  objetos[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${paginas.length} >>`;

  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets: number[] = [];
  objetos.forEach((o, i) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('')}`;
  pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}
