'use strict';

function activarVideosEnBucle() {
  const videos = document.querySelectorAll('video[autoplay][loop]');
  function reproducir(video) {
    if (!document.hidden && video.paused && !video.error) video.play().catch(() => {});
  }
  function reanudar() {
    videos.forEach(reproducir);
  }
  // En móvil el navegador puede suspender un video fuera de pantalla.
  if ('IntersectionObserver' in window) {
    const observador = new IntersectionObserver(entradas => {
      for (const entrada of entradas) {
        if (entrada.isIntersecting) reproducir(entrada.target);
      }
    });
    videos.forEach(video => observador.observe(video));
  }
  window.addEventListener('pageshow', reanudar);
  document.addEventListener('visibilitychange', reanudar);
  document.addEventListener('pointerup', reanudar);
  document.addEventListener('keydown', reanudar);
  reanudar();
}

function animarSecciones() {
  if (!('IntersectionObserver' in window)) return;
  const observador = new IntersectionObserver(entradas => {
    for (const entrada of entradas) {
      entrada.target.classList.toggle('seccion-visible', entrada.isIntersecting);
    }
  }, { rootMargin: '0px 0px -24px 0px' });
  for (const elemento of document.querySelectorAll('[data-reveal]')) {
    elemento.classList.add('seccion-observada');
    observador.observe(elemento);
  }
}

activarVideosEnBucle();
animarSecciones();
