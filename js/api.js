/* js/api.js — Código compartido (index.html, leyendas.html, arenas.html y peleas.html)
   ------------------------------------------------------------------
   Se carga con defer ANTES de main.js, leyendas.js, arenas.js o peleas.js. Los scripts con defer se
   ejecutan en el orden en que aparecen en el HTML, así que cuando arranca el
   script de cada página, pedirApi() y las demás funciones ya existen.

   Cómo funciona la comunicación con la API de API-Sports:
     1. El navegador hace una petición GET con fetch a una URL del tipo
        /fighters?search=jones. Los filtros van como parámetros en la URL.
     2. La clave va en la cabecera "x-apisports-key" y no en la URL. Sin ella
        la API responde 403, y como esa respuesta no trae cabecera CORS el
        navegador la bloquea: fetch falla y lo recogemos en el catch.
     3. La API siempre contesta con el mismo "sobre" JSON:
          { get, parameters, errors, results, response }
        "response" trae los datos y "errors" los problemas (límite diario,
        más de 10 peticiones por minuto, restricciones del plan...). Ojo: esos
        errores llegan con código 200, así que comprobar respuesta.ok no basta
        y también miro "errors".
   Código escrito con ayuda de una IA (Claude) y revisado por mí. Cada función
   explica qué hace y por qué.
   ------------------------------------------------------------------ */

"use strict";

const API_URL = "https://v1.mma.api-sports.io/";
// La clave es pública en una web estática: cualquiera puede verla en el código.
// Con el plan gratuito el riesgo es solo que gasten las 100 peticiones diarias.
const API_KEY = "7cfe507525f2707bde7b079e811aa825";

// Silueta gris en SVG para los luchadores sin foto. Va escrita aquí (data URI)
// para no depender de otra web: si esta imagen fallara, no habría reserva.
const IMAGEN_SIN_FOTO = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120">' +
  '<rect width="160" height="120" fill="#e6e6e6"/>' +
  '<circle cx="80" cy="45" r="22" fill="#b5b5b5"/>' +
  '<path d="M40 120 Q40 75 80 75 Q120 75 120 120 Z" fill="#b5b5b5"/>' +
  "</svg>"
);

/* pedirApi(endpoint, parametros)
   Es la única función que habla con la API; todas las demás la usan.
   - Monta la URL con URL y URLSearchParams, que codifican los caracteres
     especiales (espacios, apóstrofos como en "Women's Flyweight"...).
   - Comprueba dos tipos de fallo distintos:
       · respuesta.ok es false si el servidor devuelve 4xx/5xx.
       · datos.errors trae texto si la API rechaza la petición aunque
         responda 200 (por ejemplo, cuando se acaba el límite diario).
   - Devuelve solo datos.response, que es lo único que usa el resto del código.
   Si falla la red o CORS, fetch lanza un TypeError que no capturo aquí:
   lo recoge el try/catch de la función que la llamó. */
async function pedirApi(endpoint, parametros = {}) {
  const url = new URL(endpoint, API_URL);
  url.search = new URLSearchParams(parametros);

  const respuesta = await fetch(url, {
    headers: { "x-apisports-key": API_KEY }
  });

  if (!respuesta.ok) {
    throw new Error("La API ha respondido con el código " + respuesta.status + ".");
  }

  const datos = await respuesta.json();

  // "errors" llega como [] si todo va bien o como objeto { clave: mensaje } si no
  const errores = Object.values(datos.errors || {});
  if (errores.length > 0) {
    throw new Error("La API ha devuelto un error: " + errores.join(" "));
  }

  return datos.response;
}

/* textoDeError(error)
   Traduce el error técnico a un mensaje que entienda cualquiera. Un TypeError
   de fetch significa que la respuesta no llegó a leerse (sin internet,
   bloqueo CORS o clave rechazada). Los demás errores ya traen el mensaje que
   escribí en pedirApi. */
function textoDeError(error) {
  if (error instanceof TypeError) {
    return "No se pudo conectar con la API. Revisa tu conexión a internet e inténtalo de nuevo.";
  }
  return "No se pudieron cargar los datos. " + error.message;
}

// Crea un elemento con su clase y su texto (siempre con textContent, nunca innerHTML)
function crearTexto(etiqueta, texto, clase) {
  const elemento = document.createElement(etiqueta);
  elemento.className = clase;
  elemento.textContent = texto;
  return elemento;
}

/* arreglarTexto(texto)
   Algunos nombres llegan de la API "doblemente codificados": "Benoît" llega
   como "BenoÃ®t". La "î" en UTF-8 son dos bytes, y la API los ha guardado como
   si fueran dos letras sueltas ("Ã" y "®"). Para deshacerlo, convierto cada
   letra otra vez en su byte y vuelvo a leer esos bytes como UTF-8. Solo lo
   intento si veo "Ã" o "Â" (la huella típica de este fallo) y, si no sale
   UTF-8 válido, dejo el texto como estaba. */
function arreglarTexto(texto) {
  if (!texto) return texto;

  // Otro fallo de la API: algunos textos traen códigos HTML en vez del carácter,
  // p. ej. "Sean O&#x27;Malley". &#x27; es el código del apóstrofo en hexadecimal
  // (&#39; en decimal). Lo cambio por el carácter con String.fromCodePoint.
  texto = texto
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

  if (!/[ÃÂ]/.test(texto)) return texto;
  if ([...texto].some(letra => letra.charCodeAt(0) > 255)) return texto;
  try {
    const bytes = Uint8Array.from(texto, letra => letra.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return texto;
  }
}

/* ---------- Conversiones (las usan el buscador y los cromos) ---------- */

// La API da la guardia en inglés
const GUARDIAS_ES = {
  "Orthodox": "Ortodoxa (diestro)",
  "Southpaw": "Zurda",
  "Switch": "Cambiante"
};

// La altura llega en pies y pulgadas como texto: "6' 4'" → 193 cm
function convertirAltura(texto) {
  const partes = texto && texto.match(/(\d+)'\s*(\d+)/);
  if (!partes) return null;
  return Math.round(partes[1] * 30.48 + partes[2] * 2.54) + " cm";
}

// El peso llega en libras: "238 lbs" → 108 kg
function convertirPeso(texto) {
  const libras = parseFloat(texto);
  return isNaN(libras) ? null : Math.round(libras * 0.4536) + " kg";
}

// El alcance (envergadura) llega en pulgadas: "84.5'" → 215 cm
function convertirAlcance(texto) {
  const pulgadas = parseFloat(texto);
  return isNaN(pulgadas) ? null : Math.round(pulgadas * 2.54) + " cm";
}

/* columnasPara(cantidad)
   La usan arenas.js y peleas.js para sus rejillas de tarjetas. Devuelve las
   columnas que debe tener la rejilla en pantalla grande (atributo
   data-columnas, que lee el CSS) para que las filas queden completas:
   4 si es múltiplo de 4, si no 3 si es múltiplo de 3, y con menos de 4
   tarjetas, tantas columnas como tarjetas. Si no hay reparto perfecto,
   4 (con 7 tarjetas: una fila de 4 y otra de 3, sin tarjetas sueltas). */
function columnasPara(cantidad) {
  if (cantidad < 4) return cantidad;
  if (cantidad % 4 === 0) return 4;
  if (cantidad % 3 === 0) return 3;
  return 4;
}
