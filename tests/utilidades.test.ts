import { describe, expect, it } from 'vitest';
import { estaVigente, hoyEnSabinas } from '../src/lib/vigencia.ts';
import { destinoZona, enlaceWhatsApp, mensajePromocion, telefonoLegible } from '../src/lib/whatsapp.ts';
import { nivelAjustado, paginaDeUrl, urlDePagina } from '../src/lib/enlace.ts';

describe('vigencia', () => {
  const v = { inicio: '2026-12-04', fin: '2026-12-07', confirmada: true };

  it('incluye el primer y el último día', () => {
    expect(estaVigente(v, '2026-12-04')).toBe(true);
    expect(estaVigente(v, '2026-12-07')).toBe(true);
    expect(estaVigente(v, '2026-12-08')).toBe(false);
    expect(estaVigente(v, '2026-12-03')).toBe(false);
  });

  it('una vigencia sin confirmar nunca está vigente', () => {
    expect(estaVigente({ ...v, confirmada: false }, '2026-12-05')).toBe(false);
  });

  it('usa la fecha de Sabinas, no la UTC del servidor de build', () => {
    // 2026-12-05 03:00 UTC = 2026-12-04 21:00 en Sabinas (UTC-6)
    expect(hoyEnSabinas(new Date('2026-12-05T03:00:00Z'))).toBe('2026-12-04');
  });
});

describe('WhatsApp', () => {
  it('codifica el texto completo', () => {
    expect(enlaceWhatsApp('528611234567', 'Hola & ¿precio? #1')).toBe(
      'https://wa.me/528611234567?text=Hola%20%26%20%C2%BFprecio%3F%20%231',
    );
  });

  it('rechaza números que no son 52 + 10 dígitos', () => {
    expect(() => enlaceWhatsApp('8611234567', 'x')).toThrow();
  });

  it('zona sin enlace usa el WhatsApp de la tienda con el producto y la página en el mensaje', () => {
    const url = destinoZona({ titulo: 'Tinaco 1,100 L' }, '528616130062', 'la revista Especial Banquetazo 2026 (pág. 4)');
    expect(url.startsWith('https://wa.me/528616130062?text=')).toBe(true);
    expect(decodeURIComponent(url)).toContain('Hola, vi "Tinaco 1,100 L" en la revista Especial Banquetazo 2026 (pág. 4) y me interesa.');
  });

  it('promoción: mensaje con campaña y texto del banner, codificado (%, acentos)', () => {
    const url = enlaceWhatsApp('528616130062', mensajePromocion('Mega Fin', 'Hasta 30% OFF en tinacos'));
    expect(url).toBe('https://wa.me/528616130062?text=Hola%2C%20me%20interesa%20la%20promoci%C3%B3n%20Mega%20Fin%3A%20Hasta%2030%25%20OFF%20en%20tinacos.');
    expect(telefonoLegible('528616130062')).toBe('861 613 0062');
    expect(enlaceWhatsApp('528616130062')).toBe('https://wa.me/528616130062');
  });

  it('respeta enlaces https y mensajes propios', () => {
    expect(destinoZona({ titulo: 'x', enlace: 'https://ejemplo.mx/' }, '528611234567', 'c')).toBe('https://ejemplo.mx/');
    expect(destinoZona({ titulo: 'x', enlace: 'whatsapp:Quiero info' }, '528611234567', 'c')).toBe(
      'https://wa.me/528611234567?text=Quiero%20info',
    );
  });
});

describe('enlace a página (?p=n)', () => {
  it('acepta solo enteros dentro de la revista', () => {
    expect(paginaDeUrl('?p=3', 8)).toBe(3);
    expect(paginaDeUrl('?p=8', 8)).toBe(8);
    for (const malo of ['', '?p=', '?p=0', '?p=9', '?p=-1', '?p=2.5', '?p=abc', '?p=1e1', '?p=%3Cscript%3E']) expect(paginaDeUrl(malo, 8)).toBeNull();
  });

  it('arma la URL de la página, sin parámetro para la portada y sin #', () => {
    expect(urlDePagina('https://ejemplo.mx/#revista', 5)).toBe('https://ejemplo.mx/?p=5');
    expect(urlDePagina('https://ejemplo.mx/?p=5', 1)).toBe('https://ejemplo.mx/');
    expect(urlDePagina('https://ejemplo.mx/?utm_source=wa&p=2', 7)).toBe('https://ejemplo.mx/?utm_source=wa&p=7');
  });

  it('la lupa abre llenando el alto disponible, en pasos de 0.5 entre 1 y 4', () => {
    expect(nivelAjustado(374, 764, 1, 1.5)).toBe(3); // celular vertical: la página a lo alto
    expect(nivelAjustado(1264, 720, 2, 1.5)).toBe(1.5); // escritorio a doble página
    expect(nivelAjustado(1264, 300, 2, 1.5)).toBe(1); // nunca menos de 1
    expect(nivelAjustado(300, 2000, 1, 1.5)).toBe(4); // nunca más de 4
  });
});
