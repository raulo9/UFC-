/* js/main.js — Buscador de luchadores de MMA (index.html)
   ------------------------------------------------------------------
   Usa las funciones de js/api.js (pedirApi, textoDeError, crearTexto,
   arreglarTexto), que se carga antes. Allí está explicado cómo se pide a la
   API y cómo se comprueban los errores.
   Código escrito con ayuda de una IA (Claude) y revisado por mí. Cada función
   explica qué hace y por qué.
   ------------------------------------------------------------------ */

"use strict";

// ---------- Configuración ----------

const POR_PAGINA = 12;                     // tarjetas por página (listas largas)
const CATEGORIA_INICIAL = "Heavyweight";   // lo que se ve al entrar la primera vez
const CLAVE_STORAGE = "mma-ultima-busqueda";
const CLAVE_RECIENTES = "mma-busquedas-recientes"; // últimas búsquedas por nombre
const CLAVE_NOMBRES = "mma-nombres-vistos";        // nombres para las sugerencias
const MAX_RECIENTES = 5;
const MAX_NOMBRES = 2000;
const CLAVE_CAMPEONES = "mma-campeones-buscados"; // campeones que tuve que buscar aparte

// La API devuelve las categorías y la guardia en inglés: las traduzco al mostrarlas,
// pero a la API siempre le envío el nombre original (si no, no encuentra nada).
// Aquí están también las categorías "raras" (peso pactado, libre...) porque
// algún luchador de una búsqueda puede traerlas, aunque no salgan como botón.
const CATEGORIAS_ES = {
  "Bantamweight": "Peso gallo",
  "Catch Weight": "Peso pactado",
  "Catchweight": "Peso pactado",
  "Featherweight": "Peso pluma",
  "Flyweight": "Peso mosca",
  "Heavyweight": "Peso pesado",
  "Light Heavyweight": "Peso semipesado",
  "Lightweight": "Peso ligero",
  "Middleweight": "Peso medio",
  "Open Weight": "Peso libre",
  "Super Heavyweight": "Peso superpesado",
  "Welterweight": "Peso wélter",
  "Strawweight": "Peso paja"
};

/* Ranking oficial de la UFC (ufc.com/rankings, actualizado en noviembre de 2026).
   La API de API-Sports no trae ningún ranking, así que lo copio aquí para poder
   ordenar los resultados del campeón hacia abajo. Hay que actualizarlo a mano.
   - Las claves son los nombres de categoría tal como los devuelve la API.
   - Posición 0 = campeón, después del #1 al #15.
   - Un "=" delante significa empate con el anterior (mismo número). */
const RANKING_UFC = {
  "Flyweight": ["Joshua Van", "Alexandre Pantoja", "=Manel Kape", "Brandon Royval", "Tatsuro Taira", "Kyoji Horiguchi", "Lone'er Kavanagh", "Asu Almabayev", "Brandon Moreno", "Amir Albazi", "Ramazan Temirov", "Tim Elliott", "Sumudaerji", "=Steve Erceg", "Charles Johnson", "Tagir Ulanbekov"],
  "Bantamweight": ["Petr Yan", "Merab Dvalishvili", "Sean O'Malley", "Song Yadong", "Umar Nurmagomedov", "Mario Bautista", "Cory Sandhagen", "Payton Talbott", "David Martinez", "Aiemann Zahabi", "Raul Rosas Jr.", "Marlon Vera", "Deiveson Figueiredo", "=Marcus McGhee", "Raoni Barcelos", "Bryce Mitchell"],
  "Featherweight": ["Alexander Volkanovski", "Movsar Evloev", "=Diego Lopes", "Lerone Murphy", "Jean Silva", "Kevin Vallejos", "Aljamain Sterling", "Arnold Allen", "Yair Rodriguez", "Youssef Zalal", "Steve Garcia", "Aaron Pico", "Patricio Pitbull", "Pat Sabatini", "David Onama", "Josh Emmett"],
  "Lightweight": ["Justin Gaethje", "Ilia Topuria", "Arman Tsarukyan", "Charles Oliveira", "Max Holloway", "Paddy Pimblett", "Benoît Saint Denis", "Quillan Salkilld", "Mauricio Ruffy", "Salahdine Parnasse", "Mateusz Gamrot", "Rafael Fiziev", "Tom Nolan", "Renato Moicano", "Dan Hooker", "Grant Dawson"],
  "Welterweight": ["Islam Makhachev", "Ian Machado Garry", "Carlos Prates", "Michael Morales", "Jack Della Maddalena", "Gabriel Bonfim", "Sean Brady", "Belal Muhammad", "Leon Edwards", "Mike Malott", "Kamaru Usman", "Uroš Medić", "Yaroslav Amosov", "Joaquin Buckley", "Kevin Holland", "Daniel Rodriguez"],
  "Middleweight": ["Sean Strickland", "Khamzat Chimaev", "Dricus Du Plessis", "Nassourdine Imavov", "Brendan Allen", "Caio Borralho", "Joe Pyfer", "Gregory Rodrigues", "Anthony Hernandez", "Israel Adesanya", "Christian Leroy Duncan", "Ikram Aliskerov", "Abus Magomedov", "Bo Nickal", "Shara Magomedov", "Jared Cannonier"],
  "Light Heavyweight": ["Carlos Ulberg", "Magomed Ankalaev", "Navajo Stirling", "Jiří Procházka", "Alex Pereira", "Khalil Rountree Jr.", "Dominick Reyes", "Paulo Costa", "Bogdan Guskov", "Azamat Murzakanov", "Robert Whittaker", "Jan Błachowicz", "Abdul Rakhman Yakhyaev", "Alonzo Menifield", "Reinier de Ridder", "Nikita Krylov"],
  "Heavyweight": ["Ciryl Gane", "Tom Aspinall", "Alexander Volkov", "Sergei Pavlovich", "Josh Hokit", "Curtis Blaydes", "Johnny Walker", "Rizvan Kuniev", "Waldo Cortes Acosta", "Vitor Petrino", "Serghei Spivac", "Ante Delija", "Valter Walker", "Tyrell Fortune", "Derrick Lewis", "Aleksandar Rakić"],
  "Women's Strawweight": ["Mackenzie Dern", "Zhang Weili", "Tatiana Suarez", "Denise Gomes", "Gillian Robertson", "Fatima Kline", "Yan Xiaonan", "Loopy Godinez", "Alexia Thainara", "Tabatha Ricci", "Amanda Lemos", "Jéssica Andrade", "Amanda Ribas", "Piera Rodriguez", "Angela Hill", "Mizuki"],
  "Women's Flyweight": ["Natalia Silva", "Valentina Shevchenko", "Alexa Grasso", "Manon Fiorot", "Jasmine Jasudavicius", "Erin Blanchfield", "Rose Namajunas", "Maycee Barber", "Wang Cong", "Tracy Cortez", "Miranda Maverick", "Karine Silva", "Casey O'Neill", "Eduarda Moura", "Regina Tarin", "Gabriella Fernandes"],
  "Women's Bantamweight": ["Kayla Harrison", "Amanda Nunes", "Julianna Peña", "=Joselyne Edwards", "Ailin Perez", "Luana Santos", "Yana Santos", "Bia Mesquita", "Raquel Pennington", "Jacqueline Cavalcanti", "Karol Rosa", "Michelle Montague", "Macy Chiasson", "Nora Cornolle", "Alice Pereira", "Chelsea Chandler"]
};

/* Divisiones oficiales de la UFC: las 8 masculinas y las 3 femeninas que
   tienen campeón y ranking. La API devuelve también categorías que no existen
   como división (peso pactado, peso libre, superpesado, pluma femenino...):
   esas no salen como botón. Uso las mismas claves que RANKING_UFC. */
const DIVISIONES_UFC = Object.keys(RANKING_UFC);

// Texto corto de cada botón ("Pesado" en vez de "Peso pesado")
const NOMBRE_CORTO = {
  "Flyweight": "Mosca", "Bantamweight": "Gallo", "Featherweight": "Pluma",
  "Lightweight": "Ligero", "Welterweight": "Wélter", "Middleweight": "Medio",
  "Light Heavyweight": "Semipesado", "Heavyweight": "Pesado", "Strawweight": "Paja"
};

/* normalizarNombre(nombre)
   La API y ufc.com no escriben los nombres igual: tildes ("Jiří Procházka"
   frente a "Jiri Prochazka"), apóstrofos distintos o el orden chino del
   nombre ("Zhang Weili" frente a "Weili Zhang"). Para compararlos quito las
   tildes, paso a minúsculas, me quedo solo con letras y ordeno las palabras.
   Así los dos textos se convierten en la misma clave. */
function normalizarNombre(nombre) {
  return nombre
    .normalize("NFD")                  // separa la letra de su tilde: "í" → "i" + "´"
    .replace(/[̀-ͯ]/g, "")   // borra las tildes sueltas
    .replace(/ł/gi, "l")               // la "ł" polaca no tiene tilde separable
    .toLowerCase()
    .replace(/-/g, " ")                // "Cortes-Acosta" = "Cortes Acosta"
    .replace(/[^a-z\s]/g, "")          // fuera apóstrofos, puntos...
    .split(/\s+/)
    .filter(Boolean)
    .sort()
    .join(" ");
}

/* Convierto RANKING_UFC en un Map: nombre normalizado → { categoria, puesto }.
   Lo hago una vez al cargar para que buscar el puesto de un luchador sea
   inmediato y no recorrer todas las listas cada vez. */
const PUESTOS_UFC = new Map();
Object.entries(RANKING_UFC).forEach(([categoria, nombres]) => {
  let puesto = 0;
  nombres.forEach((nombre, posicion) => {
    const empatado = nombre.startsWith("=");
    if (!empatado) puesto = posicion;  // si empata, se queda con el número del anterior
    PUESTOS_UFC.set(normalizarNombre(nombre.replace("=", "")), { categoria, puesto });
  });
});

// Devuelve { categoria, puesto } si el luchador está en el ranking, o null si no
function buscarPuesto(luchador) {
  return PUESTOS_UFC.get(normalizarNombre(luchador.name)) || null;
}

/* ordenarPorRanking(lista, categoria)
   Orden: primero el campeón, luego del #1 al #15 y, detrás, el resto por
   orden alfabético (la API no da más información para ordenarlos).
   Si estoy viendo una categoría, solo cuento el ranking de ESA categoría:
   un luchador puede estar en la lista de la API como peso pesado pero tener
   su ranking en semipesado, y no debe colarse arriba. */
function ordenarPorRanking(lista, categoria) {
  const puestoPara = luchador => {
    const datos = buscarPuesto(luchador);
    if (!datos || (categoria && datos.categoria !== categoria)) return Infinity;
    return datos.puesto;
  };

  return lista.sort((a, b) =>
    puestoPara(a) - puestoPara(b) || a.name.localeCompare(b.name)
  );
}

// Texto de la insignia: "Campeón" o "#3"
function textoPuesto(datos) {
  return datos.puesto === 0 ? "Campeón" : "#" + datos.puesto;
}

// ---------- Elementos de la página ----------

const formulario = document.getElementById("form-busqueda");
const campoBusqueda = document.getElementById("buscador");
const zonaMasculinas = document.getElementById("divisiones-masculinas");
const zonaFemeninas = document.getElementById("divisiones-femeninas");
const sugerencias = document.getElementById("sugerencias");
const zonaRecientes = document.getElementById("recientes");
const listaRecientes = document.getElementById("lista-recientes");
const estado = document.getElementById("estado");
const resultados = document.getElementById("resultados");
const paginacion = document.getElementById("paginacion");
const botonAnterior = document.getElementById("pagina-anterior");
const botonSiguiente = document.getElementById("pagina-siguiente");
const textoPagina = document.getElementById("texto-pagina");
const botonVerTodos = document.getElementById("ver-todos");
const detalle = document.getElementById("detalle");
const detalleContenido = document.getElementById("detalle-contenido");

// ---------- Estado de la aplicación ----------

let listaCompleta = [];      // todo lo que devolvió la API en la última petición
let luchadores = [];         // lo que se enseña ahora (todo o solo el ranking)
let categoriaActual = null;  // categoría elegida, o null si es una búsqueda por nombre
let descripcionActual = "";  // "en peso pesado", "que coinciden con «jones»"...
let soloRanking = true;      // ¿enseño solo a los clasificados del ranking?
let paginaActual = 1;
let viendoRanking = false;   // ¿se ve solo el ranking? Entonces va entero, sin páginas
let ultimaPeticion = 0;  // contador para descartar respuestas que llegan tarde
let campeonAusente = null;   // nombre del campeón si la API no lo da ni buscándolo

/* ==================================================================
   PETICIONES A LA API
   ================================================================== */

/* cargarCategorias(categoriaElegida)
   Endpoint: GET /categories (sin parámetros).
   JSON usado: "response" es un array de textos, p. ej. ["Bantamweight", ...].
   La API trae más categorías de las que existen de verdad en la UFC, así
   que me quedo solo con las de DIVISIONES_UFC (y en ese orden, de la más
   ligera a la más pesada). Con cada una creo un botón: las masculinas en un
   grupo y las femeninas en otro.
   Si la petición falla, creo los botones igualmente con mi lista: los
   nombres son los mismos que usa la API, así que el filtro sigue funcionando. */
async function cargarCategorias(categoriaElegida) {
  let disponibles = DIVISIONES_UFC;
  try {
    const categorias = await pedirApi("categories");
    const filtradas = DIVISIONES_UFC.filter(division => categorias.includes(division));
    if (filtradas.length > 0) disponibles = filtradas;
  } catch (error) {
    console.warn("No se pudieron cargar las categorías; uso la lista propia:", error);
  }

  zonaMasculinas.replaceChildren();
  zonaFemeninas.replaceChildren();
  disponibles.forEach(division => {
    const femenina = division.startsWith("Women's ");
    (femenina ? zonaFemeninas : zonaMasculinas).append(crearBotonDivision(division));
  });
  marcarDivision(categoriaElegida);
}

/* crearBotonDivision(division)
   Botón con el nombre corto ("Pesado"). El aria-label lleva el nombre
   completo ("Peso pesado") para el lector de pantalla, y data-categoria el
   nombre en inglés que se envía a la API. */
function crearBotonDivision(division) {
  const base = division.replace("Women's ", "");
  const boton = crearTexto("button", NOMBRE_CORTO[base] || base, "boton-filtro boton-division");
  boton.type = "button";
  boton.dataset.categoria = division;
  boton.setAttribute("aria-label", traducirCategoria(division));
  boton.setAttribute("aria-pressed", "false");
  boton.addEventListener("click", () => {
    campoBusqueda.value = "";
    marcarDivision(division);
    cargarLuchadores({ category: division }, "en " + traducirCategoria(division).toLowerCase());
  });
  return boton;
}

/* marcarDivision(categoria)
   Resalta el botón de la división elegida (aria-pressed lo anuncia el
   lector de pantalla). Con null no queda ninguno marcado (búsqueda por nombre). */
function marcarDivision(categoria) {
  document.querySelectorAll(".boton-division").forEach(boton => {
    const activo = boton.dataset.categoria === categoria;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

/* completarCampeon(lista, categoria)
   Problema real de la API: algunos campeones no salen en la lista de su
   división. Por ejemplo, /fighters?category=Middleweight devuelve 310
   luchadores pero no a Sean Strickland, el campeón, porque la API le tiene
   puesto "category": null. Sin esto, el peso medio empezaría por el #2.
   Qué hace:
     - Mira si el campeón de RANKING_UFC está en la lista. Si está, no pide nada.
     - Si falta, primero lo busca en localStorage (ya lo encontré otro día).
     - Si no, hace UNA petición a /fighters?search=Nombre y se queda solo con
       el que tenga exactamente ese nombre (normalizarNombre). Lo guardo en
       localStorage para no volver a gastar esa petición de las 100 diarias.
     - Si la API tampoco lo encuentra o falla, devuelve su nombre para avisar
       en el mensaje de estado; la división se pinta igual con el resto.
   Endpoint: GET /fighters con { search: "Sean Strickland" }.
   Devuelve null si el campeón ya está (o lo he añadido) y el nombre si no. */
async function completarCampeon(lista, categoria) {
  const campeon = RANKING_UFC[categoria] && RANKING_UFC[categoria][0];
  if (!campeon) return null;

  const clave = normalizarNombre(campeon);
  const esElCampeon = luchador => normalizarNombre(arreglarTexto(luchador.name)) === clave;
  if (lista.some(esElCampeon)) return null;

  let guardados = {};
  try {
    guardados = JSON.parse(localStorage.getItem(CLAVE_CAMPEONES)) || {};
  } catch {
    guardados = {}; // si el dato guardado está roto, empiezo de cero
  }

  let encontrado = guardados[clave];
  if (!encontrado) {
    try {
      encontrado = (await pedirApi("fighters", { search: campeon })).find(esElCampeon);
    } catch (error) {
      console.warn("No se pudo buscar al campeón " + campeon + ":", error);
    }
    if (!encontrado) return campeon;
    guardados[clave] = encontrado;
    localStorage.setItem(CLAVE_CAMPEONES, JSON.stringify(guardados));
  }

  // La API le tiene sin categoría: le pongo la de la división que estoy viendo
  // para que la cabecera de la tarjeta no diga "Sin categoría".
  lista.push({ ...encontrado, category: encontrado.category || categoria });
  return null;
}

/* cargarLuchadores(parametros, descripcion)
   Endpoint: GET /fighters con { search: "texto" } (buscador) o
   { category: "Heavyweight" } (filtro). La API pide al menos uno de los dos.
   JSON usado: "response" es un array de luchadores. Cada luchador trae id,
   name, nickname, photo, birth_date, height, weight, reach, stance, category
   y team.name.
   Qué hace:
     - Muestra "Cargando…" antes de pedir y un mensaje claro si falla, para
       que la página nunca se quede en blanco.
     - Ordena por el ranking de la UFC (campeón primero) y pinta la primera página.
     - Guarda la búsqueda en localStorage para repetirla al volver a entrar.
     - Si el usuario lanza otra búsqueda antes de que llegue la anterior,
       descarta la respuesta vieja: así no se pintan resultados que ya no
       corresponden. */
async function cargarLuchadores(parametros, descripcion) {
  const numeroPeticion = ++ultimaPeticion;

  luchadores = [];
  resultados.replaceChildren();
  paginacion.hidden = true;
  botonVerTodos.hidden = true;
  mostrarEstado("Cargando luchadores " + descripcion + "…");
  resultados.setAttribute("aria-busy", "true");

  try {
    const lista = await pedirApi("fighters", parametros);
    if (numeroPeticion !== ultimaPeticion) return; // llegó tarde: la ignoro

    // Si es una división y la API no trae a su campeón, lo busco aparte
    campeonAusente = null;
    if (parametros.category && lista.length > 0) {
      campeonAusente = await completarCampeon(lista, parametros.category);
      if (numeroPeticion !== ultimaPeticion) return;
    }

    // Corrijo los textos mal codificados antes de usarlos (ver arreglarTexto)
    lista.forEach(luchador => {
      luchador.name = arreglarTexto(luchador.name);
      luchador.nickname = arreglarTexto(luchador.nickname);
      if (luchador.team) luchador.team.name = arreglarTexto(luchador.team.name);
    });

    localStorage.setItem(CLAVE_STORAGE, JSON.stringify(parametros));
    guardarNombres(lista);

    if (lista.length === 0) {
      mostrarEstado("No se ha encontrado ningún luchador " + descripcion + ". Prueba con otro nombre.");
      return;
    }

    if (parametros.search) guardarReciente(parametros.search);

    listaCompleta = ordenarPorRanking(lista, parametros.category);
    categoriaActual = parametros.category || null;
    descripcionActual = descripcion;
    soloRanking = true; // cada categoría nueva empieza mostrando solo el ranking
    aplicarVista();
  } catch (error) {
    if (numeroPeticion !== ultimaPeticion) return;
    console.warn("Error al cargar luchadores:", error);
    mostrarEstado(textoDeError(error), true);
  } finally {
    if (numeroPeticion === ultimaPeticion) resultados.removeAttribute("aria-busy");
  }
}

/* aplicarVista()
   No hace ninguna petición. La API devuelve TODOS los luchadores de la
   categoría (238 en peso pesado), pero al elegir una categoría enseño solo
   al campeón y a los clasificados del ranking UFC, que es lo interesante.
   El botón "Ver todos" cambia soloRanking y vuelve a llamar a esta función
   con la misma lista, sin volver a pedirla.
   En las búsquedas por nombre se ve siempre todo: suelen ser pocos y la
   persona busca a alguien concreto, esté clasificado o no. */
function aplicarVista() {
  const clasificados = categoriaActual
    ? listaCompleta.filter(luchador => {
        const datos = buscarPuesto(luchador);
        return datos && datos.categoria === categoriaActual;
      })
    : [];

  // Si no hay ningún clasificado en la lista (búsqueda por nombre), enseño todos
  const filtrar = soloRanking && clasificados.length > 0;
  luchadores = filtrar ? clasificados : listaCompleta;
  viendoRanking = filtrar;

  if (filtrar) {
    // Si no pude conseguir al campeón, lo digo en vez de contarlo como si estuviera
    const total = " (de " + listaCompleta.length + " luchadores).";
    mostrarEstado(campeonAusente
      ? "Ranking UFC " + descripcionActual + ": " + clasificados.length + " clasificados que tiene la API" +
        total + " El campeón es " + campeonAusente + ", pero la API no lo incluye en esta división."
      : "Ranking UFC " + descripcionActual + ": campeón y " + (clasificados.length - 1) +
        " clasificados que tiene la API" + total);
    botonVerTodos.textContent = "Ver los " + listaCompleta.length + " luchadores";
  } else {
    mostrarEstado(luchadores.length + (luchadores.length === 1 ? " luchador " : " luchadores ") + descripcionActual + ".");
    botonVerTodos.textContent = "Ver solo el ranking";
  }
  // El botón solo tiene sentido si hay ranking y además más luchadores fuera de él
  botonVerTodos.hidden = clasificados.length === 0 || clasificados.length === listaCompleta.length;

  paginaActual = 1;
  pintarPagina();
}

/* cargarRecord(idLuchador, contenedor)
   Endpoint: GET /fighters/records con { id: 214 }.
   JSON usado: response[0] con total.win / total.loss / total.draw y
   ko.win / sub.win (victorias por KO y por sumisión).
   Se pide solo al abrir la ficha de un luchador: el listado no lo necesita y
   pedirlo para las 12 tarjetas gastaría 12 peticiones de las 100 diarias. */
async function cargarRecord(idLuchador, contenedor) {
  contenedor.replaceChildren(crearTexto("p", "Cargando récord…", "detalle-mensaje"));

  try {
    const [record] = await pedirApi("fighters/records", { id: idLuchador });

    if (!record) {
      contenedor.replaceChildren(crearTexto("p", "La API no tiene el récord de este luchador.", "detalle-mensaje"));
      return;
    }

    const lista = document.createElement("dl");
    lista.className = "record";
    añadirDato(lista, "Victorias", record.total.win);
    añadirDato(lista, "Derrotas", record.total.loss);
    añadirDato(lista, "Empates", record.total.draw);
    añadirDato(lista, "Por KO", record.ko.win);
    añadirDato(lista, "Por sumisión", record.sub.win);
    contenedor.replaceChildren(lista);
  } catch (error) {
    console.warn("Error al cargar el récord:", error);
    contenedor.replaceChildren(crearTexto("p", textoDeError(error), "detalle-mensaje error"));
  }
}

/* ==================================================================
   PINTAR EN LA PÁGINA
   ================================================================== */

/* pintarPagina()
   No hace ninguna petición: la API devuelve todos los luchadores de golpe
   (238 en Peso pesado), así que divido en trozos de 12 el array que ya tengo
   guardado y creo las tarjetas de la página actual.
   El ranking no se divide: son como mucho 16 (campeón + 15) y antes, según
   cuántos tuviera la API, unas divisiones cabían en una página y otras
   dejaban 3 o 4 luchadores en la página 2. */
function pintarPagina() {
  const porPagina = viendoRanking ? Math.max(luchadores.length, 1) : POR_PAGINA;
  const totalPaginas = Math.ceil(luchadores.length / porPagina);
  const inicio = (paginaActual - 1) * porPagina;

  const tarjetas = luchadores
    .slice(inicio, inicio + porPagina)
    .map((luchador, posicion) => crearTarjeta(luchador, posicion));

  resultados.replaceChildren(...tarjetas);

  // En pantalla grande van 3 por fila. Con el ranking completo (16: campeón
  // + 15) quedaban 5 filas y una tarjeta suelta; si el número cuadra mejor
  // con 4 (múltiplo de 4 pero no de 3), uso 4 columnas: 16 → 4 filas de 4
  const cuatro = viendoRanking && tarjetas.length % 4 === 0 && tarjetas.length % 3 !== 0;
  resultados.dataset.columnas = cuatro ? "4" : "3";

  paginacion.hidden = totalPaginas <= 1;
  textoPagina.textContent = "Página " + paginaActual + " de " + totalPaginas;
  botonAnterior.disabled = paginaActual === 1;
  botonSiguiente.disabled = paginaActual === totalPaginas;
}

/* crearTarjeta(luchador, posicion)
   Convierte un objeto de response[] en un <article>. Uso createElement y
   textContent en vez de innerHTML: textContent mete el dato como texto, así
   que si un nombre trajera algo como "<script>" no se ejecutaría.
   Campos usados: category y weight (cabecera), photo (imagen), name,
   nickname, birth_date, height, reach, stance y team.name. */
function crearTarjeta(luchador, posicion) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "cromo";
  // Retraso escalonado para que las tarjetas aparezcan una tras otra (animación en CSS)
  tarjeta.style.animationDelay = posicion * 40 + "ms";

  const cabecera = document.createElement("header");
  cabecera.className = "cromo-cabecera";
  cabecera.append(
    crearTexto("span", traducirCategoria(luchador.category) || "Sin categoría", "cromo-categoria"),
    crearTexto("span", convertirPeso(luchador.weight) || "", "cromo-peso")
  );

  // Si está en el ranking UFC, añado la insignia; el campeón lleva además el marco dorado
  const ranking = buscarPuesto(luchador);
  if (ranking) {
    const insignia = crearTexto("span", textoPuesto(ranking), "cromo-ranking");
    insignia.title = "Ranking UFC en " + traducirCategoria(ranking.categoria).toLowerCase();
    cabecera.prepend(insignia);
    if (ranking.puesto === 0) tarjeta.classList.add("campeon");
  }

  const nombre = crearTexto("h3", luchador.name, "cromo-nombre");

  const datos = document.createElement("div");
  datos.className = "cromo-datos";
  datos.append(nombre);
  if (luchador.nickname) {
    datos.append(crearTexto("p", "«" + luchador.nickname + "»", "cromo-apodo"));
  }

  const ficha = document.createElement("dl");
  ficha.className = "cromo-ficha";
  // Solo aparecen los que la API trae para este luchador (ver añadirDato)
  añadirDato(ficha, "Edad", calcularEdad(luchador.birth_date));
  añadirDato(ficha, "Altura", convertirAltura(luchador.height));
  añadirDato(ficha, "Alcance", convertirAlcance(luchador.reach));
  añadirDato(ficha, "Guardia", GUARDIAS_ES[luchador.stance] || luchador.stance);
  añadirDato(ficha, "Equipo", luchador.team && luchador.team.name);

  // Botón para abrir la ficha completa. aria-label con el nombre para que el
  // lector de pantalla no lea "Ver ficha" doce veces sin saber de quién.
  const boton = crearTexto("button", "Ver ficha y récord", "cromo-boton");
  boton.type = "button";
  boton.setAttribute("aria-label", "Ver ficha y récord de " + luchador.name);
  boton.addEventListener("click", () => abrirDetalle(luchador));

  // La foto va arriba, pegada a los bordes, como en las tarjetas de Arenas y Peleas
  tarjeta.append(crearFoto(luchador), cabecera, datos, ficha, boton);
  return tarjeta;
}

/* crearFoto(luchador)
   La API da una URL en "photo" para todos los luchadores, pero muchas no
   existen en su servidor (dan 404). Por eso escucho el evento "error" de la
   imagen y, si falla, pongo la silueta. { once: true } evita un bucle si la
   silueta también fallara. */
function crearFoto(luchador) {
  const foto = document.createElement("img");
  foto.className = "cromo-foto";
  foto.src = luchador.photo || IMAGEN_SIN_FOTO;
  foto.alt = "Foto de " + luchador.name;
  foto.width = 160;
  foto.height = 120;
  foto.loading = "lazy"; // solo se descargan las fotos que van a verse
  foto.addEventListener("error", () => {
    foto.src = IMAGEN_SIN_FOTO;
    foto.alt = luchador.name + " (sin foto disponible)";
  }, { once: true });
  return foto;
}

/* abrirDetalle(luchador)
   Vista de detalle en un <dialog>. Los datos personales ya los tengo del
   listado y no hace falta volver a pedirlos. El récord no viene ahí, así que
   lanzo una petición nueva (cargarRecord) solo para este luchador. */
function abrirDetalle(luchador) {
  const titulo = crearTexto("h2", luchador.name, "detalle-titulo");
  titulo.id = "detalle-titulo";

  const ficha = document.createElement("dl");
  ficha.className = "detalle-ficha";
  const ranking = buscarPuesto(luchador);
  if (ranking) {
    añadirDato(ficha, "Ranking UFC", textoPuesto(ranking) + " en " + traducirCategoria(ranking.categoria).toLowerCase());
  }
  añadirDato(ficha, "Apodo", luchador.nickname);
  añadirDato(ficha, "Categoría", traducirCategoria(luchador.category));
  añadirDato(ficha, "Edad", calcularEdad(luchador.birth_date));
  añadirDato(ficha, "Altura", convertirAltura(luchador.height));
  añadirDato(ficha, "Peso", convertirPeso(luchador.weight));
  añadirDato(ficha, "Alcance", convertirAlcance(luchador.reach));
  añadirDato(ficha, "Guardia", GUARDIAS_ES[luchador.stance] || luchador.stance);
  añadirDato(ficha, "Equipo", luchador.team && luchador.team.name);

  const record = document.createElement("div");
  record.className = "detalle-record";
  record.setAttribute("aria-live", "polite");

  detalleContenido.replaceChildren(
    titulo,
    crearFoto(luchador),
    ficha,
    crearTexto("h3", "Récord profesional", "detalle-subtitulo"),
    record
  );

  detalle.showModal();
  cargarRecord(luchador.id, record);
}

/* mostrarEstado(texto, esError)
   Escribe en el párrafo de estado (que tiene aria-live) los mensajes de
   carga, error y "no hay resultados". Si es un error, la clase lo pinta en
   rojo. */
function mostrarEstado(texto, esError = false) {
  estado.textContent = texto;
  estado.classList.toggle("error", esError);
}

/* ==================================================================
   SUGERENCIAS Y BÚSQUEDAS RECIENTES (localStorage, sin peticiones)
   ================================================================== */

/* guardarNombres(lista)
   Cada vez que llegan luchadores de la API, guardo sus nombres. Con ellos
   relleno el <datalist> del buscador: al escribir "pan", el navegador
   propone "Alexandre Pantoja". Así se busca más rápido y sin errores de
   escritura, y como son nombres que ya vinieron de la API, al buscarlos
   seguro que hay resultado. No gasta ninguna petición. */
function guardarNombres(lista) {
  const nombres = new Set(leerLista(CLAVE_NOMBRES));
  lista.forEach(luchador => { if (luchador.name) nombres.add(luchador.name); });
  const recortados = [...nombres].slice(-MAX_NOMBRES); // me quedo con los más nuevos
  localStorage.setItem(CLAVE_NOMBRES, JSON.stringify(recortados));
  pintarSugerencias(recortados);
}

function pintarSugerencias(nombres) {
  const opciones = [...nombres].sort().map(nombre => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    return opcion;
  });
  sugerencias.replaceChildren(...opciones);
}

/* guardarReciente(texto)
   Guarda la búsqueda al principio de la lista, sin repetir (da igual
   mayúsculas o minúsculas) y como mucho MAX_RECIENTES. */
function guardarReciente(texto) {
  const recientes = leerLista(CLAVE_RECIENTES)
    .filter(anterior => anterior.toLowerCase() !== texto.toLowerCase());
  recientes.unshift(texto);
  localStorage.setItem(CLAVE_RECIENTES, JSON.stringify(recientes.slice(0, MAX_RECIENTES)));
  pintarRecientes();
}

/* pintarRecientes()
   Un botón por búsqueda reciente: al pulsarlo se repite la búsqueda. */
function pintarRecientes() {
  const recientes = leerLista(CLAVE_RECIENTES);
  zonaRecientes.hidden = recientes.length === 0;
  listaRecientes.replaceChildren(...recientes.map(texto => {
    const boton = crearTexto("button", texto, "boton-reciente");
    boton.type = "button";
    boton.setAttribute("aria-label", "Buscar otra vez «" + texto + "»");
    boton.addEventListener("click", () => buscarPorNombre(texto));
    return boton;
  }));
}

// localStorage solo guarda texto: leo el JSON y, si falta o está mal, devuelvo []
function leerLista(clave) {
  try {
    const valor = JSON.parse(localStorage.getItem(clave));
    return Array.isArray(valor) ? valor : [];
  } catch {
    return [];
  }
}

/* ==================================================================
   AYUDANTES: crear elementos y convertir datos
   ================================================================== */

// Añade una pareja <dt>/<dd> a una lista, pero SOLO si la API trae el dato.
// Muchos campos llegan a null (la fecha de nacimiento falta en 2 de cada 3
// luchadores, incluidos todos los del ranking), así que en vez de llenar la
// tarjeta de filas vacías, cada luchador muestra lo que la API tiene de él.
// Ojo: el 0 sí es un dato válido (0 derrotas), por eso no uso un simple "if (!valor)".
function añadirDato(lista, etiqueta, valor) {
  if (valor === null || valor === undefined || valor === "") return;
  const grupo = document.createElement("div");
  grupo.append(
    crearTexto("dt", etiqueta, "dato-etiqueta"),
    crearTexto("dd", valor, "dato-valor")
  );
  lista.append(grupo);
}

// "Women's Flyweight" → "Peso mosca femenino". Si no conozco la categoría, la dejo en inglés.
function traducirCategoria(categoria) {
  if (!categoria) return null;
  const esFemenina = categoria.startsWith("Women's ");
  const base = categoria.replace("Women's ", "");
  const traducida = CATEGORIAS_ES[base] || base;
  return esFemenina ? traducida + " femenino" : traducida;
}

// La API trae "age", pero se queda congelado en la fecha de su última
// actualización (salía 36 años para alguien nacido en 1985). Por eso calculo
// la edad desde birth_date, que no cambia.
function calcularEdad(fechaNacimiento) {
  if (!fechaNacimiento) return null;
  const nacimiento = new Date(fechaNacimiento);
  const hoy = new Date();
  let edad = hoy.getFullYear() - nacimiento.getFullYear();
  const aunNoCumplido =
    hoy.getMonth() < nacimiento.getMonth() ||
    (hoy.getMonth() === nacimiento.getMonth() && hoy.getDate() < nacimiento.getDate());
  if (aunNoCumplido) edad--;
  return edad + " años";
}

/* ==================================================================
   EVENTOS E INICIO
   ================================================================== */

/* buscarPorNombre(texto)
   Cada búsqueda es una petición nueva a /fighters?search=...
   La usan el formulario, las sugerencias y los botones de recientes. */
function buscarPorNombre(texto) {
  const nombre = texto.trim();

  // Valido antes de pedir: con menos de 3 letras la API no busca y se
  // gastaría una de las 100 peticiones diarias para nada.
  if (nombre.length < 3) {
    mostrarEstado("Escribe al menos 3 letras para buscar.", true);
    return;
  }

  campoBusqueda.value = nombre;
  marcarDivision(null); // ya no se está viendo ninguna división
  cargarLuchadores({ search: nombre }, "que coinciden con «" + nombre + "»");
}

formulario.addEventListener("submit", evento => {
  evento.preventDefault(); // sin esto el formulario recargaría la página
  buscarPorNombre(campoBusqueda.value);
});

// Al elegir una sugerencia del <datalist>, busco directamente sin tener que
// pulsar "Buscar". El navegador lo avisa con un evento "input" cuyo
// inputType es "insertReplacementText" (o sin inputType en algunos navegadores);
// al teclear normal es "insertText", y entonces no hago nada.
campoBusqueda.addEventListener("input", evento => {
  const eligioSugerencia = !evento.inputType || evento.inputType === "insertReplacementText";
  const valor = campoBusqueda.value;
  if (eligioSugerencia && [...sugerencias.options].some(opcion => opcion.value === valor)) {
    buscarPorNombre(valor);
  }
});

document.getElementById("borrar-recientes").addEventListener("click", () => {
  localStorage.removeItem(CLAVE_RECIENTES);
  pintarRecientes();
});

// Alternar entre "solo ranking" y "todos": tampoco pide nada, usa la lista ya descargada
botonVerTodos.addEventListener("click", () => {
  soloRanking = !soloRanking;
  aplicarVista();
});

// Paginación: no pide nada, solo cambia la página del array ya descargado
botonAnterior.addEventListener("click", () => cambiarPagina(-1));
botonSiguiente.addEventListener("click", () => cambiarPagina(1));

function cambiarPagina(salto) {
  paginaActual += salto;
  pintarPagina();
  document.getElementById("luchadores").scrollIntoView({ behavior: "smooth" });
}

// Cerrar la ficha con el botón (Escape ya lo cierra el propio <dialog>)
// o pulsando fuera de ella (el clic cae en el propio <dialog>, no en su contenido)
document.getElementById("detalle-cerrar").addEventListener("click", () => detalle.close());
detalle.addEventListener("click", evento => {
  if (evento.target === detalle) detalle.close();
});

/* iniciar()
   Al abrir la página hacen falta dos cosas que no dependen una de otra: las
   categorías para el filtro y una primera lista de luchadores. Con
   Promise.all las dos peticiones salen a la vez en lugar de esperar a que
   termine la primera. Cada función maneja sus propios errores, así que si
   falla una la otra se muestra igualmente.
   La primera lista es la última búsqueda guardada en localStorage o, si no
   hay ninguna, el peso pesado. */
async function iniciar() {
  let busqueda = { category: CATEGORIA_INICIAL };
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE_STORAGE));
    // Una categoría guardada de antes que ya no es división oficial no vale
    if (guardada && (guardada.search || DIVISIONES_UFC.includes(guardada.category))) busqueda = guardada;
  } catch {
    // Si lo guardado está corrupto, uso la búsqueda por defecto
  }

  let descripcion;
  if (busqueda.search) {
    campoBusqueda.value = busqueda.search;
    descripcion = "que coinciden con «" + busqueda.search + "»";
  } else {
    descripcion = "en " + traducirCategoria(busqueda.category).toLowerCase();
  }

  // Lo guardado de otras visitas (no hace falta pedir nada)
  pintarSugerencias(leerLista(CLAVE_NOMBRES));
  pintarRecientes();

  await Promise.all([
    cargarCategorias(busqueda.category),
    cargarLuchadores(busqueda, descripcion)
  ]);
}

iniciar();
