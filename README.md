# El Banquetazo Comercial 2026 — catálogo digital

Sitio estático de una sola ruta (`/`) con el catálogo/revista digital interactiva del Banquetazo Comercial de Sabinas, Coahuila.

Requisitos: Node ≥ 22.23.4 (recomendado 24, ver `.nvmrc`).

```sh
npm ci
npm run dev        # desarrollo (valida el catálogo antes de iniciar)
npm run build      # genera dist/ (valida y procesa el catálogo antes)
npm run preview    # sirve dist/
npm run check      # tipos (astro check)
npm test           # Vitest
npm run catalogo   # solo validar content/catalogo.json y generar el manifiesto
```

## Contenido

- Todo el contenido está en `content/catalogo.json` (evento, revista, secciones por comercio, vigencias y zonas tocables). El esquema y sus reglas están en `src/lib/esquema.ts`; un dato inválido detiene el build con la lista de errores.
- El material de cada comercio va en `content/fuentes/<seccion>/` (PDF o imágenes). La conversión a páginas del visor llega en Fase 2.
- Secciones sin vigencia confirmada o vencidas se omiten automáticamente.

## Marca

- `src/assets/evento/logo-banquetazo.png` y `public/favicon-*.png`, `public/apple-touch-icon.png` se derivan del logo oficial con `node scripts/derivar-marca.ts "<ruta>/LOGO BANQUETAZO.png"` (original en `../JGCatalogo/Recursos/`, MD5 `1fb0d78d758a0e8cf1e0ce49a7831d3d`, sin modificar).
- Figtree (variable, subconjunto latino) en `public/fonts/`, licencia SIL OFL 1.1 en `public/fonts/Figtree-OFL.txt` (origen: `@fontsource-variable/figtree` 5.3.0).

## Despliegue

- Vercel (estático) con cabeceras de `vercel.json`.
- GitHub Actions: `ci.yml` (validación en cada push/PR) y `actualizar-vigencias.yml` (reconstrucción diaria; requiere el secreto `VERCEL_DEPLOY_HOOK`).
- Las cuentas de GitHub y Vercel deben pertenecer a CANACO Sabinas (docs/IMPLEMENTATION_PLAN.md, D3).

Documentación: `docs/`.
