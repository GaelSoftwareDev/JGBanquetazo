/**
 * Imagen para compartir (Open Graph): public/og-jg-banquetazo.jpg, 1200×630.
 * Marca JG (logo blanco, mascota, marino, amarillo, Barlow). Sin fechas ni precios: la imagen queda en caché
 * de WhatsApp y Facebook más tiempo que cualquier promoción. Sin logo del evento mientras no se autorice.
 * Uso: npm run og   (el resultado se versiona; regenerar solo si cambia la identidad)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import sharp from 'sharp';

const ANCHO = 1200;
const ALTO = 630;
const MARINO = '#002e70';
const AMARILLO = '#ffda00';
const TEXTO_2 = '#c9d6ea';

for (const [archivo, familia] of [
  ['barlow-latin-600.woff2', 'Barlow'],
  ['barlow-condensed-latin-700.woff2', 'Barlow Condensed'],
] as const) {
  if (!GlobalFonts.registerFromPath(`public/fonts/${archivo}`, familia)) throw new Error(`No se pudo registrar ${archivo}`);
}

const lienzo = createCanvas(ANCHO, ALTO);
const c = lienzo.getContext('2d');
c.fillStyle = MARINO;
c.fillRect(0, 0, ANCHO, ALTO);
c.fillStyle = AMARILLO;
c.fillRect(0, ALTO - 16, ANCHO, 16);

// PNG → buffer con sharp: @napi-rs/canvas no lee algunos PNG de Canva directamente
const imagen = async (ruta: string, alto: number) => loadImage(await sharp(readFileSync(ruta)).resize({ height: alto }).png().toBuffer());

const logo = await imagen('src/assets/jg/logo-jg-blanco.png', 96);
c.drawImage(logo, 72, 72);

const mascota = await imagen('src/assets/jg/mascota-jg.png', 560);
c.drawImage(mascota, ANCHO - mascota.width + 20, ALTO - 16 - mascota.height + 10);

const x = 72; // alineado con el logo
const limite = ANCHO - 470; // el texto no pisa a la mascota
const linea = (texto: string, fuente: string, color: string, y: number) => {
  c.font = fuente;
  c.fillStyle = color;
  c.fillText(texto, x, y);
  const fin = x + c.measureText(texto).width;
  if (fin > limite) throw new Error(`"${texto}" pisa a la mascota (${Math.round(fin)} > ${limite} px)`);
};

linea('ESPECIAL', '700 64px "Barlow Condensed"', AMARILLO, 320);
linea('BANQUETAZO 2026', '700 96px "Barlow Condensed"', '#ffffff', 408);
linea('Promociones y revista de productos', '600 32px Barlow', TEXTO_2, 470);
linea('Sabinas, Coahuila · Pide por WhatsApp', '600 28px Barlow', TEXTO_2, 520);

const jpg = await sharp(lienzo.toBuffer('image/png')).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
writeFileSync('public/og-jg-banquetazo.jpg', jpg);
console.log(`og: public/og-jg-banquetazo.jpg ${ANCHO}×${ALTO}, ${Math.round(jpg.length / 1024)} KB`);
