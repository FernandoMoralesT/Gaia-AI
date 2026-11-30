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

  /* Video de la portada. No se carga con movimiento reducido ni con ahorro de datos
     (en esos casos queda la imagen y no aparece el botón de pausa). */
  var video = document.querySelector('.portada__video');
  var marco = document.getElementById('marco-portada');
  var pausa = document.querySelector('.portada__pausa');
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ahorro = navigator.connection && navigator.connection.saveData;
  if (video && marco && !reducido && !ahorro) {
    var pausadoPorPersona = false;
    var fuentes = video.querySelectorAll('source[data-src]');
    fuentes.forEach(function (f) { f.src = f.getAttribute('data-src'); });
    video.muted = true;
    video.load();

    video.addEventListener('playing', function () {
      marco.classList.add('con-video');
      if (pausa) pausa.hidden = false;
    });

    function reproducir() {
      var promesa = video.play();
      if (promesa && promesa.catch) promesa.catch(function () { /* autoplay bloqueado: queda la imagen */ });
    }
    reproducir();

    if (pausa) {
      pausa.addEventListener('click', function () {
        pausadoPorPersona = !video.paused;
        if (video.paused) { reproducir(); } else { video.pause(); }
        pausa.classList.toggle('en-pausa', pausadoPorPersona);
        pausa.setAttribute('aria-label', pausadoPorPersona ? 'Reproducir el video del visor' : 'Pausar el video del visor');
      });
    }

    /* Ahorra batería: se pausa cuando la portada sale de la pantalla */
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entradas) {
        if (pausadoPorPersona) return;
        if (entradas[0].isIntersecting) { reproducir(); } else { video.pause(); }
      }, { threshold: 0.1 }).observe(marco);
    }
  }
})();
