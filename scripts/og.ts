/**
 * Imagen para compartir (Open Graph) del Banquetazo: public/og-banquetazo.jpg, 1200×630.
 * Solo identidad del evento (logo oficial, azul, rojo, blanco, Figtree); nada de un comercio ni datos sin confirmar.
 * Uso: npm run og   (el resultado se versiona; regenerar solo si cambia la identidad)
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas';
import sharp from 'sharp';

const ANCHO = 1200;
const ALTO = 630;
const AZUL_PROFUNDO = '#1a1f5e';
const ROJO = '#d40526';
const ROJO_FUERTE = '#b0041f';

if (!GlobalFonts.registerFromPath('public/fonts/figtree-latin-wght.woff2', 'Figtree')) {
  throw new Error('No se pudo registrar Figtree (public/fonts/figtree-latin-wght.woff2)');
}

const lienzo = createCanvas(ANCHO, ALTO);
const c = lienzo.getContext('2d');

c.fillStyle = AZUL_PROFUNDO;
c.fillRect(0, 0, ANCHO, ALTO);
c.fillStyle = ROJO;
c.fillRect(0, ALTO - 14, ANCHO, 14);

// Logo oficial a la izquierda, centrado en vertical sobre el área azul
const logo = await loadImage(readFileSync('src/assets/evento/logo-banquetazo.png'));
const altoLogo = 400;
const anchoLogo = Math.round((logo.width / logo.height) * altoLogo);
const yLogo = Math.round((ALTO - 14 - altoLogo) / 2);
c.drawImage(logo, 72, yLogo, anchoLogo, altoLogo);

// Texto a la derecha
const x = 72 + anchoLogo + 56;
c.fillStyle = '#ffffff';
c.textBaseline = 'alphabetic';
c.font = '800 66px Figtree';
c.fillText('El Banquetazo', x, 214);
c.fillText('Comercial', x, 290);

// Edición como sello: blanco sobre rojo fuerte, como en la portada
c.font = '800 66px Figtree';
const edicion = '2026';
const anchoSello = c.measureText(edicion).width + 36;
c.fillStyle = ROJO_FUERTE;
c.beginPath();
c.roundRect(x, 316, anchoSello, 84, 12);
c.fill();
c.fillStyle = '#ffffff';
c.fillText(edicion, x + 18, 381);

c.font = '600 34px Figtree';
c.fillStyle = 'rgba(255,255,255,0.92)';
c.fillText('Catálogo digital de ofertas', x, 466);
const ancho = c.measureText('Catálogo digital de ofertas').width;
if (x + ancho > ANCHO - 40) throw new Error(`El texto se sale de la imagen (${Math.round(x + ancho)} px)`);
c.font = '500 28px Figtree';
c.fillText('Sabinas, Coahuila', x, 512);

const jpg = await sharp(lienzo.toBuffer('image/png')).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
writeFileSync('public/og-banquetazo.jpg', jpg);
console.log(`og: public/og-banquetazo.jpg ${ANCHO}×${ALTO}, ${Math.round(jpg.length / 1024)} KB`);
