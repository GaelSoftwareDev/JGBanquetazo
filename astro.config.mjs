import { defineConfig } from 'astro/config';

// Sitio estático de una sola ruta (/) + 404. Ver docs/ARCHITECTURE.md.
export default defineConfig({
  // shortcut: dominio provisional hasta que CANACO Sabinas defina el definitivo (docs/IMPLEMENTATION_PLAN.md D3)
  site: 'https://banquetazo-2026.vercel.app',
  output: 'static',
  trailingSlash: 'ignore',
  // CSS siempre en archivos: permite una CSP estricta (style-src 'self') en vercel.json
  build: { format: 'directory', inlineStylesheets: 'never' },
});
