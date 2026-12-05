import { describe, expect, it } from 'vitest';
import { estaVigente, hoyEnSabinas } from '../src/lib/vigencia.ts';
import { destinoZona, enlaceWhatsApp } from '../src/lib/whatsapp.ts';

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

  it('zona sin enlace usa el WhatsApp del comercio con el producto en el mensaje', () => {
    const url = destinoZona({ titulo: 'Tinaco 1,100 L' }, '528611234567', 'catálogo del Banquetazo Comercial 2026');
    expect(decodeURIComponent(url)).toContain('Hola, vi "Tinaco 1,100 L" en el catálogo del Banquetazo Comercial 2026');
  });

  it('respeta enlaces https y mensajes propios', () => {
    expect(destinoZona({ titulo: 'x', enlace: 'https://ejemplo.mx/' }, undefined, 'c')).toBe('https://ejemplo.mx/');
    expect(destinoZona({ titulo: 'x', enlace: 'whatsapp:Quiero info' }, '528611234567', 'c')).toBe(
      'https://wa.me/528611234567?text=Quiero%20info',
    );
  });
});
