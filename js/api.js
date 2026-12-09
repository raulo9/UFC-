/* js/api.js — Lo que comparten todas las páginas: la llamada a la API y
   funciones de ayuda.
   Lo cargo con defer antes que el script de cada página: los scripts con
   defer se ejecutan en orden, así que cuando arranca main.js (o los demás)
   estas funciones ya existen.
   Hecho con ayuda de una IA (Claude) y revisado por mí. */

// Modo estricto: el navegador me avisa de errores que si no pasarían en silencio
"use strict";

const API_URL = "https://v1.mma.api-sports.io/";
// En una web estática la clave se ve en el código. Con el plan gratis lo
// peor que puede pasar es que alguien gaste las 100 peticiones del día.
const API_KEY = "7cfe507525f2707bde7b079e811aa825";

// Silueta gris para luchadores sin foto. La escribo aquí como SVG (data URI)
// para no depender de otra web
const IMAGEN_SIN_FOTO = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">' +
  '<rect width="160" height="120" fill="#e6e6e6"/>' +
  '<circle cx="80" cy="45" r="22" fill="#b5b5b5"/>' +
  '<path d="M40 120 Q40 75 80 75 Q120 75 120 120 Z" fill="#b5b5b5"/>' +
  "</svg>"
);

/* pedirApi(endpoint, parametros): la única función que habla con la API.
   - async/await: espero a que llegue la respuesta sin bloquear la página.
   - new URL + URLSearchParams montan la URL y codifican espacios y
     apóstrofos ("Women's Flyweight").
   - La clave va en la cabecera "x-apisports-key".
   - Compruebo dos fallos: respuesta.ok (códigos 4xx/5xx) y datos.errors,
     porque esta API devuelve algunos errores con código 200 (por ejemplo,
     al gastar el límite diario).
   - Si falla la red, fetch lanza un TypeError que recoge el try/catch de
     quien la llama. */
async function pedirApi(endpoint, parametros = {}) {
  const url = new URL(endpoint, API_URL);
  url.search = new URLSearchParams(parametros);

  const respuesta = await fetch(url, {
    headers: { "x-apisports-key": API_KEY }
  });

  if (!respuesta.ok) {
    throw new Error("La API ha respondido con el código " + respuesta.status + ".");
  }

  // .json() convierte el texto de la respuesta en un objeto de JavaScript
  const datos = await respuesta.json();

  // "errors" llega vacío ([]) si va bien, o como objeto { clave: mensaje } si no
  const errores = Object.values(datos.errors || {});
  if (errores.length > 0) {
    throw new Error("La API ha devuelto un error: " + errores.join(" "));
  }

  // Solo devuelvo "response", que es donde vienen los datos
  return datos.response;
}

/* textoDeError(error): paso el error técnico a un mensaje para el usuario.
   Un TypeError significa que no hubo respuesta (sin internet o bloqueo). */
function textoDeError(error) {
  if (error instanceof TypeError) {
    return "No se pudo conectar con la API. Revisa tu conexión a internet e inténtalo de nuevo.";
  }
  return "No se pudieron cargar los datos. " + error.message;
}

// Creo un elemento con su clase y su texto. Uso textContent y no innerHTML:
// así el texto de la API nunca se interpreta como HTML
function crearTexto(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

/* arreglarTexto(texto): corrijo dos fallos de la API en los nombres.
   1. Códigos HTML en vez del carácter: "O&#x27;Malley" → "O'Malley".
   2. Letras mal codificadas: "BenoÃ®t" → "Benoît". La "î" son dos bytes en
      UTF-8 y la API los guardó como dos letras. Vuelvo a convertir las
      letras en bytes y los leo como UTF-8 con TextDecoder. Si no sale bien,
      dejo el texto como estaba. */
function arreglarTexto(texto) {
  if (!texto) return texto;

  // replace con una expresión regular busca cada código y lo cambio por su
  // carácter con String.fromCodePoint (hexadecimal o decimal)
  texto = texto
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

  // Solo lo intento si aparece "Ã" o "Â", la huella típica del fallo
  if (!/[ÃÂ]/.test(texto)) return texto;
  if ([...texto].some(letra => letra.charCodeAt(0) > 255)) return texto;
  try {
    const bytes = Uint8Array.from(texto, letra => letra.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return texto;
  }
}

/* ---------- Conversiones (buscador y cromos) ---------- */

// La API da la guardia en inglés: la traduzco con este objeto
const GUARDIAS_ES = {
  "Orthodox": "Ortodoxa (diestro)",
  "Southpaw": "Zurda",
  "Switch": "Cambiante"
};

// Altura en pies y pulgadas: "6' 4'" → 193 cm. match saca los dos números
function convertirAltura(texto) {
  const partes = texto && texto.match(/(\d+)'\s*(\d+)/);
  if (!partes) return null;
  return Math.round(partes[1] * 30.48 + partes[2] * 2.54) + " cm";
}

// Peso en libras: "238 lbs" → 108 kg. parseFloat lee el número del principio
function convertirPeso(texto) {
  const libras = parseFloat(texto);
  return isNaN(libras) ? null : Math.round(libras * 0.4536) + " kg";
}

// Alcance (envergadura) en pulgadas: "84.5'" → 215 cm
function convertirAlcance(texto) {
  const pulgadas = parseFloat(texto);
  return isNaN(pulgadas) ? null : Math.round(pulgadas * 2.54) + " cm";
}

/* columnasPara(cantidad): cuántas columnas pongo en las rejillas de arenas
   y peleas para que no quede ninguna tarjeta suelta. El CSS lo lee del
   atributo data-columnas. Con 8 → 4, con 6 → 3, con menos de 4 → tantas
   como tarjetas, y si no cuadra → 4. */
function columnasPara(cantidad) {
  if (cantidad < 4) return cantidad;
  if (cantidad % 4 === 0) return 4;
  if (cantidad % 3 === 0) return 3;
  return 4;
}
