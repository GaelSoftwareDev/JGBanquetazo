/**
 * Genera los derivados de marca a partir del logo oficial del Banquetazo (uso puntual, no corre en el build).
 *
 *   node scripts/derivar-marca.ts "<ruta>/LOGO BANQUETAZO.png"
 *
 * El original no se modifica ni se copia al repo. Salidas (versionadas):
 *   src/assets/evento/logo-banquetazo.png   logo sin el margen transparente, resolución original
 *   public/favicon-32.png, public/favicon-192.png, public/apple-touch-icon.png
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const origen = process.argv[2];
if (!origen) {
  console.error('Uso: node scripts/derivar-marca.ts "<ruta>/LOGO BANQUETAZO.png"');
  process.exit(1);
}

await mkdir('src/assets/evento', { recursive: true });
// trim quita el borde transparente alrededor del cuadro del logo; sin recompresión con pérdida
const recortado = await sharp(origen).trim().png({ compressionLevel: 9 }).toBuffer();
await sharp(recortado).toFile('src/assets/evento/logo-banquetazo.png');

const icono = (lado: number, fondo = { r: 0, g: 0, b: 0, alpha: 0 }) =>
  sharp(recortado).resize(lado, lado, { fit: 'contain', background: fondo, kernel: 'lanczos3' }).png({ compressionLevel: 9 });

await icono(32).toFile('public/favicon-32.png');
await icono(192).toFile('public/favicon-192.png');
// iOS no respeta transparencia en el ícono: fondo blanco
await icono(180, { r: 255, g: 255, b: 255, alpha: 1 }).flatten({ background: '#ffffff' }).toFile('public/apple-touch-icon.png');

const m = await sharp('src/assets/evento/logo-banquetazo.png').metadata();
console.log(`marca: logo ${m.width}×${m.height}, favicons 32/192/180 generados`);
