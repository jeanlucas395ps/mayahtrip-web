import { AfterViewInit, Directive, ElementRef, OnDestroy, inject } from '@angular/core';

/**
 * Revela o elemento em cascata (`.revelar`/`.revelado`, `styles.css`) só
 * quando ele entra na tela — o efeito de "scroll reveal" que `mayahtrip.com`
 * usa na seção de recursos, sem precisar de uma biblioteca de animação.
 * Com `prefers-reduced-motion`, revela tudo de uma vez.
 */
@Directive({
  selector: '[appRevelar]',
  host: { class: 'revelar' },
})
export class RevelarDirective implements AfterViewInit, OnDestroy {
  private readonly elemento = inject(ElementRef<HTMLElement>);
  private observador?: IntersectionObserver;

  ngAfterViewInit(): void {
    const host = this.elemento.nativeElement;
    if (typeof IntersectionObserver === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      host.classList.add('revelado');
      return;
    }
    this.observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          host.classList.add('revelado');
          this.observador?.unobserve(host);
        }
      },
      { threshold: 0.15 },
    );
    this.observador.observe(host);
  }

  ngOnDestroy(): void {
    this.observador?.disconnect();
  }
}
