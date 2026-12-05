// page-flip 2.0.7 no publica tipos: solo lo que usa src/scripts/visor.ts.
declare module 'page-flip/dist/js/page-flip.module.js' {
  export interface OpcionesPageFlip {
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    showCover?: boolean;
    usePortrait?: boolean;
    mobileScrollSupport?: boolean;
    maxShadowOpacity?: number;
    flippingTime?: number;
    startPage?: number;
  }
  export class PageFlip {
    constructor(elemento: HTMLElement, opciones: OpcionesPageFlip);
    loadFromHTML(hojas: HTMLElement[]): void;
    on(evento: 'flip' | 'changeOrientation' | 'init' | 'changeState', fn: (e: { data: unknown }) => void): PageFlip;
    flipNext(): void;
    flipPrev(): void;
    flip(pagina: number): void;
    turnToPage(pagina: number): void;
    getCurrentPageIndex(): number;
    getOrientation(): 'portrait' | 'landscape';
    update(): void;
  }
}
