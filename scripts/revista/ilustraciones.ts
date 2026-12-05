/**
 * Ilustraciones genéricas por tipo de producto (dibujo propio, colores JG) para los productos sin foto oficial.
 * No representan un modelo concreto: la revista las rotula "Imagen ilustrativa".
 * Cada dibujo usa un lienzo de 120×120.
 */
const AZUL = '#064BA9', MARINO = '#002E70', AMARILLO = '#FFDA00';
const trazo = (c: string) => `<g fill="#FFFFFF" stroke="${AZUL}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${c}</g>`;
const acento = (c: string) => `<g fill="${AMARILLO}" stroke="${MARINO}" stroke-width="2" stroke-linejoin="round">${c}</g>`;

const DIBUJOS = {
  mezcladora:
    trazo('<rect x="38" y="92" width="44" height="10" rx="3"/><rect x="52" y="50" width="16" height="42" rx="4"/><path d="M60 50 Q60 26 86 26 L94 26 L94 36" fill="none"/><path d="M58 46 L40 30" fill="none"/>') +
    acento('<path d="M94 44 q-5 8 0 10 q5 -2 0 -10 z"/>'),
  coladera: trazo('<rect x="18" y="18" width="84" height="84" rx="8"/><circle cx="60" cy="60" r="30"/><path d="M42 48 H78 M36 60 H84 M42 72 H78" fill="none"/>') + acento('<circle cx="60" cy="60" r="5"/>'),
  espejo: trazo('<rect x="28" y="12" width="64" height="96" rx="10"/><rect x="36" y="20" width="48" height="80" rx="6"/>') + acento('<path d="M44 44 L58 30 L62 34 L48 48 Z M50 58 L70 38 L72 42 L52 62 Z"/>'),
  mosqueton:
    trazo('<path d="M46 16 h20 a20 20 0 0 1 20 20 v48 a20 20 0 0 1 -20 20 h-20 a20 20 0 0 1 -20 -20 v-48 a20 20 0 0 1 20 -20 z" fill="none" stroke-width="7"/>') +
    acento('<rect x="80" y="40" width="10" height="34" rx="3"/>'),
  tinaco:
    trazo('<rect x="28" y="28" width="64" height="80" rx="16"/><path d="M30 56 H90 M30 82 H90" fill="none"/>') +
    `<ellipse cx="60" cy="26" rx="22" ry="7" fill="${MARINO}"/>`,
  bomba:
    trazo('<rect x="16" y="88" width="88" height="10" rx="3"/><rect x="20" y="48" width="48" height="38" rx="8"/><path d="M28 56 V78 M38 56 V78 M48 56 V78" fill="none"/><circle cx="82" cy="66" r="18"/><rect x="76" y="34" width="12" height="16" rx="2"/>') +
    acento('<circle cx="82" cy="66" r="6"/>'),
  boiler: trazo('<rect x="34" y="16" width="52" height="92" rx="12"/><path d="M48 16 V6 M72 16 V6" fill="none"/>') + acento('<rect x="46" y="74" width="28" height="18" rx="4"/>'),
  bote: trazo('<path d="M34 36 L86 36 L80 106 L40 106 Z"/><rect x="28" y="24" width="64" height="12" rx="4"/><path d="M50 50 V94 M60 50 V94 M70 50 V94" fill="none"/>') + acento('<rect x="52" y="16" width="16" height="8" rx="3"/>'),
  calentador: trazo('<rect x="26" y="14" width="68" height="84" rx="10"/><path d="M40 104 H52 M68 104 H80" fill="none"/>') + `<path d="M38 32 H82 M38 46 H82 M38 60 H82 M38 74 H82" stroke="${AMARILLO}" stroke-width="5" stroke-linecap="round"/>`,
  gabinete:
    trazo('<rect x="22" y="56" width="76" height="48" rx="4"/><path d="M60 56 V104" fill="none"/><rect x="18" y="48" width="84" height="10" rx="3"/><path d="M60 48 V30 Q60 24 68 24 H74" fill="none"/>') +
    acento('<rect x="50" y="74" width="4" height="12" rx="1"/><rect x="66" y="74" width="4" height="12" rx="1"/>'),
  lavabo: trazo('<rect x="16" y="34" width="88" height="56" rx="10"/><rect x="26" y="44" width="68" height="38" rx="14"/>') + acento('<circle cx="60" cy="68" r="5"/><circle cx="60" cy="38" r="3"/>'),
  cubeta: trazo('<path d="M32 38 L88 38 L84 106 L36 106 Z"/><rect x="28" y="30" width="64" height="10" rx="3"/><path d="M32 36 Q60 2 88 36" fill="none"/>') + acento('<rect x="42" y="58" width="36" height="26" rx="3"/>'),
  silla: trazo('<rect x="38" y="12" width="44" height="36" rx="5"/><rect x="32" y="58" width="56" height="10" rx="3"/><path d="M42 48 V58 M78 48 V58 M40 68 L32 108 M80 68 L88 108" fill="none"/>'),
  mesa: trazo('<rect x="10" y="42" width="100" height="10" rx="3"/><path d="M22 52 L30 102 M98 52 L90 102 M26 78 H94" fill="none"/>') + acento('<rect x="52" y="44" width="16" height="6" rx="2"/>'),
  tubo: trazo('<rect x="12" y="46" width="92" height="28" rx="14"/><ellipse cx="98" cy="60" rx="6" ry="14"/>') + `<path d="M22 50 H90" stroke="${AMARILLO}" stroke-width="4" stroke-linecap="round"/>`,
  puerta: trazo('<rect x="34" y="8" width="52" height="106" rx="2"/><rect x="42" y="18" width="36" height="36" rx="2"/><rect x="42" y="64" width="36" height="40" rx="2"/>') + acento('<circle cx="78" cy="60" r="4"/>'),
  sanitario: trazo('<rect x="32" y="10" width="56" height="32" rx="6"/><path d="M28 48 H92 Q92 80 70 86 L74 108 H46 L50 86 Q28 80 28 48 Z"/>') + acento('<rect x="72" y="18" width="10" height="6" rx="2"/>'),
  tanqueGas: trazo('<rect x="36" y="30" width="48" height="78" rx="18"/><rect x="44" y="16" width="32" height="18" rx="5"/><path d="M38 60 H82" fill="none"/>') + acento('<rect x="54" y="6" width="12" height="10" rx="2"/>'),
  estacionario: trazo('<rect x="10" y="38" width="100" height="46" rx="23"/><path d="M30 84 V100 M90 84 V100 M22 100 H38 M82 100 H98" fill="none"/>') + acento('<rect x="54" y="28" width="12" height="10" rx="2"/>'),
};
export type Tipo = keyof typeof DIBUJOS;

/** Por descripción del tabloide; el orden importa (p. ej. "calentador … tanque gas" es calentador). */
const REGLAS: [RegExp, Tipo][] = [
  [/MEZCLADORA/i, 'mezcladora'],
  [/RESUMIDERO|COLADERA/i, 'coladera'],
  [/ESPEJO/i, 'espejo'],
  [/MOSQUETON/i, 'mosqueton'],
  [/TINACO/i, 'tinaco'],
  [/SISTEMA INTEGRAL|BOMBA/i, 'bomba'],
  [/BOILER/i, 'boiler'],
  [/BOTE/i, 'bote'],
  [/CALENTADOR/i, 'calentador'],
  [/SANITARIO|TAZA/i, 'sanitario'],
  [/SOBREPONER/i, 'lavabo'],
  [/GABINETE|c\/ Lavabo/i, 'gabinete'],
  [/IMPERMEABILIZANTE|GAL[ÓO]N/i, 'cubeta'],
  [/SILLA/i, 'silla'],
  [/MESA/i, 'mesa'],
  [/TUBO/i, 'tubo'],
  [/PUERTA/i, 'puerta'],
  [/ESTACIONARIO/i, 'estacionario'],
  [/TANQUE/i, 'tanqueGas'],
];

export function tipoDe(descripcion: string): Tipo {
  const r = REGLAS.find(([re]) => re.test(descripcion));
  if (!r) throw new Error(`Sin ilustración para "${descripcion}": agregar una regla en scripts/revista/ilustraciones.ts`);
  return r[1];
}

/** Marcado SVG (lienzo 120×120) de la ilustración del producto. */
export const ilustracion = (descripcion: string) => DIBUJOS[tipoDe(descripcion)];
