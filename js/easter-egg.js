/* js/easter-egg.js — Huevo de pascua: "The King is back"
   ------------------------------------------------------------------
   Si escribes K-I-N-G con el teclado en cualquier página (sin estar dentro
   de un campo de texto), sale a pantalla completa la frase de Conor McGregor
   con los colores de la bandera de Irlanda y suena su audio.

   Cómo funciona:
     1. Escucho "keydown" en todo el documento y guardo las últimas letras
        pulsadas en un texto corto (solo las 4 últimas).
     2. Si ese texto es "king", creo la capa con createElement y reproduzco
        el audio con la API de Audio del navegador.
     3. La capa se cierra sola cuando acaba el audio, o antes con un clic o
        con la tecla Escape.
   No usa la API de MMA: es solo un detalle divertido.
   Código escrito con ayuda de una IA (Claude) y revisado por mí.
   ------------------------------------------------------------------ */

"use strict";

const CLAVE_SECRETA = "king";
const AUDIO_KING = "audio/king-is-back.mp3";
// Foto de McGregor gritando. Si algún día está recortada (PNG sin fondo),
// basta con cambiar esta ruta: el CSS ya funde los bordes en los dos casos
const FOTO_KING = "img/gritomcgregor.jpg";
const DURACION_MINIMA = 4000; // ms: si el audio no suena, la capa se ve al menos esto

let teclasPulsadas = "";
let capaKing = null; // la capa que se está viendo (null si no hay ninguna)

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && capaKing) {
    cerrarKing();
    return;
  }

  // Si se está escribiendo en el buscador u otro campo, no cuenta
  const etiqueta = evento.target.tagName;
  if (etiqueta === "INPUT" || etiqueta === "TEXTAREA" || etiqueta === "SELECT") return;

  // Solo letras sueltas (evento.key de 1 carácter), sin Ctrl/Alt/Cmd
  if (evento.key.length !== 1 || evento.ctrlKey || evento.altKey || evento.metaKey) return;

  teclasPulsadas = (teclasPulsadas + evento.key.toLowerCase()).slice(-CLAVE_SECRETA.length);
  if (teclasPulsadas === CLAVE_SECRETA) {
    teclasPulsadas = "";
    mostrarKing();
  }
});

/* mostrarKing()
   Crea la capa con la foto de McGregor y la frase. Cada parte va en su <span> con su color de la
   bandera de Irlanda (verde, blanco y naranja) y una animación que la hace
   entrar "de golpe", una detrás de otra (animationDelay). */
function mostrarKing() {
  if (capaKing) return; // ya se está viendo

  capaKing = document.createElement("div");
  capaKing.className = "capa-king";
  capaKing.setAttribute("role", "alert"); // el lector de pantalla lo anuncia

  // McGregor gritando: sube desde abajo, detrás de las letras. Es decorativa
  // (alt vacío): lo importante para el lector de pantalla es la frase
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

  // La firma, con la bandera hecha con tres franjas de CSS
  const firma = document.createElement("p");
  firma.className = "firma-king";
  const bandera = document.createElement("span");
  bandera.className = "bandera-irlanda";
  bandera.setAttribute("aria-hidden", "true");
  firma.append(bandera, crearTexto("span", "Conor McGregor", ""));

  capaKing.append(foto, frase, firma, crearTexto("p", "Clic o Esc para cerrar", "pista-king"));
  capaKing.addEventListener("click", cerrarKing);
  document.body.append(capaKing);

  // El audio. play() devuelve una promesa: si el navegador no deja
  // reproducirlo, la capa se cierra sola pasado un rato.
  const audio = new Audio(AUDIO_KING);
  capaKing.audio = audio;
  audio.addEventListener("ended", cerrarKing);
  audio.play().catch(() => {
    setTimeout(cerrarKing, DURACION_MINIMA);
  });
}

/* cerrarKing()
   Para el audio y quita la capa con una pequeña animación de salida. */
function cerrarKing() {
  if (!capaKing) return;
  const capa = capaKing;
  capaKing = null;

  capa.audio.pause();
  capa.classList.add("saliendo");
  setTimeout(() => capa.remove(), 300);
}

/* crearTexto: en index.html y leyendas.html ya existe (js/api.js). En
   diseno.html no se carga api.js, así que si no existe la defino aquí. */
if (typeof crearTexto !== "function") {
  window.crearTexto = function (etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);
    elemento.textContent = texto;
    if (clase) elemento.className = clase;
    return elemento;
  };
}
