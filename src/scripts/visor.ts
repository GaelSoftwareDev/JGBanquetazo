/**
 * Comportamiento del visor (src/components/Visor.astro). Se empaqueta como archivo externo (CSP script-src 'self').
 * Estilos solo por CSSOM (element.style / setProperty), nunca setAttribute('style'), que la CSP bloquearía.
 * Texto siempre con textContent: nunca innerHTML.
 */
import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';
import { nivelAjustado, paginaDeUrl, urlDePagina } from '../lib/enlace.ts';

const $ = <T extends Element>(raiz: ParentNode, sel: string) => {
  const el = raiz.querySelector<T>(sel);
  if (!el) throw new Error(`visor: falta ${sel}`);
  return el;
};

/** Carga de una hoja: indicador mientras llega la imagen y mensaje con "Reintentar" si falla. */
function vigilarCarga(hoja: HTMLElement, n: number) {
  const img = $<HTMLImageElement>(hoja, 'img');
  const listo = () => hoja.classList.remove('hoja--cargando');
  const fallo = () => {
    listo();
    if (hoja.querySelector('.hoja__error')) return;
    const caja = document.createElement('div');
    caja.className = 'hoja__error';
    caja.setAttribute('role', 'alert');
    const texto = document.createElement('p');
    texto.textContent = `No se pudo cargar la página ${n}.`;
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = 'Reintentar';
    boton.addEventListener('click', () => {
      caja.remove();
      hoja.classList.add('hoja--cargando');
      const marca = `?r=${Date.now()}`; // evita reutilizar la respuesta fallida
      img.srcset = img.srcset.replace(/\.webp(\?r=\d+)?/g, `.webp${marca}`);
      img.src = img.src.replace(/\.webp(\?r=\d+)?$/, `.webp${marca}`);
    });
    caja.append(texto, boton);
    hoja.append(caja);
  };
  img.addEventListener('load', listo);
  img.addEventListener('error', fallo);
  if (img.complete) img.naturalWidth ? listo() : img.currentSrc && fallo();
  else hoja.classList.add('hoja--cargando');
}

export function iniciarVisor() {
  const visor = document.querySelector<HTMLElement>('[data-visor]');
  if (!visor) return; // estado vacío: no hay revista
  const libro = $<HTMLElement>(visor, '[data-libro]');
  const hojas = [...libro.querySelectorAll<HTMLElement>('.hoja')];
  const indicadorPagina = $<HTMLElement>(visor, '[data-indicador-pagina]');
  const indicadorCategoria = $<HTMLElement>(visor, '[data-indicador-categoria]');
  const ant = $<HTMLButtonElement>(visor, '[data-ant]');
  const sig = $<HTMLButtonElement>(visor, '[data-sig]');
  const aviso = $<HTMLElement>(visor, '[data-aviso]');
  const miniaturas = [...visor.querySelectorAll<HTMLButtonElement>('.miniatura')];
  const titulo = document.title; // "JG Ferretería — Especial Banquetazo 2026": la marca va en lo que se comparte
  const total = hojas.length;
  const proporcion = Number(visor.dataset.ancho) / Number(visor.dataset.alto);
  const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  const inicial = paginaDeUrl(location.search, total);

  hojas.forEach((h, k) => vigilarCarga(h, k + 1));

  // stretch: la hoja se ajusta al contenedor; con menos de 2×minWidth (500 px) muestra una sola página.
  // page-flip fija min-width = minWidth en el contenedor: 250 cabe en celulares de 320 px sin desbordar.
  // Debe coincidir con el @media (min-width: 532px) de Visor.astro (500 + relleno).
  const flip = new PageFlip(libro, {
    width: Number(visor.dataset.ancho),
    height: Number(visor.dataset.alto),
    size: 'stretch',
    minWidth: 250,
    maxWidth: 1600,
    minHeight: 160,
    maxHeight: 2000,
    showCover: true,
    usePortrait: true,
    mobileScrollSupport: true,
    maxShadowOpacity: 0.35,
    flippingTime: movimiento.matches ? 1 : 700,
    startPage: (inicial ?? 1) - 1,
  });
  flip.loadFromHTML(hojas);

  /** Índices (desde 0) de las páginas visibles: 1 en celular, portada y contraportada; 2 en doble página. */
  function visibles(): number[] {
    const i = flip.getCurrentPageIndex();
    if (flip.getOrientation() === 'portrait' || i === 0 || i === total - 1) return [i];
    const izq = i % 2 === 1 ? i : i - 1; // con portada, la izquierda es impar
    return izq + 1 < total ? [izq, izq + 1] : [izq];
  }

  const etiquetaPaginas = (v: number[]) => {
    const [a, b] = [v[0]!, v[v.length - 1]!];
    return `${a === b ? `Página ${a + 1}` : `Páginas ${a + 1}–${b + 1}`} de ${total}`;
  };
  const categorias = (v: number[]) => [...new Set(v.map((k) => hojas[k]?.dataset.categoria ?? ''))].join(' / ');

  function actualizar() {
    const v = visibles();
    const [a, b] = [v[0]!, v[v.length - 1]!];
    indicadorPagina.textContent = etiquetaPaginas(v);
    indicadorCategoria.textContent = categorias(v);
    ant.disabled = a === 0;
    sig.disabled = b >= total - 1;
    // replaceState: el botón Atrás sale del catálogo en vez de recorrerlo página por página
    history.replaceState(history.state, '', urlDePagina(location.href, a + 1));
    // Carga progresiva: las hojas cercanas pasan a eager; el resto espera (loading=lazy)
    for (let k = Math.max(0, a - 2); k < Math.min(total, b + 4); k++) {
      const img = hojas[k]?.querySelector('img');
      if (img) img.loading = 'eager';
    }
    miniaturas.forEach((m, k) => {
      if (v.includes(k)) m.setAttribute('aria-current', 'page');
      else m.removeAttribute('aria-current');
    });
    // Desplaza solo la tira (no la página): scrollIntoView movería también la ventana en celular
    const mini = miniaturas[a];
    const tira = mini?.closest('ol');
    if (mini && tira) {
      const centro = mini.offsetLeft - (tira.clientWidth - mini.offsetWidth) / 2;
      tira.scrollTo({ left: centro, behavior: movimiento.matches ? 'auto' : 'smooth' });
    }
  }
  flip.on('flip', actualizar).on('changeOrientation', actualizar).on('init', actualizar);
  actualizar();
  // Enlace directo (?p=n) abierto desde WhatsApp u otro lado: llevar al lector al visor
  if (inicial && window.scrollY === 0) visor.scrollIntoView({ block: 'start' });

  const ir = (n: number) => (movimiento.matches ? flip.turnToPage(n - 1) : flip.flip(n - 1));
  ant.addEventListener('click', () => flip.flipPrev());
  sig.addEventListener('click', () => flip.flipNext());
  // Botones de la lista y accesos por categoría (enlaces ?p=n: con JavaScript se hojea sin recargar)
  document.querySelectorAll<HTMLElement>('[data-ir]').forEach((btn) =>
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      ir(Number(btn.dataset.ir));
      if (!visor.contains(btn)) visor.scrollIntoView({ behavior: movimiento.matches ? 'auto' : 'smooth' });
    }),
  );

  // ── Avisos breves (3–5 s; más si el usuario tiene que copiar el enlace a mano) ──
  let temporizador: number | undefined;
  const avisar = (texto: string, ms = 3500) => {
    aviso.textContent = texto;
    clearTimeout(temporizador);
    temporizador = window.setTimeout(() => (aviso.textContent = ''), ms);
  };

  // ── Compartir: Web Share donde exista; si no, copiar el enlace a la página actual ──
  $<HTMLButtonElement>(visor, '[data-compartir]').addEventListener('click', async () => {
    const v = visibles();
    const url = urlDePagina(location.href, v[0]! + 1);
    const datos = { title: titulo, text: `${titulo} · ${etiquetaPaginas(v)} (${categorias(v)})`, url };
    if (navigator.share && (!navigator.canShare || navigator.canShare(datos))) {
      try {
        await navigator.share(datos);
        return;
      } catch (e) {
        if ((e as DOMException).name === 'AbortError') return; // el usuario cerró el menú
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      avisar(`Enlace copiado: ${etiquetaPaginas(v).toLowerCase()}`);
    } catch {
      avisar(`Copia este enlace: ${url}`, 10000);
    }
  });

  // ── Lupa: copia de las hojas visibles en 1600 px, con sus zonas (en % de la hoja, no se desplazan) ──
  const lupa = $<HTMLDialogElement>(document, '[data-lupa]');
  const lienzo = $<HTMLElement>(lupa, '[data-lupa-lienzo]');
  const salidaNivel = $<HTMLOutputElement>(lupa, '[data-lupa-nivel]');
  const menos = $<HTMLButtonElement>(lupa, '[data-lupa-menos]');
  const mas = $<HTMLButtonElement>(lupa, '[data-lupa-mas]');
  let nivel = 1;
  const aplicarNivel = () => {
    lienzo.style.setProperty('--nivel', String(nivel));
    salidaNivel.value = `${Math.round(nivel * 100)} %`;
    menos.disabled = nivel <= 1;
    mas.disabled = nivel >= 4;
  };
  $<HTMLButtonElement>(visor, '[data-zoom]').addEventListener('click', () => {
    const v = visibles();
    const copias = v.map((k) => {
      const copia = hojas[k]!.cloneNode(true) as HTMLElement;
      // page-flip posiciona las hojas por CSSOM; la copia vuelve al flujo normal
      for (const el of [copia, ...copia.querySelectorAll<HTMLElement>('*')]) el.removeAttribute('style');
      copia.className = 'hoja'; // sin stf__item (display: none) ni las demás clases de page-flip
      copia.querySelector('.hoja__error')?.remove();
      const img = $<HTMLImageElement>(copia, 'img');
      img.srcset = '';
      img.src = img.src.replace(/-\d+\.webp(\?r=\d+)?$/, '-1600.webp');
      img.loading = 'eager';
      vigilarCarga(copia, k + 1);
      return copia;
    });
    lienzo.replaceChildren(...copias);
    lienzo.style.setProperty('--hojas', String(copias.length));
    $<HTMLElement>(lupa, '[data-lupa-titulo]').textContent = `${etiquetaPaginas(v)} · ${categorias(v)}`;
    lupa.showModal();
    // Abre a la medida que llena el alto disponible (en celular vertical: la página a lo alto, se desplaza a lo ancho)
    nivel = nivelAjustado(lienzo.clientWidth, lienzo.clientHeight - 16, copias.length, proporcion);
    aplicarNivel();
  });
  mas.addEventListener('click', () => ((nivel = Math.min(4, nivel + 0.5)), aplicarNivel()));
  menos.addEventListener('click', () => ((nivel = Math.max(1, nivel - 0.5)), aplicarNivel()));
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
