'use strict';

function prepararApertura() {
  const raiz = document.documentElement;
  const cortina = document.querySelector('.intro');
  const pelicula = cortina.querySelector('video');
  const respaldo = cortina.querySelector('.intro-respaldo');
  const repetir = document.querySelector('.repetir-apertura');
  let temporizador;
  let sesion = 0;

  function terminar() {
    sesion++;
    clearTimeout(temporizador);
    pelicula.pause();
    cortina.hidden = true;
    delete cortina.dataset.fase;
  }

  function revelar() {
    if (cortina.hidden || cortina.dataset.fase === 'salida') return;
    clearTimeout(temporizador);
    raiz.classList.add('portada-entrando');
    cortina.dataset.fase = 'salida';
    // Libera la página incluso si el navegador suprime el evento de animación.
    temporizador = setTimeout(terminar, 1150);
  }

  function usarRespaldo() {
    if (cortina.dataset.fase !== 'pelicula') return;
    clearTimeout(temporizador);
    pelicula.pause();
    respaldo.src = 'assets/movimiento/entrada-respaldo.webp';
    cortina.dataset.fase = 'respaldo';
    temporizador = setTimeout(revelar, 3300);
  }

  function reproducirVisible() {
    clearTimeout(temporizador);
    if (document.hidden) {
      pelicula.pause();
      return;
    }
    switch (cortina.dataset.fase) {
      case 'pelicula': {
        const actual = sesion;
        temporizador = setTimeout(usarRespaldo, 6500);
        pelicula.play().catch(() => { if (actual === sesion && !document.hidden) usarRespaldo(); });
        break;
      }
      case 'respaldo':
        temporizador = setTimeout(revelar, 3300);
        break;
      case 'salida':
        terminar();
        break;
    }
  }

  function iniciar() {
    sesion++;
    clearTimeout(temporizador);
    respaldo.removeAttribute('src');
    raiz.classList.remove('portada-entrando');
    cortina.hidden = false;
    const vertical = matchMedia('(orientation: portrait)').matches;
    pelicula.muted = true;
    pelicula.src = vertical ? 'assets/movimiento/entrada-hazlo-vertical.mp4' : 'assets/movimiento/entrada-hazlo.mp4';
    cortina.dataset.fase = 'pelicula';
    reproducirVisible();
  }

  pelicula.addEventListener('ended', revelar);
  pelicula.addEventListener('error', usarRespaldo);
  respaldo.addEventListener('error', revelar);
  cortina.addEventListener('animationend', evento => {
    if (evento.target === cortina && cortina.dataset.fase === 'salida') terminar();
  });
  document.addEventListener('visibilitychange', () => {
    if (!cortina.hidden) reproducirVisible();
  });
  document.addEventListener('keydown', evento => {
    if (!cortina.hidden && (evento.key === 'Escape' || evento.key === 'Tab')) terminar();
  }, true);
  repetir.hidden = false;
  repetir.addEventListener('click', iniciar);
  iniciar();
}

prepararApertura();
