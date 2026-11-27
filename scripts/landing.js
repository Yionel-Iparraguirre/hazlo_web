'use strict';

function activarMenu() {
  const boton = document.querySelector('.menu-toggle');
  const menu = document.querySelector('#navegacion');

  function cambiar(abierto) {
    boton.setAttribute('aria-expanded', String(abierto));
    boton.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
    menu.classList.toggle('open', abierto);
  }

  boton.hidden = false;
  boton.addEventListener('click', () => cambiar(boton.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) {
      const menuEstabaAbierto = boton.getAttribute('aria-expanded') === 'true';
      cambiar(false);
      if (menuEstabaAbierto) boton.focus({ preventScroll: true });
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      cambiar(false);
      boton.focus();
    }
  });
  matchMedia('(max-width: 710px)').addEventListener('change', () => cambiar(false));
}

function activarRecorridos() {
  const lista = document.querySelector('.role-tabs');
  const pestanas = [...lista.querySelectorAll('button')];
  lista.setAttribute('role', 'tablist');

  const recorrido = lista.closest('.journey');
  const paneles = pestanas.map(boton => document.getElementById(boton.getAttribute('aria-controls')));
  const observador = 'IntersectionObserver' in window ? new IntersectionObserver(entradas => {
    for (const entrada of entradas) {
      const panel = entrada.target.closest('.journey-panel');
      if (!panel.inert) panel.classList.toggle('pasos-visibles', entrada.isIntersecting);
    }
  }, { threshold: .1 }) : null;

  function elegir(indice, enfocar = false) {
    if (enfocar) pestanas[indice].focus();
    if (recorrido.dataset.ruta === pestanas[indice].dataset.role) return;
    recorrido.dataset.ruta = pestanas[indice].dataset.role;

    pestanas.forEach((boton, i) => {
      const elegido = i === indice;
      const panel = paneles[i];
      const pasos = panel.querySelector('.steps');
      boton.setAttribute('role', 'tab');
      boton.setAttribute('aria-selected', String(elegido));
      boton.tabIndex = elegido ? 0 : -1;
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-hidden', String(!elegido));
      panel.inert = !elegido;
      panel.tabIndex = elegido ? 0 : -1;
      if (elegido) {
        panel.classList.remove('pasos-visibles');
        if (observador) observador.observe(pasos);
        else panel.classList.add('pasos-visibles');
      } else {
        observador?.unobserve(pasos);
      }
    });
  }

  pestanas.forEach((boton, i) => {
    boton.addEventListener('click', () => elegir(i));
    boton.addEventListener('keydown', event => {
      const ultima = pestanas.length - 1;
      const destino = { ArrowRight: (i + 1) % pestanas.length, ArrowLeft: (i + ultima) % pestanas.length, Home: 0, End: ultima }[event.key];
      if (destino === undefined) return;
      event.preventDefault();
      elegir(destino, true);
    });
  });

  function seguirEnlace() {
    const indice = pestanas.findIndex(boton => '#' + boton.getAttribute('aria-controls') === location.hash);
    if (indice < 0) return;
    elegir(indice);
    lista.closest('section').scrollIntoView({ block: 'start' });
  }

  elegir(0);
  seguirEnlace();
  window.addEventListener('hashchange', seguirEnlace);
  document.querySelectorAll('a[href^="#ruta-"]').forEach(enlace => {
    enlace.addEventListener('click', () => {
      if (enlace.hash === location.hash) seguirEnlace();
    });
  });
}

function activarCintaSectores() {
  const ventana = document.querySelector('.sector-ventana');
  const lista = ventana.querySelector('.sector-list');
  const copia = lista.cloneNode(true);
  copia.setAttribute('aria-hidden', 'true');
  for (const enlace of copia.querySelectorAll('a')) enlace.tabIndex = -1;
  lista.after(copia);
  ventana.classList.add('en-bucle');
  ventana.addEventListener('focusout', evento => {
    if (!ventana.contains(evento.relatedTarget)) ventana.scrollLeft = 0;
  });
}

function activarCarruseles() {
  if (!window.Swiper) return;
  const sistema = matchMedia('(prefers-reduced-motion: reduce)');
  const velocidad = () => document.documentElement.hasAttribute('data-animaciones') ? 385 : 0;
  for (const region of document.querySelectorAll('[data-carousel]')) {
    const controles = region.querySelector('[data-carrusel-controles]');
    const esGuia = region.dataset.carousel === 'guias';
    const carrusel = new Swiper(region.querySelector('.swiper'), {
      slidesPerView: esGuia ? 1.06 : 1.7,
      spaceBetween: 12,
      speed: velocidad(),
      watchOverflow: true,
      navigation: {
        prevEl: region.querySelector('.carrusel-anterior'),
        nextEl: region.querySelector('.carrusel-siguiente'),
      },
      a11y: {
        containerRoleDescriptionMessage: 'carrusel',
        prevSlideMessage: 'Anterior',
        nextSlideMessage: 'Siguiente',
        firstSlideMessage: 'Primera tarjeta',
        lastSlideMessage: 'Última tarjeta',
        slideLabelMessage: '{{index}} de {{slidesLength}}',
      },
      breakpoints: {
        560: { slidesPerView: esGuia ? 1.6 : 2.65, spaceBetween: 14 },
        790: { slidesPerView: esGuia ? 2 : 3.2, spaceBetween: 15 },
        1190: { slidesPerView: esGuia ? 3 : 4.4, spaceBetween: 18 },
      },
    });

    function actualizarControles() {
      controles.hidden = carrusel.isLocked;
    }

    actualizarControles();
    carrusel.on('lock unlock resize', actualizarControles);
    sistema.addEventListener('change', () => {
      carrusel.params.speed = velocidad();
    });
  }
}

function conectarDescarga() {
  const { googlePlay, instagram } = window.HazloEnlaces;
  const boton = document.querySelector('#store-action');
  for (const red of document.querySelectorAll('[data-instagram]')) {
    red.href = instagram;
    red.querySelector('strong').textContent = '@' + new URL(instagram).pathname.split('/').filter(Boolean)[0];
  }
  boton.href = googlePlay || instagram;
  if (googlePlay) {
    boton.querySelector('span').textContent = 'Descargar en Google Play';
    document.querySelector('#store-note').textContent = 'Descarga la app para Android desde la ficha oficial de HAZLO en Google Play.';
  }
}

document.documentElement.classList.add('enhanced');
activarMenu();
activarRecorridos();
activarCintaSectores();
activarCarruseles();
conectarDescarga();

