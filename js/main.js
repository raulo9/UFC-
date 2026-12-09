/* js/main.js — Buscador de luchadores (index.html)
   Pido los luchadores a la API por categoría o por nombre, los ordeno con
   el ranking UFC y los pinto en tarjetas con paginación.
   Uso pedirApi, textoDeError, crearTexto y arreglarTexto de api.js.
   Hecho con ayuda de una IA (Claude) y revisado por mí. */

// Modo estricto: el navegador me avisa de errores que si no pasarían callados
"use strict";

// ---------- Configuración (const: valores que no cambian) ----------

const POR_PAGINA = 12;                     // tarjetas por página (listas largas)
const CATEGORIA_INICIAL = "Heavyweight";   // lo que se ve al entrar la primera vez
const CLAVE_STORAGE = "mma-ultima-busqueda";
const CLAVE_RECIENTES = "mma-busquedas-recientes"; // últimas búsquedas por nombre
const CLAVE_NOMBRES = "mma-nombres-vistos";        // nombres para las sugerencias
const MAX_RECIENTES = 5;
const MAX_NOMBRES = 2000;
const CLAVE_CAMPEONES = "mma-campeones-buscados"; // campeones que tuve que buscar aparte

// La API da las categorías en inglés: las traduzco al enseñarlas, pero a
// la API le mando siempre el nombre original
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

/* Ranking de ufc.com (noviembre de 2026). La API no trae ranking, así que lo
   copié yo. Posición 0 = campeón, luego del #1 al #15; "=" = empatado. */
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

// Las 11 divisiones oficiales. Object.keys me da las claves del ranking
const DIVISIONES_UFC = Object.keys(RANKING_UFC);

// Texto corto de cada botón ("Pesado" en vez de "Peso pesado")
const NOMBRE_CORTO = {
  "Flyweight": "Mosca", "Bantamweight": "Gallo", "Featherweight": "Pluma",
  "Lightweight": "Ligero", "Welterweight": "Wélter", "Middleweight": "Medio",
  "Light Heavyweight": "Semipesado", "Heavyweight": "Pesado", "Strawweight": "Paja"
};

/* normalizarNombre: la API y ufc.com escriben distinto algunos nombres
   (tildes, apóstrofos, "Zhang Weili" / "Weili Zhang"). Quito tildes, paso a
   minúsculas con expresiones regulares y ordeno las palabras: así los dos
   dan la misma clave. */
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

/* Paso el ranking a un Map (nombre → { categoria, puesto }) una sola vez:
   así buscar el puesto de alguien es inmediato. */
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

/* ordenarPorRanking: campeón, del #1 al #15 y el resto por orden alfabético
   (localeCompare). Solo cuento el ranking de la categoría que estoy viendo. */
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

// ---------- Elementos del HTML (getElementById) ----------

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

// ---------- Estado (let: valores que van cambiando) ----------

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

/* cargarCategorias: pide /categories (async/await) y me quedo con las
   divisiones oficiales. Creo un botón por cada una. Si la API falla, el
   catch me deja usar mi propia lista y el filtro sigue funcionando. */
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

/* crearBotonDivision: botón con el nombre corto. aria-label lleva el nombre
   completo para el lector de pantalla y data-categoria el de la API. */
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

// marcarDivision: resalta el botón elegido (clase activo + aria-pressed)
function marcarDivision(categoria) {
  document.querySelectorAll(".boton-division").forEach(boton => {
    const activo = boton.dataset.categoria === categoria;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

/* completarCampeon: a veces la API no mete al campeón en su división (a
   Strickland le tiene sin categoría). Si falta, lo busco en localStorage o
   con una petición /fighters?search= y lo guardo. Devuelvo su nombre si no
   lo encuentro, para avisarlo. some() mira si ya está en la lista. */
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

  // Copio el objeto con spread ({...}) y le pongo la categoría que falta
  lista.push({ ...encontrado, category: encontrado.category || categoria });
  return null;
}

/* cargarLuchadores: pide /fighters por nombre (search) o por categoría.
   - Enseño "Cargando…" y, si falla, el error (try/catch/finally).
   - aria-busy avisa al lector de pantalla de que está cargando.
   - Guardo la búsqueda en localStorage para la próxima visita.
   - numeroPeticion descarta respuestas viejas si busco otra cosa antes. */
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

    // Arreglo los textos que la API trae con letras raras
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

/* aplicarVista: sin peticiones. De una categoría enseño solo el ranking, y
   "Ver todos" cambia soloRanking con la misma lista ya descargada. En las
   búsquedas por nombre se ve todo. */
function aplicarVista() {
  const clasificados = categoriaActual
    ? listaCompleta.filter(luchador => {
        const datos = buscarPuesto(luchador);
        return datos && datos.categoria === categoriaActual;
      })
    : [];

  // Si no hay clasificados, enseño todos
  const filtrar = soloRanking && clasificados.length > 0;
  luchadores = filtrar ? clasificados : listaCompleta;
  viendoRanking = filtrar;

  if (filtrar) {
    // Si falta el campeón, lo digo (operador ternario ? : para elegir el texto)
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
  // El botón solo sale si hay ranking y más luchadores fuera de él
  botonVerTodos.hidden = clasificados.length === 0 || clasificados.length === listaCompleta.length;

  paginaActual = 1;
  pintarPagina();
}

/* cargarRecord: pide /fighters/records solo al abrir una ficha (pedirlo
   para cada tarjeta gastaría muchas peticiones). [record] saca el primer
   elemento del array con desestructuración. */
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

/* pintarPagina: paginación sin peticiones. Con slice corto el array en
   trozos de 12 y con map creo las tarjetas. El ranking (máx. 16) va entero.
   Math.ceil redondea hacia arriba el total de páginas. */
function pintarPagina() {
  const porPagina = viendoRanking ? Math.max(luchadores.length, 1) : POR_PAGINA;
  const totalPaginas = Math.ceil(luchadores.length / porPagina);
  const inicio = (paginaActual - 1) * porPagina;

  const tarjetas = luchadores
    .slice(inicio, inicio + porPagina)
    .map((luchador, posicion) => crearTarjeta(luchador, posicion));

  resultados.replaceChildren(...tarjetas);

  // 3 columnas, o 4 si así no queda ninguna tarjeta suelta (16 = 4 × 4)
  const cuatro = viendoRanking && tarjetas.length % 4 === 0 && tarjetas.length % 3 !== 0;
  resultados.dataset.columnas = cuatro ? "4" : "3";

  paginacion.hidden = totalPaginas <= 1;
  textoPagina.textContent = "Página " + paginaActual + " de " + totalPaginas;
  botonAnterior.disabled = paginaActual === 1;
  botonSiguiente.disabled = paginaActual === totalPaginas;
}

/* crearTarjeta: un luchador → un <article>. Uso createElement y textContent
   y no innerHTML: así, si la API trajera código, no se ejecutaría. */
function crearTarjeta(luchador, posicion) {
  const tarjeta = document.createElement("article");
  tarjeta.className = "cromo";
  // animationDelay: las tarjetas aparecen una detrás de otra
  tarjeta.style.animationDelay = posicion * 40 + "ms";

  const cabecera = document.createElement("header");
  cabecera.className = "cromo-cabecera";
  cabecera.append(
    crearTexto("span", traducirCategoria(luchador.category) || "Sin categoría", "cromo-categoria"),
    crearTexto("span", convertirPeso(luchador.weight) || "", "cromo-peso")
  );

  // Insignia del ranking (prepend la pone la primera); el campeón va en dorado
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
  // Solo salen los datos que trae la API (ver añadirDato)
  añadirDato(ficha, "Edad", calcularEdad(luchador.birth_date));
  añadirDato(ficha, "Altura", convertirAltura(luchador.height));
  añadirDato(ficha, "Alcance", convertirAlcance(luchador.reach));
  añadirDato(ficha, "Guardia", GUARDIAS_ES[luchador.stance] || luchador.stance);
  añadirDato(ficha, "Equipo", luchador.team && luchador.team.name);

  // El aria-label lleva el nombre para que el lector sepa de quién es la ficha
  const boton = crearTexto("button", "Ver ficha y récord", "cromo-boton");
  boton.type = "button";
  boton.setAttribute("aria-label", "Ver ficha y récord de " + luchador.name);
  boton.addEventListener("click", () => abrirDetalle(luchador));

  // La foto arriba, como en Arenas y Peleas
  tarjeta.append(crearFoto(luchador), cabecera, datos, ficha, boton);
  return tarjeta;
}

/* crearFoto: muchas fotos de la API dan 404, así que con el evento "error"
   pongo una silueta. { once: true } evita un bucle si también fallara. */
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

/* abrirDetalle: la ficha en un <dialog> que abro con showModal(). Los datos
   ya los tengo; solo pido el récord con cargarRecord. */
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

/* mostrarEstado: escribe el mensaje de carga o error en el párrafo con
   aria-live (el lector lo lee solo). esError = false es un valor por defecto. */
function mostrarEstado(texto, esError = false) {
  estado.textContent = texto;
  estado.classList.toggle("error", esError);
}

/* ==================================================================
   SUGERENCIAS Y BÚSQUEDAS RECIENTES (localStorage, sin peticiones)
   ================================================================== */

/* guardarNombres: guardo los nombres que llegan para rellenar el <datalist>
   del buscador (sugerencias al escribir). Set quita los repetidos. */
function guardarNombres(lista) {
  const nombres = new Set(leerLista(CLAVE_NOMBRES));
  lista.forEach(luchador => { if (luchador.name) nombres.add(luchador.name); });
  const recortados = [...nombres].slice(-MAX_NOMBRES); // me quedo con los más nuevos
  localStorage.setItem(CLAVE_NOMBRES, JSON.stringify(recortados));
  pintarSugerencias(recortados);
}

// pintarSugerencias: un <option> por nombre dentro del <datalist>
function pintarSugerencias(nombres) {
  const opciones = [...nombres].sort().map(nombre => {
    const opcion = document.createElement("option");
    opcion.value = nombre;
    return opcion;
  });
  sugerencias.replaceChildren(...opciones);
}

// guardarReciente: unshift la pone la primera, sin repetir y como mucho 5
function guardarReciente(texto) {
  const recientes = leerLista(CLAVE_RECIENTES)
    .filter(anterior => anterior.toLowerCase() !== texto.toLowerCase());
  recientes.unshift(texto);
  localStorage.setItem(CLAVE_RECIENTES, JSON.stringify(recientes.slice(0, MAX_RECIENTES)));
  pintarRecientes();
}

// pintarRecientes: un botón por búsqueda reciente que la repite al pulsarlo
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

// leerLista: JSON.parse del localStorage; si falta o está roto, devuelvo []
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

// añadirDato: mete un <dt>/<dd> solo si la API trae el dato. No uso
// "if (!valor)" porque el 0 sí vale (0 derrotas)
function añadirDato(lista, etiqueta, valor) {
  if (valor === null || valor === undefined || valor === "") return;
  const grupo = document.createElement("div");
  grupo.append(
    crearTexto("dt", etiqueta, "dato-etiqueta"),
    crearTexto("dd", valor, "dato-valor")
  );
  lista.append(grupo);
}

// traducirCategoria: "Women's Flyweight" → "Peso mosca femenino"
function traducirCategoria(categoria) {
  if (!categoria) return null;
  const esFemenina = categoria.startsWith("Women's ");
  const base = categoria.replace("Women's ", "");
  const traducida = CATEGORIAS_ES[base] || base;
  return esFemenina ? traducida + " femenino" : traducida;
}

// calcularEdad: el "age" de la API está desfasado, así que la calculo con
// new Date() desde la fecha de nacimiento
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

/* buscarPorNombre: la usan el formulario, las sugerencias y los recientes.
   trim() quita los espacios de los lados. */
function buscarPorNombre(texto) {
  const nombre = texto.trim();

  // Valido antes de pedir: con menos de 3 letras la API no busca
  if (nombre.length < 3) {
    mostrarEstado("Escribe al menos 3 letras para buscar.", true);
    return;
  }

  campoBusqueda.value = nombre;
  marcarDivision(null); // ya no se está viendo ninguna división
  cargarLuchadores({ search: nombre }, "que coinciden con «" + nombre + "»");
}

// Evento submit del formulario
formulario.addEventListener("submit", evento => {
  evento.preventDefault(); // preventDefault: que no recargue la página
  buscarPorNombre(campoBusqueda.value);
});

// Evento input: si se elige una sugerencia (inputType
// "insertReplacementText"), busco sin tener que pulsar "Buscar"
campoBusqueda.addEventListener("input", evento => {
  const eligioSugerencia = !evento.inputType || evento.inputType === "insertReplacementText";
  const valor = campoBusqueda.value;
  if (eligioSugerencia && [...sugerencias.options].some(opcion => opcion.value === valor)) {
    buscarPorNombre(valor);
  }
});

// Borrar recientes: removeItem quita esa clave del localStorage
document.getElementById("borrar-recientes").addEventListener("click", () => {
  localStorage.removeItem(CLAVE_RECIENTES);
  pintarRecientes();
});

// Cambiar entre "solo ranking" y "todos" (sin pedir nada)
botonVerTodos.addEventListener("click", () => {
  soloRanking = !soloRanking;
  aplicarVista();
});

// Paginación (sin pedir nada)
botonAnterior.addEventListener("click", () => cambiarPagina(-1));
botonSiguiente.addEventListener("click", () => cambiarPagina(1));

// scrollIntoView sube suave hasta el principio de la lista
function cambiarPagina(salto) {
  paginaActual += salto;
  pintarPagina();
  document.getElementById("luchadores").scrollIntoView({ behavior: "smooth" });
}

// Cierro la ficha con el botón o pulsando fuera (evento.target es el
// propio <dialog>). Con Escape la cierra el navegador
document.getElementById("detalle-cerrar").addEventListener("click", () => detalle.close());
detalle.addEventListener("click", evento => {
  if (evento.target === detalle) detalle.close();
});

/* iniciar: al entrar pido a la vez (Promise.all) las categorías y la
   primera lista: la última búsqueda guardada o, si no hay, el peso pesado. */
async function iniciar() {
  let busqueda = { category: CATEGORIA_INICIAL };
  try {
    const guardada = JSON.parse(localStorage.getItem(CLAVE_STORAGE));
    // includes comprueba que la categoría guardada sigue siendo oficial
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

  // Lo guardado de otras visitas (sin peticiones)
  pintarSugerencias(leerLista(CLAVE_NOMBRES));
  pintarRecientes();

  await Promise.all([
    cargarCategorias(busqueda.category),
    cargarLuchadores(busqueda, descripcion)
  ]);
}

// Arranco la página
iniciar();
