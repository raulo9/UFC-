/* js/arenas.js — Arenas míticas de la UFC (arenas.html)
   ------------------------------------------------------------------
   Esta página no pide nada a la API de MMA: la API no tiene información de
   recintos. Los datos los he recogido yo de ufc.com, Guinness World Records
   y prensa deportiva (diciembre de 2026) y están en el array ARENAS.

   Flujo:
     1. pintarArenas("todas") crea una tarjeta por arena con createElement.
        Las 5 icónicas salen en una tarjeta grande con más detalle.
     2. Los botones del filtro vuelven a llamar a pintarArenas con su tipo
        (pabellón, estadio o única) y la lista se repinta.
     3. El filtro elegido se guarda en localStorage para la próxima visita.
   Usa de js/api.js: crearTexto y columnasPara.
   Código escrito con ayuda de una IA (Claude) y revisado por mí.
   ------------------------------------------------------------------ */

"use strict";

const CLAVE_FILTRO = "mma-filtro-arenas";

const TIPOS_ARENA = {
  pabellon: "Pabellón",
  estadio: "Estadio",
  unica: "Única"
};

/* Cada arena:
   - nombre, ciudad, pais, anio (año de su evento más recordado)
   - ancla (opcional): id de la tarjeta, para enlazarla desde otra página
     (peleas.html enlaza a arenas.html#t-mobile)
   - foto / alt (opcional): foto de img/arenas y su texto alternativo. Si
     no hay foto, la tarjeta enseña un bloque con el nombre de la ciudad
     (así no se pide ninguna imagen que no existe y no hay errores 404)
   - encuadre (opcional): qué parte de la foto se ve (object-position)
   - tipo: clave de TIPOS_ARENA
   - cifra / cifraTexto (opcional): el dato grande de la tarjeta
   - evento: el evento por el que es mítica
   - historia: una o dos frases (arenas normales)
   - iconica (opcional): true en las 5 más importantes. Esas salen en una
     tarjeta grande a todo el ancho, con "detalle" (varios párrafos) y
     "datos" (tres cifras clave) en lugar de "historia" */
const ARENAS = [
  {
    nombre: "McNichols Sports Arena", foto: "img/arenas/mcnichols.jpg",
    alt: "Fachada del McNichols Sports Arena de Denver con el cartel Good Luck Rockies", ciudad: "Denver", pais: "EE. UU.", anio: 1993, tipo: "pabellon",
    iconica: true,
    evento: "UFC 1 · 12 de noviembre de 1993",
    detalle: [
      "Aquí empezó todo. UFC 1 fue un torneo de ocho luchadores de estilos distintos (karate, boxeo, sumo, savate, jiu-jitsu…), sin categorías de peso y casi sin reglas. La idea era responder a una pregunta: ¿qué arte marcial es el mejor?",
      "La primera pelea ya fue una declaración de intenciones: el kickboxer Gerard Gordeau le hizo saltar un diente al luchador de sumo Teila Tuli. Al final ganó el más pequeño del torneo, Royce Gracie, que sometió a sus tres rivales con jiu-jitsu brasileño y cambió para siempre la forma de entender el combate. El pabellón se derribó en 1999."
    ],
    datos: [
      { titulo: "Luchadores", valor: "8" },
      { titulo: "Campeón", valor: "Royce Gracie" },
      { titulo: "Sus victorias", valor: "3 por sumisión" }
    ]
  },
  {
    ancla: "mgm-grand", nombre: "MGM Grand Garden Arena", foto: "img/arenas/mgm-grand.jpg",
    alt: "Fachada del hotel MGM Grand de Las Vegas de noche, con su león dorado", encuadre: "center 60%", ciudad: "Las Vegas", pais: "EE. UU.", anio: 2006, tipo: "pabellon",
    evento: "La casa de la UFC en Las Vegas",
    historia: "Uno de los recintos que más veces ha acogido a la UFC. Aquí se vivieron las grandes noches de Chuck Liddell, Randy Couture y Tito Ortiz."
  },
  {
    nombre: "Mandalay Bay Events Center", foto: "img/arenas/mandalay-bay.jpg",
    alt: "Torre dorada del hotel Mandalay Bay de Las Vegas de noche", encuadre: "center 10%", ciudad: "Las Vegas", pais: "EE. UU.", anio: 2009, tipo: "pabellon",
    cifra: "UFC 100", cifraTexto: "un número redondo",
    evento: "UFC 100 · 11 de julio de 2009",
    historia: "La UFC celebró su evento número 100 con Brock Lesnar contra Frank Mir y Georges St-Pierre defendiendo su título."
  },
  {
    nombre: "HSBC Arena", foto: "img/arenas/hsbc-arena.jpg",
    alt: "Entrada del HSBC Arena de Río de Janeiro", ciudad: "Río de Janeiro", pais: "Brasil", anio: 2011, tipo: "pabellon",
    evento: "UFC 134 · 27 de agosto de 2011",
    historia: "La vuelta de la UFC a Brasil tras 13 años. Anderson Silva defendió su título ante su público en una de las noches más ruidosas que se recuerdan."
  },
  {
    nombre: "Rogers Centre", foto: "img/arenas/rogers-centre.jpg",
    alt: "Vista aérea del Rogers Centre de Toronto con el techo abierto al atardecer", encuadre: "center 40%", ciudad: "Toronto", pais: "Canadá", anio: 2011, tipo: "estadio",
    cifra: "55.724", cifraTexto: "espectadores",
    evento: "UFC 129 · 30 de abril de 2011",
    historia: "El primer gran evento de la UFC en un estadio. Georges St-Pierre, el ídolo de Canadá, ganó a Jake Shields ante un récord de público."
  },
  {
    nombre: "The O2 (hoy 3Arena)", foto: "img/arenas/3arena-dublin.jpg",
    alt: "La 3Arena de Dublín iluminada al atardecer junto al río Liffey", encuadre: "70% center", ciudad: "Dublín", pais: "Irlanda", anio: 2014, tipo: "pabellon",
    evento: "UFC Fight Night · 19 de julio de 2014",
    historia: "Conor McGregor volvió a casa y noqueó a Diego Brandão. El público irlandés cantó tan alto que muchos la recuerdan como la mejor afición de la historia de la UFC."
  },
  {
    nombre: "Marvel Stadium", foto: "img/arenas/marvel-stadium.jpg",
    alt: "Fachada de cristal del Marvel Stadium de Melbourne de noche con su letrero iluminado", encuadre: "center 55%", ciudad: "Melbourne", pais: "Australia", anio: 2019, tipo: "estadio",
    iconica: true,
    evento: "UFC 193 (2015) y UFC 243 (2019)",
    detalle: [
      "Este estadio de Melbourne, con techo retráctil, tiene los dos mayores públicos de la historia de la UFC. En UFC 193, 56.214 personas vieron cómo Holly Holm noqueaba de una patada a la cabeza a Ronda Rousey, que llegaba invicta. Fue una de las mayores sorpresas de la historia del deporte.",
      "Cuatro años después, en UFC 243, Israel Adesanya noqueó en el segundo asalto a Robert Whittaker, el ídolo local, y unificó el título del peso medio ante 57.127 espectadores: el récord de público de la UFC."
    ],
    datos: [
      { titulo: "Récord de público", valor: "57.127" },
      { titulo: "Rousey llegaba", valor: "12-0" },
      { titulo: "Eventos", valor: "UFC 193 y 243" }
    ]
  },
  {
    nombre: "Madison Square Garden", foto: "img/arenas/madison-square.jpg",
    alt: "Vista aérea nocturna del Madison Square Garden entre los rascacielos de Nueva York", encuadre: "center 82%", ciudad: "Nueva York", pais: "EE. UU.", anio: 2016, tipo: "pabellon",
    iconica: true,
    evento: "UFC 205 · 12 de noviembre de 2016",
    detalle: [
      "Durante años las MMA profesionales estuvieron prohibidas en el estado de Nueva York. Cuando por fin se legalizaron en 2016, la UFC llenó el pabellón más famoso del mundo con UFC 205, uno de los mejores carteles de su historia, con tres peleas por el título.",
      "En el combate estelar, Conor McGregor noqueó a Eddie Alvarez en el segundo asalto y se llevó el título del peso ligero sin soltar el de pluma: el primer campeón de dos categorías a la vez de la UFC. Aquella noche también batió el récord de recaudación de la UFC hasta ese momento."
    ],
    datos: [
      { titulo: "Peleas por el título", valor: "3" },
      { titulo: "Recaudación", valor: "17,7 M$" },
      { titulo: "Doble campeón", valor: "McGregor" }
    ]
  },
  {
    ancla: "t-mobile", nombre: "T-Mobile Arena", foto: "img/arenas/t-mobile.jpg",
    alt: "Fachada del T-Mobile Arena anunciando UFC 207, Nunes contra Rousey", ciudad: "Las Vegas", pais: "EE. UU.", anio: 2018, tipo: "pabellon",
    iconica: true,
    evento: "UFC 200 (2016) y UFC 229 (2018)",
    detalle: [
      "Se inauguró en 2016 y enseguida se convirtió en el gran escenario de la UFC en Las Vegas. Ese mismo año acogió UFC 200, donde Amanda Nunes ganó el título del peso gallo ante Miesha Tate.",
      "El 6 de octubre de 2018 vivió la noche más vista de la historia de la UFC: Khabib Nurmagomedov contra Conor McGregor. Khabib lo sometió en el cuarto asalto y, nada más acabar, saltó la valla del octágono hacia el rincón de McGregor. La pelea multitudinaria que vino después dio la vuelta al mundo."
    ],
    datos: [
      { titulo: "Pago por visión", valor: "≈ 2,4 millones" },
      { titulo: "Evento", valor: "UFC 229" },
      { titulo: "Final", valor: "Sumisión, 4.º asalto" }
    ]
  },
  {
    nombre: "Etihad Arena (Isla de Yas)", foto: "img/arenas/etihad-arena.jpg",
    alt: "Etihad Arena de Abu Dabi iluminado de noche", ciudad: "Abu Dabi", pais: "Emiratos Árabes", anio: 2021, tipo: "pabellon",
    evento: "Fight Island · desde 2020",
    historia: "En plena pandemia la UFC montó su «Fight Island» en la isla de Yas. En este pabellón Dustin Poirier noqueó a McGregor en UFC 257 (2021)."
  },
  {
    nombre: "The O2", foto: "img/arenas/o2-londres.jpg",
    alt: "Cúpula blanca de The O2 de Londres junto al Támesis de noche", ciudad: "Londres", pais: "Reino Unido", anio: 2023, tipo: "pabellon",
    evento: "UFC 286 · 18 de marzo de 2023",
    historia: "La casa de la UFC en Londres, bajo su famosa cúpula junto al Támesis. En UFC 286, Leon Edwards ganó a Kamaru Usman en su tercera pelea y defendió el título del peso wélter ante su público."
  },
  {
    nombre: "Sphere", foto: "img/arenas/sphere-noche-ufc.jpg",
    alt: "La Sphere de Las Vegas iluminada con el cartel de Noche UFC", encuadre: "center 48%", ciudad: "Las Vegas", pais: "EE. UU.", anio: 2024, tipo: "unica",
    iconica: true,
    evento: "UFC 306 «Noche UFC» · 14 de septiembre de 2024",
    detalle: [
      "Una esfera de 112 metros de alto cubierta de pantallas por dentro y por fuera. UFC 306, «Noche UFC», celebró la independencia de México con una producción pensada solo para este recinto: entre pelea y pelea, las pantallas envolvían al público con historias de la cultura mexicana.",
      "En el combate estelar, Merab Dvalishvili ganó a Sean O'Malley por decisión y se quedó con el título del peso gallo, y Valentina Shevchenko recuperó el del peso mosca ante Alexa Grasso en su tercera pelea. Fue el evento que más dinero ha recaudado en la historia de la UFC."
    ],
    datos: [
      { titulo: "Altura", valor: "112 m" },
      { titulo: "Evento", valor: "UFC 306" },
      { titulo: "Recaudación", valor: "Récord de la UFC" }
    ]
  },
  {
    nombre: "Jardín Sur de la Casa Blanca", foto: "img/arenas/casa-blanca.jpg",
    alt: "Octágono de la UFC delante de la Casa Blanca con aviones y fuegos artificiales", encuadre: "center 92%", ciudad: "Washington D. C.", pais: "EE. UU.", anio: 2026, tipo: "unica",
    cifra: "≈ 4.300", cifraTexto: "invitados",
    evento: "UFC Freedom 250 · 14 de junio de 2026",
    historia: "Un octágono en el jardín de la Casa Blanca. Justin Gaethje ganó a Ilia Topuria el título del peso ligero. Dana White aseguró que no se repetirá."
  }
];

const listaIconicas = document.getElementById("lista-iconicas");
const lista = document.getElementById("lista-arenas");
const bloqueIconicas = document.getElementById("bloque-iconicas");
const bloqueOtras = document.getElementById("bloque-otras");
const contador = document.getElementById("contador-arenas");
const bloqueBernabeu = document.getElementById("bloque-bernabeu");
const botonesFiltro = document.querySelectorAll(".boton-filtro");

/* pintarArenas(tipo)
   Vacía las dos listas y crea las tarjetas de las arenas de ese tipo
   ("todas" para no filtrar), en orden cronológico:
     - las icónicas, en tarjetas grandes una debajo de otra;
     - el resto, en una rejilla de tarjetas iguales.
   Si un bloque se queda vacío con el filtro, se oculta entero (con su título).
   Además le digo a la rejilla cuántas columnas usar (data-columnas) según
   cuántas tarjetas hay, para que ninguna fila quede con una tarjeta suelta:
   8 → 4 columnas (2 filas llenas), 6 → 3 columnas, 1 → una tarjeta de
   ancho normal, no estirada. */
function pintarArenas(tipo) {
  const elegidas = ARENAS
    .filter(arena => tipo === "todas" || arena.tipo === tipo)
    .sort((a, b) => a.anio - b.anio);
  const iconicas = elegidas.filter(arena => arena.iconica);
  const otras = elegidas.filter(arena => !arena.iconica);

  // Icónicas: la foto alterna de lado (una a la izquierda, la siguiente a la derecha)
  listaIconicas.replaceChildren(...iconicas.map((arena, posicion) => {
    const tarjeta = crearTarjetaIconica(arena, posicion % 2 === 1);
    tarjeta.style.animationDelay = posicion * 80 + "ms";
    return tarjeta;
  }));

  // Si el filtro deja una sola tarjeta normal debajo de las grandes (Estadios:
  // Marvel + Rogers; Únicas: Sphere + Casa Blanca), quedaba una grande y una
  // pequeña suelta. En ese caso la normal también sale en grande, siguiendo
  // la alternancia de lados, pero sin el sello «Icónica».
  const enGrande = iconicas.length > 0 && otras.length === 1;

  lista.replaceChildren(...otras.map((arena, posicion) => {
    const tarjeta = enGrande
      ? crearTarjetaIconica(arena, (iconicas.length + posicion) % 2 === 1)
      : crearTarjetaArena(arena);
    tarjeta.style.animationDelay = posicion * 50 + "ms";
    return tarjeta;
  }));
  lista.dataset.columnas = enGrande ? "grande" : columnasPara(otras.length);

  bloqueIconicas.hidden = iconicas.length === 0;
  bloqueOtras.hidden = otras.length === 0;

  // El Bernabéu es un estadio: solo sale con «Todas» y con «Estadios».
  // En «Pabellones» y «Únicas» no pinta nada
  if (bloqueBernabeu) bloqueBernabeu.hidden = tipo !== "todas" && tipo !== "estadio";

  contador.textContent = (elegidas.length === 1 ? "1 arena" : elegidas.length + " arenas") +
    (iconicas.length ? " · " + iconicas.length + (iconicas.length === 1 ? " icónica" : " icónicas") : "");

  // Marco el botón activo (aria-pressed lo anuncia el lector de pantalla)
  botonesFiltro.forEach(boton => {
    const activo = boton.dataset.tipo === tipo;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

/* crearTarjetaArena(arena)
   Estructura: li.arena > cabecera (año + tipo), nombre, lugar, cifra
   grande (si la hay), evento e historia. */
function crearTarjetaArena(arena) {
  const tarjeta = document.createElement("li");
  tarjeta.className = "arena " + arena.tipo;
  if (arena.ancla) tarjeta.id = arena.ancla;

  const cabecera = document.createElement("div");
  cabecera.className = "arena-cabecera";
  cabecera.append(
    crearTexto("span", arena.anio, "arena-anio"),
    crearTexto("span", TIPOS_ARENA[arena.tipo], "arena-tipo")
  );

  tarjeta.append(
    crearFotoArena(arena),
    cabecera,
    crearTexto("h4", arena.nombre, "arena-nombre"),
    crearTexto("p", arena.ciudad + ", " + arena.pais, "arena-lugar")
  );

  if (arena.cifra) {
    const cifra = document.createElement("p");
    cifra.className = "arena-cifra";
    cifra.append(
      crearTexto("strong", arena.cifra, ""),
      crearTexto("span", arena.cifraTexto, "")
    );
    tarjeta.append(cifra);
  }

  tarjeta.append(
    crearTexto("p", arena.evento, "arena-evento"),
    crearTexto("p", arena.historia, "arena-historia")
  );
  return tarjeta;
}

/* crearTarjetaIconica(arena, invertida)
   Tarjeta grande que ocupa toda la fila: foto a un lado y, al otro, el sello
   «Icónica», año y tipo, nombre, lugar, evento, la historia en varios
   párrafos y tres datos clave en una lista de definiciones (<dl>).
   "invertida" pone la foto a la derecha para que no queden todas iguales.
   También sirve para una arena normal que se enseña en grande (ver
   pintarArenas): entonces no lleva sello ni borde dorado (clase "sin-sello"),
   su historia es el único párrafo y su cifra, si la tiene, la única casilla. */
function crearTarjetaIconica(arena, invertida) {
  const tarjeta = document.createElement("li");
  tarjeta.className = "arena iconica " + arena.tipo + (invertida ? " invertida" : "") +
    (arena.iconica ? "" : " sin-sello");
  if (arena.ancla) tarjeta.id = arena.ancla;

  const texto = document.createElement("div");
  texto.className = "iconica-texto";

  const cabecera = document.createElement("div");
  cabecera.className = "arena-cabecera";
  cabecera.append(
    crearTexto("span", arena.anio, "arena-anio"),
    crearTexto("span", TIPOS_ARENA[arena.tipo], "arena-tipo")
  );

  const detalle = document.createElement("div");
  detalle.className = "iconica-detalle";
  (arena.detalle || [arena.historia]).forEach(parrafo => detalle.append(crearTexto("p", parrafo, "")));

  const datos = document.createElement("dl");
  datos.className = "iconica-datos";
  const casillas = arena.datos || (arena.cifra ? [{ titulo: arena.cifraTexto, valor: arena.cifra }] : []);
  casillas.forEach(dato => {
    const casilla = document.createElement("div");
    casilla.append(crearTexto("dt", dato.titulo, ""), crearTexto("dd", dato.valor, ""));
    datos.append(casilla);
  });

  if (arena.iconica) texto.append(crearTexto("p", "★ Icónica", "iconica-sello"));
  texto.append(
    cabecera,
    crearTexto("h4", arena.nombre, "arena-nombre"),
    crearTexto("p", arena.ciudad + ", " + arena.pais, "arena-lugar"),
    crearTexto("p", arena.evento, "arena-evento"),
    detalle,
    datos
  );

  tarjeta.append(crearFotoArena(arena), texto);
  return tarjeta;
}

// La primera foto que se pinta es la de arriba del todo: esa se carga ya
let primeraFoto = true;

/* crearFotoArena(arena)
   Si la arena tiene foto, un <img> con lazy loading (menos la primera, que
   se ve nada más abrir la página). Si no, un bloque
   decorativo con la ciudad (aria-hidden: el nombre ya está en la tarjeta). */
function crearFotoArena(arena) {
  if (arena.foto) {
    const foto = document.createElement("img");
    foto.className = "arena-foto";
    foto.src = arena.foto;
    foto.alt = arena.alt;
    foto.width = 640;
    foto.height = 360;
    if (primeraFoto) {
      foto.fetchPriority = "high";
      primeraFoto = false;
    } else {
      foto.loading = "lazy";
    }
    if (arena.encuadre) foto.style.objectPosition = arena.encuadre;
    return foto;
  }
  const hueco = crearTexto("div", arena.ciudad, "arena-foto sin-foto");
  hueco.setAttribute("aria-hidden", "true");
  return hueco;
}

// Eventos: cada botón del filtro repinta la lista y guarda la elección
botonesFiltro.forEach(boton => {
  boton.addEventListener("click", () => {
    pintarArenas(boton.dataset.tipo);
    localStorage.setItem(CLAVE_FILTRO, boton.dataset.tipo);
  });
});

/* Al cargar: el último filtro usado (si es válido) o todas.
   Excepción: si se llega desde un enlace con ancla (arenas.html#t-mobile,
   desde peleas.html), pinto todas para que esa arena exista seguro aunque el
   filtro guardado la ocultara, y después me desplazo hasta ella. */
const filtroGuardado = localStorage.getItem(CLAVE_FILTRO);
const anclaPedida = location.hash.slice(1);
const vieneDeEnlace = ARENAS.some(arena => arena.ancla && arena.ancla === anclaPedida);
pintarArenas(!vieneDeEnlace && filtroGuardado in TIPOS_ARENA ? filtroGuardado : "todas");
if (vieneDeEnlace) document.getElementById(anclaPedida).scrollIntoView();
