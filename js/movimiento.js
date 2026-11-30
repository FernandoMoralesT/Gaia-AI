/* Movimiento de la página. Sin librerías.
   Todo es una mejora: sin JavaScript la página se ve completa. */
(function () {
  /* Encabezado: el nombre "Gaia-AI" aparece junto a la malla cuando el título
     de la portada sale de la pantalla. Con movimiento reducido aparece sin fundido (ver CSS). */
  var encabezado = document.querySelector('.encabezado');
  var titulo = document.getElementById('titulo-portada');
  if (encabezado && titulo) {
    if (!('IntersectionObserver' in window)) {
      encabezado.classList.add('encabezado--nombre');
    } else {
      new IntersectionObserver(function (entradas) {
        encabezado.classList.toggle('encabezado--nombre', !entradas[0].isIntersecting);
      }, { rootMargin: '-56px 0px 0px 0px' }).observe(titulo);
    }
  }
})();
