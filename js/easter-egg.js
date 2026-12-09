/* js/easter-egg.js — Huevo de pascua: "The King is back"
   Si escribo K-I-N-G en cualquier página (fuera de un campo de texto), sale
   a pantalla completa la frase de McGregor con los colores de Irlanda y
   suena su audio. Se cierra solo al acabar el audio, con un clic o con Esc.
   No usa la API: es solo un detalle divertido.
   Hecho con ayuda de una IA (Claude) y revisado por mí. */

"use strict";

const CLAVE_SECRETA = "king";
const AUDIO_KING = "audio/king-is-back.mp3";
const FOTO_KING = "img/gritomcgregor.jpg";
const DURACION_MINIMA = 4000; // ms que se ve la capa si el audio no suena

let teclasPulsadas = "";  // las últimas letras escritas
let capaKing = null;      // la capa que se ve ahora (null si no hay)

// keydown: escucho cada tecla que se pulsa en toda la página
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && capaKing) {
    cerrarKing();
    return;
  }

  // Si se escribe en el buscador u otro campo, no cuenta
  const etiqueta = evento.target.tagName;
  if (etiqueta === "INPUT" || etiqueta === "TEXTAREA" || etiqueta === "SELECT") return;

  // Solo letras sueltas, sin Ctrl, Alt ni Cmd
  if (evento.key.length !== 1 || evento.ctrlKey || evento.altKey || evento.metaKey) return;

  // Guardo solo las 4 últimas letras con slice y las comparo con "king"
  teclasPulsadas = (teclasPulsadas + evento.key.toLowerCase()).slice(-CLAVE_SECRETA.length);
  if (teclasPulsadas === CLAVE_SECRETA) {
    teclasPulsadas = "";
    mostrarKing();
  }
});

/* mostrarKing(): creo la capa con createElement. Cada trozo de la frase es
   un <span> con un color de la bandera y entra uno detrás de otro gracias a
   animationDelay. */
function mostrarKing() {
  if (capaKing) return; // ya se está viendo

  capaKing = document.createElement("div");
  capaKing.className = "capa-king";
  capaKing.setAttribute("role", "alert"); // role="alert": el lector de pantalla lo lee

  // Foto decorativa (alt vacío): lo importante es la frase
  const foto = document.createElement("img");
  foto.className = "king-foto";
  foto.src = FOTO_KING;
  foto.alt = "";
  foto.width = 996;
  foto.height = 747;

  const frase = document.createElement("p");
  frase.className = "frase-king";

  const partes = [
    { texto: "Surprise,", clase: "verde" },
    { texto: "surprise…", clase: "blanco" },
    { texto: "The King", clase: "naranja" },
    { texto: "is back!", clase: "naranja" }
  ];
  partes.forEach((parte, posicion) => {
    const trozo = crearTexto("span", parte.texto, parte.clase);
    trozo.style.animationDelay = posicion * 0.35 + "s";
    frase.append(trozo);
  });

  // La firma, con la bandera de Irlanda hecha con CSS (tres franjas)
  const firma = document.createElement("p");
  firma.className = "firma-king";
  const bandera = document.createElement("span");
  bandera.className = "bandera-irlanda";
  bandera.setAttribute("aria-hidden", "true");
  firma.append(bandera, crearTexto("span", "Conor McGregor", ""));

  capaKing.append(foto, frase, firma, crearTexto("p", "Clic o Esc para cerrar", "pista-king"));
  capaKing.addEventListener("click", cerrarKing);
  document.body.append(capaKing);

  // new Audio reproduce el sonido. play() devuelve una promesa: si el
  // navegador no deja sonar el audio (catch), cierro la capa pasado un rato
  const audio = new Audio(AUDIO_KING);
  capaKing.audio = audio;
  audio.addEventListener("ended", cerrarKing);
  audio.play().catch(() => {
    setTimeout(cerrarKing, DURACION_MINIMA);
  });
}

// cerrarKing(): paro el audio y quito la capa tras su animación de salida
function cerrarKing() {
  if (!capaKing) return;
  const capa = capaKing;
  capaKing = null;

  capa.audio.pause();
  capa.classList.add("saliendo");
  setTimeout(() => capa.remove(), 300);
}

// diseno.html no carga api.js: si crearTexto no existe, la defino aquí
if (typeof crearTexto !== "function") {
  window.crearTexto = function (etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    if (clase) elemento.className = clase;
    return elemento;
  };
}
