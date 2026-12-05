import { defineConfig } from 'astro/config';

/**
 * page-flip 2.0.7 inyecta sus estilos con un <style> en línea al cargarse, que la CSP (style-src 'self') bloquea.
 * Este plugin quita esa inyección; los mismos estilos se cargan desde src/styles/page-flip.css.
 * Si una versión nueva cambia el código, el build falla en lugar de publicar un visor sin estilos.
 */
function pageFlipSinEstilosEnLinea() {
  const INICIO = '!function(t,e){void 0===e&&(e={});var i=e.insertAt';
  return {
    name: 'page-flip-sin-estilos-en-linea',
    enforce: 'pre',
    transform(codigo, id) {
      if (!/[\\/]page-flip[\\/]dist[\\/]js[\\/]page-flip\.module\.js/.test(id)) return null;
      const ini = codigo.indexOf(INICIO);
      if (ini < 0) throw new Error('page-flip: no se encontró la inyección de estilos; revisa el plugin en astro.config.mjs');
      const css = codigo.indexOf('}("', ini) + 3;
      let fin = css;
      while (!(codigo[fin] === '"' && codigo[fin - 1] !== '\\')) fin++;
      // fin apunta a la comilla de cierre; le siguen ")" del llamado. Se conserva el ";".
      return { code: `${codigo.slice(0, ini)}void 0${codigo.slice(fin + 2)}`, map: null };
    },
  };
}

// Sitio estático de una sola ruta (/) + 404. Ver docs/ARCHITECTURE.md.
export default defineConfig({
  // shortcut: dominio provisional hasta que CANACO Sabinas defina el definitivo (docs/IMPLEMENTATION_PLAN.md D3)
  site: 'https://banquetazo-2026.vercel.app',
  output: 'static',
  trailingSlash: 'ignore',
  // CSS siempre en archivos: permite una CSP estricta (style-src 'self') en vercel.json
  build: { format: 'directory', inlineStylesheets: 'never' },
  vite: {
    plugins: [pageFlipSinEstilosEnLinea()],
    // Nada en línea: ni scripts pequeños ni recursos como data: URI (CSP script-src 'self')
    build: { assetsInlineLimit: 0 },
  },
});
