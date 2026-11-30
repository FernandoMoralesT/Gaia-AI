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
      /* La altura del encabezado se lee del elemento (no se repite el 52 px del CSS) y se usa la
         última entrada del observador, que es la más reciente si llegan varias juntas. */
      new IntersectionObserver(function (entradas) {
        var visible = entradas[entradas.length - 1].isIntersecting;
        encabezado.classList.toggle('encabezado--marca', !visible);
        portada.classList.toggle('portada--fuera', !visible);
      }, { rootMargin: '-' + encabezado.offsetHeight + 'px 0px 0px 0px' }).observe(portada);
    }
  }

  /* Video de la portada. Solo se activa si el elemento lleva data-video="activo" (así no hay
     peticiones 404 mientras no exista el clip). No se carga con movimiento reducido ni con ahorro
     de datos: en esos casos queda la imagen y no aparece el botón de pausa. */
  var video = document.querySelector('.portada__video');
  var marco = document.getElementById('marco-portada');
  var pausa = document.querySelector('.portada__pausa');
  var consultaReducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reducido = consultaReducido.matches;
  var ahorro = navigator.connection && navigator.connection.saveData;
  var activo = video && video.getAttribute('data-video') === 'activo';
  if (activo && marco && !reducido && !ahorro) {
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
        if (entradas[entradas.length - 1].isIntersecting) { reproducir(); } else { video.pause(); }
      }, { threshold: 0.1 }).observe(marco);
    }

    /* Si la persona activa "reducir movimiento" con la página abierta, el video se detiene,
       el botón de pausa se oculta y vuelve a verse la imagen. */
    var alCambiarPreferencia = function () {
      if (!consultaReducido.matches) return;
      pausadoPorPersona = true;
      video.pause();
      marco.classList.remove('con-video');
      if (pausa) pausa.hidden = true;
    };
    if (consultaReducido.addEventListener) {
      consultaReducido.addEventListener('change', alCambiarPreferencia);
    } else if (consultaReducido.addListener) {
      consultaReducido.addListener(alCambiarPreferencia);   /* Safari antiguo */
    }
  }

  /* Aparición al hacer scroll: galería, cráteres, capturas, cifras y la curva bajo cada título.
     Los que entran juntos se escalonan con pasos que se acortan (no uniformes). */
  var pendientes = document.querySelectorAll('.revelar, .titulo');
  if (pendientes.length) {
    if (!('IntersectionObserver' in window)) {
      pendientes.forEach(function (el) { el.classList.add('visible'); });
    } else {
      var retardos = [0, 40, 70, 95, 115];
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
