/**
 * Comportamiento del visor (src/components/Visor.astro). Se empaqueta como archivo externo (CSP script-src 'self').
 * Estilos solo por CSSOM (element.style / setProperty), nunca setAttribute('style'), que la CSP bloquearía.
 */
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';

const $ = <T extends Element>(raiz: ParentNode, sel: string) => {
  const el = raiz.querySelector<T>(sel);
  if (!el) throw new Error(`visor: falta ${sel}`);
  return el;
};

export function iniciarVisor() {
  const visor = document.querySelector<HTMLElement>('[data-visor]');
  if (!visor) return; // estado vacío: no hay revista
  const libro = $<HTMLElement>(visor, '[data-libro]');
  const hojas = [...libro.querySelectorAll<HTMLElement>('.hoja')];
  const indicador = $<HTMLElement>(visor, '[data-indicador]');
  const ant = $<HTMLButtonElement>(visor, '[data-ant]');
  const sig = $<HTMLButtonElement>(visor, '[data-sig]');
  const miniaturas = [...visor.querySelectorAll<HTMLButtonElement>('.miniatura')];
  const total = hojas.length;
  const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');

  // stretch: la hoja se ajusta al contenedor; con menos de 2×minWidth (500 px) muestra una sola página.
  // page-flip fija min-width = minWidth en el contenedor: 250 cabe en celulares de 320 px sin desbordar.
  // Debe coincidir con el @media (min-width: 532px) de Visor.astro (500 + relleno).
  const flip = new PageFlip(libro, {
    width: Number(visor.dataset.ancho),
    height: Number(visor.dataset.alto),
    size: 'stretch',
    minWidth: 250,
    maxWidth: 1600,
    minHeight: 200,
    maxHeight: 2000,
    showCover: true,
    usePortrait: true,
    mobileScrollSupport: true,
    maxShadowOpacity: 0.35,
    flippingTime: movimiento.matches ? 1 : 700,
  });
  flip.loadFromHTML(hojas);

  /** Índices (desde 0) de las páginas visibles: 1 en celular, portada y contraportada; 2 en doble página. */
  function visibles(): number[] {
    const i = flip.getCurrentPageIndex();
    if (flip.getOrientation() === 'portrait' || i === 0 || i === total - 1) return [i];
    const izq = i % 2 === 1 ? i : i - 1; // con portada, la izquierda es impar
    return izq + 1 < total ? [izq, izq + 1] : [izq];
  }

  const seccion = (k: number) => hojas[k]?.querySelector('img')?.alt.split(', ').slice(1).join(', ') ?? '';

  function actualizar() {
    const v = visibles();
    const [a, b] = [v[0]!, v[v.length - 1]!];
    const secciones = [...new Set(v.map(seccion))].join(' / ');
    indicador.textContent = `${a === b ? `Página ${a + 1}` : `Páginas ${a + 1}–${b + 1}`} de ${total} · ${secciones}`;
    ant.disabled = a === 0;
    sig.disabled = b >= total - 1;
    // Carga progresiva: las hojas cercanas pasan a eager; el resto espera (loading=lazy)
    for (let k = Math.max(0, a - 2); k < Math.min(total, b + 4); k++) {
      const img = hojas[k]?.querySelector('img');
      if (img) img.loading = 'eager';
    }
    miniaturas.forEach((m, k) => {
      if (v.includes(k)) m.setAttribute('aria-current', 'page');
      else m.removeAttribute('aria-current');
    });
    miniaturas[a]?.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: movimiento.matches ? 'auto' : 'smooth' });
  }
  flip.on('flip', actualizar).on('changeOrientation', actualizar).on('init', actualizar);
  actualizar();

  const ir = (n: number) => (movimiento.matches ? flip.turnToPage(n - 1) : flip.flip(n - 1));
  ant.addEventListener('click', () => flip.flipPrev());
  sig.addEventListener('click', () => flip.flipNext());
  document.querySelectorAll<HTMLButtonElement>('[data-ir]').forEach((btn) =>
    btn.addEventListener('click', () => {
      ir(Number(btn.dataset.ir));
      if (!visor.contains(btn)) visor.scrollIntoView({ behavior: movimiento.matches ? 'auto' : 'smooth' });
    }),
  );

  // ── Lupa: copia de las hojas visibles en 1600 px, con sus zonas (en % de la hoja, no se desplazan) ──
  const lupa = $<HTMLDialogElement>(document, '[data-lupa]');
  const lienzo = $<HTMLElement>(lupa, '[data-lupa-lienzo]');
  let nivel = 1;
  const aplicarNivel = () => lienzo.style.setProperty('--nivel', String(nivel));
  $<HTMLButtonElement>(visor, '[data-zoom]').addEventListener('click', () => {
    const copias = visibles().map((k) => {
      const copia = hojas[k]!.cloneNode(true) as HTMLElement;
      // page-flip posiciona las hojas por CSSOM; la copia vuelve al flujo normal
      for (const el of [copia, ...copia.querySelectorAll<HTMLElement>('*')]) el.removeAttribute('style');
      copia.className = 'hoja'; // sin stf__item (display: none) ni las demás clases de page-flip
      const img = $<HTMLImageElement>(copia, 'img');
      img.srcset = '';
      img.src = img.src.replace(/-\d+\.webp$/, '-1600.webp');
      img.loading = 'eager';
      return copia;
    });
    lienzo.replaceChildren(...copias);
    lienzo.style.setProperty('--hojas', String(copias.length));
    $<HTMLElement>(lupa, '[data-lupa-titulo]').textContent = indicador.textContent;
    nivel = window.innerWidth < 752 ? 2 : 1;
    aplicarNivel();
    lupa.showModal();
  });
  $<HTMLButtonElement>(lupa, '[data-lupa-mas]').addEventListener('click', () => ((nivel = Math.min(4, nivel + 0.5)), aplicarNivel()));
  $<HTMLButtonElement>(lupa, '[data-lupa-menos]').addEventListener('click', () => ((nivel = Math.max(1, nivel - 0.5)), aplicarNivel()));
  $<HTMLButtonElement>(lupa, '[data-lupa-cerrar]').addEventListener('click', () => lupa.close());
  lupa.addEventListener('click', (e) => e.target === lupa && lupa.close()); // clic en el fondo
  lupa.addEventListener('close', () => lienzo.replaceChildren());

  // ── Pantalla completa (no existe en iPhone: el botón queda oculto) ──
  const pantalla = $<HTMLButtonElement>(visor, '[data-pantalla]');
  if (document.fullscreenEnabled) {
    pantalla.hidden = false;
    pantalla.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : visor.requestFullscreen()));
    document.addEventListener('fullscreenchange', () => {
      const etiqueta = document.fullscreenElement === visor ? 'Salir de pantalla completa' : 'Pantalla completa';
      pantalla.setAttribute('aria-label', etiqueta);
      pantalla.title = etiqueta;
    });
  }

  // ── Teclado: flechas y AvPág/RePág pasan página; Inicio/Fin van a portada/contraportada ──
  document.addEventListener('keydown', (e) => {
    if (lupa.open || e.altKey || e.ctrlKey || e.metaKey) return;
    // Solo con el foco en el visor o en ningún control: AvPág/Inicio siguen desplazando la lista y la página
    const destino = e.target;
    if (destino instanceof Element && destino !== document.body && !visor.contains(destino)) return;
    const accion = {
      ArrowRight: () => flip.flipNext(),
      PageDown: () => flip.flipNext(),
      ArrowLeft: () => flip.flipPrev(),
      PageUp: () => flip.flipPrev(),
      Home: () => ir(1),
      End: () => ir(total),
    }[e.key];
    if (!accion) return;
    e.preventDefault();
    accion();
  });
}
