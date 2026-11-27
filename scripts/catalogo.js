'use strict';

function normalizarBusqueda(texto) {
  return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es-PE');
}

function activarCatalogo() {
  const formulario = document.querySelector('#buscador');
  const entrada = document.querySelector('#puesto-buscar');
  const ubicacion = document.querySelector('#lugar-buscar');
  const seccion = document.querySelector('#empleos');
  const titulo = document.querySelector('#titulo-empleos');
  const estado = document.querySelector('#estado-resultados');
  const vacio = seccion.querySelector('[data-sin-resultados]');
  const limpiar = seccion.querySelector('[data-limpiar]');
  const sectores = [...seccion.querySelectorAll('[data-filtro-sector]')];
  const modalidades = [...seccion.querySelectorAll('[data-filtro-modalidad]')];

  const puestos = [...seccion.querySelectorAll('[data-puesto]')].map(elemento => ({
    elemento,
    texto: normalizarBusqueda([
      elemento.querySelector('h3').textContent,
      elemento.querySelector('.puesto-meta').textContent,
      elemento.querySelector('.puesto-pretitle').textContent,
      elemento.dataset.busqueda,
    ].join(' ')),
  }));

  let consulta = '';
  let lugar = '';
  let sector = '';
  let modalidad = '';

  function actualizar() {
    const palabras = normalizarBusqueda(consulta).match(/[\p{L}\p{N}]+/gu) || [];
    let encontrados = 0;

    for (const { elemento, texto } of puestos) {
      const coincide =
        (!sector || elemento.dataset.sector === sector) &&
        (!lugar || elemento.dataset.lugar === lugar) &&
        (!modalidad || elemento.dataset.modalidad === modalidad) &&
        palabras.every(palabra => texto.includes(palabra));
      elemento.classList.toggle('puesto-aparece', coincide && elemento.hidden);
      elemento.hidden = !coincide;
      encontrados += Number(coincide);
    }

    for (const boton of sectores) boton.setAttribute('aria-pressed', String(boton.dataset.filtroSector === sector));
    for (const boton of modalidades) boton.setAttribute('aria-pressed', String(boton.dataset.filtroModalidad === modalidad));

    const cantidad = encontrados === 1 ? '1 puesto de ejemplo' : encontrados + ' puestos de ejemplo';
    const porConsulta = consulta ? ' para «' + consulta + '»' : '';
    const porLugar = lugar ? ' · ' + ubicacion.selectedOptions[0].textContent : '';
    estado.textContent = cantidad + porConsulta + porLugar;
    vacio.hidden = encontrados > 0;
    limpiar.hidden = !(sector || lugar || modalidad || consulta);
  }

  function irAResultados() {
    if (location.hash !== '#empleos') history.pushState(null, '', '#empleos');
    titulo.focus({ preventScroll: true });
    seccion.scrollIntoView({ block: 'start' });
  }

  function restablecer() {
    formulario.reset();
    consulta = '';
    lugar = '';
    sector = '';
    modalidad = '';
  }

  formulario.addEventListener('submit', event => {
    event.preventDefault();
    consulta = entrada.value.trim();
    lugar = ubicacion.value;
    sector = '';
    modalidad = '';
    actualizar();
    irAResultados();
  });

  for (const boton of sectores) {
    boton.addEventListener('click', () => {
      sector = boton.dataset.filtroSector;
      actualizar();
    });
  }
  for (const boton of modalidades) {
    boton.addEventListener('click', () => {
      modalidad = boton.dataset.filtroModalidad;
      actualizar();
    });
  }

  for (const enlace of document.querySelectorAll('[data-elegir-sector]')) {
    enlace.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      restablecer();
      sector = enlace.dataset.elegirSector;
      actualizar();
      irAResultados();
    });
  }
  limpiar.addEventListener('click', () => {
    restablecer();
    actualizar();
    sectores[0].focus();
  });

  formulario.hidden = false;
  seccion.querySelector('[data-filtros]').hidden = false;
  seccion.querySelector('[data-resultados]').hidden = false;
  actualizar();
}

function activarLectura() {
  const dialogo = document.querySelector('#dialogo-ficha');
  if (typeof dialogo.showModal !== 'function') return;
  const titulo = dialogo.querySelector('#dialogo-titulo');
  const contenido = dialogo.querySelector('#dialogo-texto');

  for (const resumen of document.querySelectorAll('.ficha summary')) {
    resumen.setAttribute('aria-haspopup', 'dialog');
    resumen.addEventListener('click', event => {
      event.preventDefault();
      const tarjeta = resumen.closest('.content-card');
      titulo.textContent = tarjeta.querySelector('h3').textContent;
      contenido.replaceChildren(tarjeta.querySelector('.ficha-contenido').cloneNode(true));
      dialogo.showModal();
    });
  }
  dialogo.addEventListener('click', event => {
    if (event.target === dialogo || event.target.closest('[data-cerrar-ficha]')) dialogo.close();
  });
}

activarCatalogo();
activarLectura();

