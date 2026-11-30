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
        portada.classList.toggle('portada--fuera', !entradas[0].isIntersecting);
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

  /* Aparición al hacer scroll: galería, cráteres, capturas, cifras y la curva bajo cada título.
     Los que entran juntos se escalonan con pasos que se acortan (no uniformes). */
  var pendientes = document.querySelectorAll('.revelar, .titulo');
  if (pendientes.length) {
    if (!('IntersectionObserver' in window)) {
      pendientes.forEach(function (el) { el.classList.add('visible'); });
    } else {
      var retardos = [0, 60, 110, 150, 180, 200];
      var observador = new IntersectionObserver(function (entradas) {
        entradas
          .filter(function (e) { return e.isIntersecting; })
          .sort(function (a, b) { return a.target.compareDocumentPosition(b.target) & 4 ? -1 : 1; })
          .forEach(function (e, i) {
            e.target.style.setProperty('--retardo', retardos[Math.min(i, retardos.length - 1)] + 'ms');
            e.target.classList.add('visible');
            observador.unobserve(e.target);
          });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
      pendientes.forEach(function (el) { observador.observe(el); });
    }
  }
})();
