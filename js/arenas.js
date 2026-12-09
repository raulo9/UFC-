/* js/arenas.js — Arenas míticas (arenas.html)
   La API no tiene datos de recintos, así que los recogí yo (ufc.com,
   Guinness y prensa) y los guardo en el array ARENAS.
   1. pintarArenas crea las tarjetas con createElement.
   2. Los botones del filtro la vuelven a llamar con su tipo.
   3. El filtro elegido se guarda en localStorage para la próxima visita.
   Uso crearTexto y columnasPara de api.js.
   Hecho con ayuda de una IA (Claude) y revisado por mí. */

"use strict";

// Nombre con el que guardo el filtro en localStorage
const CLAVE_FILTRO = "mma-filtro-arenas";

// Tipos de arena: la clave que uso en el código y el texto que se ve
const TIPOS_ARENA = {
  pabellon: "Pabellón",
  estadio: "Estadio",
  unica: "Única"
};

/* Datos de cada arena (un objeto por arena):
   - nombre, ciudad, pais, anio (año de su evento más recordado), tipo
   - ancla: id de la tarjeta para enlazarla (arenas.html#t-mobile)
   - foto, alt y encuadre (qué parte de la foto se ve, object-position)
   - cifra y cifraTexto: el dato grande de la tarjeta
   - evento e historia (una o dos frases)
   - iconica: las 5 más importantes. Salen en grande con "detalle" (varios
     párrafos) y "datos" (tres cifras) en vez de "historia" */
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

// Elementos del HTML que uso. querySelectorAll devuelve todos los botones
const listaIconicas = document.getElementById("lista-iconicas");
const lista = document.getElementById("lista-arenas");
const bloqueIconicas = document.getElementById("bloque-iconicas");
const bloqueOtras = document.getElementById("bloque-otras");
const contador = document.getElementById("contador-arenas");
const bloqueBernabeu = document.getElementById("bloque-bernabeu");
const botonesFiltro = document.querySelectorAll(".boton-filtro");

/* pintarArenas(tipo): pinto las arenas de ese tipo ("todas" = sin filtro).
   - filter se queda con las del tipo y sort las ordena por año.
   - Las icónicas van en tarjetas grandes y el resto en una rejilla.
   - replaceChildren vacía la lista y mete las tarjetas nuevas de una vez.
   - Si un bloque se queda vacío, lo oculto con hidden. */
function pintarArenas(tipo) {
  const elegidas = ARENAS
    .filter(arena => tipo === "todas" || arena.tipo === tipo)
    .sort((a, b) => a.anio - b.anio);
  const iconicas = elegidas.filter(arena => arena.iconica);
  const otras = elegidas.filter(arena => !arena.iconica);

  // Icónicas: la foto cambia de lado en cada tarjeta (posicion % 2).
  // animationDelay hace que entren una detrás de otra
  listaIconicas.replaceChildren(...iconicas.map((arena, posicion) => {
    const tarjeta = crearTarjetaIconica(arena, posicion % 2 === 1);
    tarjeta.style.animationDelay = posicion * 80 + "ms";
    return tarjeta;
  }));

  // Si queda una sola arena normal bajo las grandes (Estadios, Únicas), la
  // pongo también en grande para que no quede una pequeña suelta
  const enGrande = iconicas.length > 0 && otras.length === 1;

  lista.replaceChildren(...otras.map((arena, posicion) => {
    const tarjeta = enGrande
      ? crearTarjetaIconica(arena, (iconicas.length + posicion) % 2 === 1)
      : crearTarjetaArena(arena);
    tarjeta.style.animationDelay = posicion * 50 + "ms";
    return tarjeta;
  }));
  // dataset.columnas escribe el atributo data-columnas, que lee el CSS
  lista.dataset.columnas = enGrande ? "grande" : columnasPara(otras.length);

  bloqueIconicas.hidden = iconicas.length === 0;
  bloqueOtras.hidden = otras.length === 0;

  // El Bernabéu es un estadio: solo sale con «Todas» y «Estadios»
  if (bloqueBernabeu) bloqueBernabeu.hidden = tipo !== "todas" && tipo !== "estadio";

  // Contador: "13 arenas · 5 icónicas" (el operador ? elige singular o plural)
  contador.textContent = (elegidas.length === 1 ? "1 arena" : elegidas.length + " arenas") +
    (iconicas.length ? " · " + iconicas.length + (iconicas.length === 1 ? " icónica" : " icónicas") : "");

  // Marco el botón activo. aria-pressed le dice al lector de pantalla cuál está pulsado
  botonesFiltro.forEach(boton => {
    const activo = boton.dataset.tipo === tipo;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

/* crearTarjetaArena(arena): tarjeta pequeña de la rejilla.
   <li> con foto, año y tipo, nombre, lugar, cifra (si hay), evento e historia */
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

/* crearTarjetaIconica(arena, invertida): tarjeta grande a todo el ancho.
   Foto a un lado y al otro el texto: sello «Icónica», datos, varios párrafos
   y tres cifras en una lista de definiciones (<dl>: dt = qué es, dd = valor).
   "invertida" pone la foto a la derecha. Si la arena no es icónica, va sin
   sello (clase "sin-sello"). */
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
  // Si no tiene "detalle", uso su "historia" como único párrafo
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

// La primera foto es la de arriba del todo: esa la cargo enseguida
let primeraFoto = true;

/* crearFotoArena(arena): el <img> de la arena.
   - loading="lazy": la foto se descarga al acercarse a ella (menos la
     primera, que va con fetchPriority "high" porque se ve nada más entrar).
   - width y height reservan el hueco mientras carga.
   - Sin foto, pongo un bloque con la ciudad. aria-hidden lo oculta al
     lector de pantalla porque es decorativo. */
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

// Cada botón del filtro repinta la lista y guarda la elección en localStorage
// (dataset.tipo lee su atributo data-tipo)
botonesFiltro.forEach(boton => {
  boton.addEventListener("click", () => {
    pintarArenas(boton.dataset.tipo);
    localStorage.setItem(CLAVE_FILTRO, boton.dataset.tipo);
  });
});

/* Al cargar uso el último filtro guardado, o "todas".
   Si se llega con un ancla (arenas.html#t-mobile, desde peleas.html), pinto
   todas para que esa arena exista y bajo hasta ella con scrollIntoView. */
const filtroGuardado = localStorage.getItem(CLAVE_FILTRO);
const anclaPedida = location.hash.slice(1);
const vieneDeEnlace = ARENAS.some(arena => arena.ancla && arena.ancla === anclaPedida);
pintarArenas(!vieneDeEnlace && filtroGuardado in TIPOS_ARENA ? filtroGuardado : "todas");
if (vieneDeEnlace) document.getElementById(anclaPedida).scrollIntoView();
