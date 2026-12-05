/**
 * Flechas de los carruseles de promociones (en la cabecera de la sección): solo desplazan la lista.
 * Sin JavaScript la lista se recorre deslizando o con la barra; las flechas quedan ocultas.
 */
export function iniciarCarruseles() {
  const movimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-carrusel]').forEach((carrusel) => {
    const lista = carrusel.querySelector<HTMLElement>('[data-carrusel-lista]');
    const controles = carrusel.querySelector<HTMLElement>('[data-carrusel-controles]');
    const ant = carrusel.querySelector<HTMLButtonElement>('[data-carrusel-ant]');
    const sig = carrusel.querySelector<HTMLButtonElement>('[data-carrusel-sig]');
    if (!lista || !controles || !ant || !sig) return;

    const actualizar = () => {
      const max = lista.scrollWidth - lista.clientWidth;
      controles.hidden = max <= 1;
      ant.disabled = lista.scrollLeft <= 1;
      sig.disabled = lista.scrollLeft >= max - 1;
    };
    // Se desplaza a la posición exacta de una tarjeta: con scroll-snap obligatorio, Chromium cancela el
    // desplazamiento suave hacia un punto intermedio (scrollBy) y la lista no se mueve.
    const mover = (sentido: 1 | -1) => {
      const items = [...lista.children] as HTMLElement[];
      const inicio = items[0]?.offsetLeft ?? 0;
      const posiciones = items.map((it) => it.offsetLeft - inicio);
      const actual = lista.scrollLeft;
      const meta = actual + sentido * lista.clientWidth * 0.8;
      // Avanza hasta la última tarjeta que empieza dentro del 80 % visible (al menos una); retrocede igual
      const destino =
        sentido > 0
          ? (posiciones.filter((p) => p > actual + 1 && p <= meta).at(-1) ?? posiciones.find((p) => p > actual + 1) ?? actual)
          : (posiciones.filter((p) => p < actual - 1 && p >= meta).at(0) ?? posiciones.filter((p) => p < actual - 1).at(-1) ?? 0);
      lista.scrollTo({ left: destino, behavior: movimiento.matches ? 'auto' : 'smooth' });
    };

    ant.addEventListener('click', () => mover(-1));
    sig.addEventListener('click', () => mover(1));
    lista.addEventListener('scroll', actualizar, { passive: true });
    new ResizeObserver(actualizar).observe(lista);
    actualizar();
  });
}
