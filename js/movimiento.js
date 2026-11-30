/* Movimiento de la página. Sin librerías.
   Todo es una mejora: sin JavaScript la página se ve completa. */
(function () {
  /* Encabezado: la marca (malla y nombre) aparece cuando la portada sale de la pantalla.
     Con movimiento reducido aparece sin fundido (ver CSS). */
  var encabezado = document.querySelector('.encabezado');
  var portada = document.getElementById('portada');
  if (encabezado && portada) {
    if (!('IntersectionObserver' in window)) {
      encabezado.classList.add('encabezado--marca');
    } else {
      new IntersectionObserver(function (entradas) {
        encabezado.classList.toggle('encabezado--marca', !entradas[0].isIntersecting);
      }, { rootMargin: '-52px 0px 0px 0px' }).observe(portada);
    }
  }
})();
