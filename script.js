"use strict";

const evento = {
  nombre: "Emilia Sofía",
  padres: "Elena y Martín",
  fechaRecepcion: "2027-05-22T13:30:00-06:00"
};

const porId = id => document.getElementById(id);
const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

function prepararPetalos() {
  const fragmento = document.createDocumentFragment();

  for (let i = 0; i < 19; i++) {
    const petalo = document.createElement("span");
    const direccion = i % 2 === 0 ? -1 : 1;

    petalo.className = "petalo";
    petalo.style.setProperty("--x", `${(i * 37 + 3) % 100}%`);
    petalo.style.setProperty("--tiempo", `${12 + i % 8}s`);
    petalo.style.setProperty("--inicio", `${-i * 2.73}s`);
    petalo.style.setProperty("--ancho", `${5 + i % 6}px`);
    petalo.style.setProperty("--opacidad", String(0.36 + (i % 4) * 0.09));
    petalo.style.setProperty("--deriva", `${direccion * (15 + i)}px`);

    fragmento.append(petalo);
  }

  porId("petalos").append(fragmento);
}

function prepararCuentaRegresiva() {
  const objetivo = Date.parse(evento.fechaRecepcion);
  const cifras = porId("contador").querySelectorAll("b");
  const llegada = porId("llegada");

  function actualizar() {
    const restante = Math.max(0, Math.ceil((objetivo - Date.now()) / 1000));

    const valores = [
      Math.floor(restante / 86400),
      Math.floor(restante / 3600) % 24,
      Math.floor(restante / 60) % 60,
      restante % 60
    ];

    cifras.forEach((cifra, indice) => {
      cifra.textContent = String(valores[indice]).padStart(2, "0");
    });

    llegada.hidden = restante > 0;
  }

  actualizar();
  window.setInterval(actualizar, 1000);
}

function activarApariciones() {
  if (movimientoReducido.matches || !("IntersectionObserver" in window)) return;

  const observador = new IntersectionObserver(entradas => {
    entradas.forEach(entrada => {
      if (entrada.isIntersecting) {
        entrada.target.classList.remove("pendiente");
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.05 });

  document.querySelectorAll(".revelar").forEach(seccion => {
    seccion.classList.add("pendiente");
    observador.observe(seccion);
  });
}

function prepararSobreYMusica() {
  const sobre = porId("bienvenida");
  const abrir = porId("abrir");
  const invitacion = porId("invitacion");
  const audio = porId("audio");
  const botonMusica = porId("musica");
  const aviso = porId("aviso-musica");

  async function reproducir(mostrarAviso) {
    try {
      await audio.play();
      aviso.textContent = "";
    } catch {
      if (mostrarAviso) {
        aviso.textContent = "No se pudo reproducir la canción.";
      }
    }
  }

  function actualizarBotonMusica() {
    const sonando = !audio.paused && !audio.error;

    botonMusica.textContent = sonando ? "Ⅱ" : "♫";
    botonMusica.setAttribute("aria-pressed", String(sonando));
    botonMusica.setAttribute(
      "aria-label",
      sonando ? "Pausar música" : "Reproducir música"
    );

    if (sonando) aviso.textContent = "";
  }

  ["play", "pause", "ended", "error"].forEach(tipo => {
    audio.addEventListener(tipo, actualizarBotonMusica);
  });

  botonMusica.addEventListener("click", () => {
    if (audio.paused || audio.ended) {
      reproducir(true);
    } else {
      audio.pause();
    }
  });

  document.body.classList.add("cerrado");

  abrir.addEventListener("click", () => {
    abrir.disabled = true;
    reproducir(false);

    invitacion.hidden = false;
    sobre.classList.add("abierta");

    window.setTimeout(() => {
      sobre.hidden = true;
      document.body.classList.remove("cerrado");
      botonMusica.hidden = false;
      porId("titulo").focus({ preventScroll: true });
      activarApariciones();
    }, movimientoReducido.matches ? 0 : 1400);
  }, { once: true });
}

function prepararCarrusel() {
  const pista = porId("pista");
  const fotos = [...pista.querySelectorAll("figure")];
  const indicadores = porId("indicadores");
  const puntos = [];
  let actual = 0;

  if (!fotos.length) return;

  function marcar(indice) {
    actual = indice;

    puntos.forEach((punto, posicion) => {
      punto.setAttribute("aria-current", String(posicion === actual));
    });
  }

  function ir(indice) {
    const destino = (indice + fotos.length) % fotos.length;

    pista.scrollTo({
      left: destino * pista.clientWidth,
      behavior: movimientoReducido.matches ? "auto" : "smooth"
    });
  }

  fotos.forEach((foto, indice) => {
    const punto = document.createElement("button");

    punto.type = "button";
    punto.className = "punto";
    punto.setAttribute("aria-label", `Ver fotografía ${indice + 1}`);
    punto.addEventListener("click", () => ir(indice));

    indicadores.append(punto);
    puntos.push(punto);
  });

  pista.addEventListener("scroll", () => {
    if (!pista.clientWidth) return;

    const indice = Math.round(pista.scrollLeft / pista.clientWidth);
    marcar(Math.max(0, Math.min(indice, fotos.length - 1)));
  }, { passive: true });

  porId("anterior").addEventListener("click", () => ir(actual - 1));
  porId("siguiente").addEventListener("click", () => ir(actual + 1));

  pista.addEventListener("keydown", tecla => {
    if (tecla.key !== "ArrowLeft" && tecla.key !== "ArrowRight") return;

    tecla.preventDefault();
    ir(actual + (tecla.key === "ArrowRight" ? 1 : -1));
  });

  marcar(0);
}

function crearMensajeWhatsApp({ nombre, asiste, cantidad, buenosDeseos }) {
  const parrafos = [`¡Hola, ${evento.padres}! 🤍`];

  if (!asiste) {
    parrafos.push(
      `Muchas gracias por la invitación a la Primera Comunión de ${evento.nombre}. Esta vez no podré acompañarlos. ¿Le dan un abrazo a Emilia de mi parte? Que disfrute mucho su día y que Dios la acompañe siempre. 🕊️`
    );
  } else if (cantidad === 1) {
    parrafos.push(
      `¡Cuenten conmigo el 22 de mayo! Gracias por invitarme a la Primera Comunión de ${evento.nombre}. Me dará mucho gusto verla con su vestido, darle un abrazo y celebrar con ustedes en Jardín Violeta. 🕊️`
    );
  } else {
    parrafos.push(
      `¡Qué gusto nos dio recibir la invitación a la Primera Comunión de ${evento.nombre}! Gracias por hacernos parte de un recuerdo tan bonito para su familia. 🤍`,
      `El 22 de mayo seremos *${cantidad} personas* en Jardín Violeta. ¡Ya queremos darle un abrazo a Emilia y estrenar la pista con nuestras botas!`
    );
  }

  if (buenosDeseos) {
    parrafos.push(`*Para ti, Emilia* 💜\n${buenosDeseos}`);
  }

  parrafos.push(`Con cariño,\n${nombre}`);

  return parrafos.join("\n\n");
}

function prepararConfirmacion() {
  const formulario = porId("rsvp");
  const abrirFormulario = porId("abrir-rsvp");
  const nombre = porId("invitado");
  const asistencia = porId("asistencia");
  const personas = porId("personas");
  const campoPersonas = porId("campo-personas");
  const deseos = porId("deseos");

  function actualizarAsistencia() {
    const ausente = asistencia.value === "no";

    campoPersonas.hidden = ausente;
    personas.disabled = ausente;
  }

  abrirFormulario.addEventListener("click", () => {
    const abrir = formulario.hidden;

    formulario.hidden = !abrir;
    abrirFormulario.setAttribute("aria-expanded", String(abrir));
    abrirFormulario.textContent = abrir ? "Cerrar formulario" : "Confirmar asistencia";

    if (abrir) nombre.focus();
  });

  nombre.addEventListener("input", () => nombre.setCustomValidity(""));
  asistencia.addEventListener("change", actualizarAsistencia);
  actualizarAsistencia();

  formulario.addEventListener("submit", envio => {
    envio.preventDefault();

    const firma = nombre.value.trim();

    if (!firma) {
      nombre.setCustomValidity("Escribe tu nombre o el de tu familia.");
      nombre.reportValidity();
      return;
    }

    if (!formulario.reportValidity()) return;

    const asiste = asistencia.value === "si";

    const mensaje = crearMensajeWhatsApp({
      nombre: firma,
      asiste,
      cantidad: asiste ? personas.valueAsNumber : 0,
      buenosDeseos: deseos.value.trim()
    });

    window.mostrarMensajeDemo(mensaje);
  });
}

function iniciarInvitacion() {
  prepararPetalos();
  prepararCuentaRegresiva();
  prepararSobreYMusica();
  prepararCarrusel();
  prepararConfirmacion();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciarInvitacion, { once: true });
} else {
  iniciarInvitacion();
}
