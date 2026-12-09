/* js/peleas.js — Top 10 peleas de la UFC (peleas.html)
   El plan gratis de la API no da peleas antiguas, así que los datos los
   recogí yo (ufc.com y prensa) en el array PELEAS. El orden es mío.
   1. pintarPeleas crea las tarjetas con createElement: podio (1-3) en
      grande y del 4 al 10 en rejilla.
   2. Los botones del filtro la vuelven a llamar con su época.
   3. La época elegida se guarda en localStorage.
   Uso crearTexto y columnasPara de api.js.
   Hecho con ayuda de una IA (Claude) y revisado por mí. */

// Modo estricto: el navegador me avisa de errores que si no pasarían callados
"use strict";

// Clave para localStorage y nombres de las épocas del filtro
const CLAVE_ERA = "mma-filtro-peleas";

const ERAS = {
  inicios: "Los inicios",
  dorada: "Era dorada",
  moderna: "Era moderna"
};

/* Cada pelea es un objeto con:
   - puesto, rojo/azul (los luchadores), titulo, evento, fecha y era
   - cortos (opcional): nombres para el cartel si el apellido no vale
   - recinto, ciudad y ancla (si la arena sale en arenas.html, la enlazo)
   - enJuego y resultado
   - historia (tarjeta pequeña), detalle y datos (tarjeta grande)
   - poster: la foto; encuadre y encuadreGrande: qué parte se ve
     (object-position). Sin poster, dibujo un cartel con los apellidos. */
const PELEAS = [
  {
    puesto: 1, rojo: "Robbie Lawler", azul: "Rory MacDonald", titulo: "Lawler vs. MacDonald II",
    evento: "UFC 189", fecha: "11 de julio de 2015", era: "dorada",
    recinto: "MGM Grand Garden Arena", ciudad: "Las Vegas", ancla: "mgm-grand",
    poster: "img/peleas/lawler-macdonald.jpg", encuadre: "40% center", // foto del combate: el directo de Lawler (ufc.com)
    enJuego: "Título del peso wélter", resultado: "Gana Lawler por TKO en el 5.º asalto",
    detalle: [
      "Era la revancha de una pelea de 2013 que había ganado Lawler. Esta vez se jugaban su cinturón del peso wélter, y durante cuatro asaltos ninguno dio un paso atrás y los dos sangraban. Tras el cuarto, MacDonald ganaba 39-37 en las tres tarjetas: Lawler estaba perdiendo su cinturón.",
      "En el quinto asalto, Lawler, con el labio partido, conectó un directo que le rompió la nariz a MacDonald. Rory cayó de dolor y el árbitro paró la pelea. Las fotos de sus caras al terminar se convirtieron en la imagen más conocida de la dureza de este deporte.",
      "Fue la misma noche en que Conor McGregor ganó a Chad Mendes. Fue la pelea del año 2015, está en el Hall of Fame de la UFC y muchos la consideran la mejor pelea por un título de su historia."
    ],
    datos: [
      { titulo: "Final", valor: "5.º asalto" },
      { titulo: "Premio", valor: "Pelea del año 2015" },
      { titulo: "Misma noche", valor: "McGregor vs. Mendes" }
    ]
  },
  {
    puesto: 2, rojo: "Forrest Griffin", azul: "Stephan Bonnar", titulo: "Griffin vs. Bonnar",
    evento: "The Ultimate Fighter 1 · Final", fecha: "9 de abril de 2005", era: "inicios",
    recinto: "Cox Pavilion", ciudad: "Las Vegas",
    poster: "img/peleas/griffin-bonnar.jpg", encuadre: "50% 25%", // foto oficial (ufc.com, Hall of Fame)
    enJuego: "Final del reality y un contrato con la UFC", resultado: "Gana Griffin por decisión unánime",
    detalle: [
      "En 2005 la UFC perdía dinero y no tenía un contrato de televisión. Para darse a conocer creó The Ultimate Fighter, un reality en el que varios luchadores convivían y peleaban por un contrato. La final se emitió gratis y en directo en Spike TV.",
      "Griffin y Bonnar se pasaron tres asaltos intercambiando golpes en el centro del octágono, casi sin defenderse. Mucha gente que nunca había visto MMA se quedó pegada a la televisión, y la audiencia no dejó de subir durante la pelea.",
      "Ganó Griffin a los puntos, pero Dana White les dio un contrato a los dos. Poco después, Spike TV renovó con la UFC. Por eso se dice que esta pelea salvó a la compañía."
    ],
    datos: [
      { titulo: "Emisión", valor: "Gratis en Spike TV" },
      { titulo: "Asaltos", valor: "3" },
      { titulo: "Contratos", valor: "Para los dos" }
    ]
  },
  {
    puesto: 3, rojo: "Dan Henderson", azul: "Mauricio Rua", titulo: "Henderson vs. «Shogun» Rua",
    evento: "UFC 139", fecha: "19 de noviembre de 2011", era: "inicios",
    recinto: "HP Pavilion", ciudad: "San José (California)",
    poster: "img/peleas/henderson-shogun.jpg", encuadre: "48% 20%", // foto oficial del cara a cara (ufc.com)
    enJuego: "Ningún título: estelar a cinco asaltos", resultado: "Gana Henderson por decisión unánime",
    detalle: [
      "Dos leyendas de PRIDE, la gran liga japonesa, se enfrentaban por fin en la UFC. No había cinturón en juego, pero sí cinco asaltos, como en las peleas por el título.",
      "Henderson dominó los tres primeros con su famosa derecha y estuvo a punto de acabar en el tercero. Shogun, agotado y ensangrentado, aguantó y le dio la vuelta: en el último asalto lo derribó y lo castigó desde arriba hasta la campana.",
      "Henderson ganó 48-47 en las tres tarjetas. Para muchos aficionados sigue siendo la mejor pelea de la historia de la UFC."
    ],
    datos: [
      { titulo: "Asaltos", valor: "5 completos" },
      { titulo: "Tarjetas", valor: "48-47 (×3)" },
      { titulo: "Origen", valor: "Leyendas de PRIDE" }
    ]
  },
  {
    puesto: 4, rojo: "Khabib Nurmagomedov", azul: "Conor McGregor", cortos: ["Khabib", "McGregor"], titulo: "Khabib vs. McGregor",
    evento: "UFC 229", fecha: "6 de octubre de 2018", era: "moderna",
    recinto: "T-Mobile Arena", ciudad: "Las Vegas", ancla: "t-mobile",
    poster: "img/peleas/khabib-mcgregor.jpg", encuadre: "center 40%", // inicio del primer asalto (foto de ufc.com)
    enJuego: "Título del peso ligero", resultado: "Gana Khabib por sumisión en el 4.º asalto",
    historia: "La mayor rivalidad de la historia de la UFC y su evento más vendido (unos 2,4 millones de compras). Khabib dominó y sometió a McGregor; al acabar saltó la valla y se montó una pelea multitudinaria.",
    detalle: [
      "En abril de 2018, McGregor y su equipo atacaron en Nueva York el autobús en el que iba Khabib. Desde entonces, la pelea se vendió como la mayor rivalidad de la historia de la UFC, y UFC 229 acabó siendo su evento más vendido: unos 2,4 millones de compras.",
      "Khabib, invicto, derribó a McGregor en el segundo asalto y lo controló en el suelo. Conor tuvo su mejor momento en el tercero, de pie, pero en el cuarto Khabib volvió a llevarlo al suelo y lo sometió.",
      "Nada más acabar, Khabib saltó la valla del octágono hacia el rincón de McGregor y se montó una pelea multitudinaria. Los dos fueron sancionados por la comisión atlética de Nevada."
    ],
    datos: [
      { titulo: "Compras", valor: "≈ 2,4 millones" },
      { titulo: "Final", valor: "Sumisión, 4.º asalto" },
      { titulo: "Khabib", valor: "Invicto (27-0)" }
    ]
  },
  {
    puesto: 5, rojo: "Jon Jones", azul: "Alexander Gustafsson", titulo: "Jones vs. Gustafsson I",
    evento: "UFC 165", fecha: "21 de septiembre de 2013", era: "dorada",
    recinto: "Air Canada Centre", ciudad: "Toronto",
    poster: "img/peleas/jones-gustafsson.jpg", encuadre: "center 20%", encuadreGrande: "22% 20%", // foto del combate: patada alta de Jones (ufc.com)
    enJuego: "Título del peso semipesado", resultado: "Gana Jones por decisión unánime",
    historia: "Gustafsson fue el primero en derribar a Jones y le abrió una ceja. Jones remontó en los últimos asaltos con codazos giratorios y los dos acabaron en el hospital.",
    detalle: [
      "Jon Jones llevaba años arrasando a todos sus rivales. Alexander Gustafsson, un sueco casi tan alto como él, llegó a Toronto como un aspirante más y casi nadie le daba opciones.",
      "Gustafsson fue el primero en derribar a Jones en la UFC y le abrió una ceja con sus golpes. Tras tres asaltos, la pelea estaba igualadísima y el campeón parecía en apuros.",
      "Jones remontó en el cuarto con un codazo giratorio y apretó en el quinto. Ganó por decisión unánime y los dos acabaron en el hospital. Fue la pelea del año 2013 y está en el Hall of Fame."
    ],
    datos: [
      { titulo: "Decisión", valor: "Unánime" },
      { titulo: "Premio", valor: "Pelea del año 2013" },
      { titulo: "Por primera vez", valor: "Jones, derribado" }
    ]
  },
  {
    puesto: 6, rojo: "Zhang Weili", azul: "Joanna Jędrzejczyk", cortos: ["Zhang", "Jędrzejczyk"], titulo: "Zhang vs. Jędrzejczyk",
    evento: "UFC 248", fecha: "7 de marzo de 2020", era: "moderna",
    recinto: "T-Mobile Arena", ciudad: "Las Vegas", ancla: "t-mobile",
    poster: "img/peleas/zhang-jedrzejczyk.jpg", encuadre: "center 25%", // foto del combate: intercambio de golpes (ufc.com)
    enJuego: "Título del peso paja", resultado: "Gana Zhang por decisión dividida",
    historia: "Cinco asaltos de golpeo sin pausa. Jędrzejczyk acabó con un enorme hematoma en la frente. Fue la pelea del año 2020 y la primera pelea femenina que entra en el Hall of Fame.",
    detalle: [
      "Zhang Weili, la primera campeona china de la UFC, defendía por primera vez su cinturón del peso paja ante Joanna Jędrzejczyk, que había dominado la categoría años antes.",
      "Fueron cinco asaltos de golpeo sin pausa, casi sin agarres. A Jędrzejczyk se le hinchó la frente con un enorme hematoma, pero siguió presionando hasta la última campana.",
      "Zhang ganó por decisión dividida. Fue la pelea del año 2020 y, en 2026, la primera pelea femenina que entra en el Hall of Fame de la UFC."
    ],
    datos: [
      { titulo: "Decisión", valor: "Dividida" },
      { titulo: "Premio", valor: "Pelea del año 2020" },
      { titulo: "Hall of Fame", valor: "2026" }
    ]
  },
  {
    puesto: 7, rojo: "Israel Adesanya", azul: "Kelvin Gastelum", titulo: "Adesanya vs. Gastelum",
    evento: "UFC 236", fecha: "13 de abril de 2019", era: "moderna",
    recinto: "State Farm Arena", ciudad: "Atlanta",
    poster: "img/peleas/adesanya-gastelum.jpg", encuadre: "center 35%", // foto del combate: golpe de Adesanya (ufc.com)
    enJuego: "Título interino del peso medio", resultado: "Gana Adesanya por decisión unánime",
    historia: "Los dos estuvieron a punto de caer. Adesanya derribó varias veces a Gastelum en el quinto asalto para ganar. Fue la pelea del año 2019 y está en el Hall of Fame de la UFC.",
    detalle: [
      "Robert Whittaker, el campeón del peso medio, estaba lesionado, así que la UFC puso en juego un cinturón interino entre Israel Adesanya, todavía invicto, y Kelvin Gastelum.",
      "Fue un intercambio constante de principio a fin: los dos estuvieron a punto de caer y la pelea llegó igualada al último asalto.",
      "En el quinto, Adesanya derribó varias veces a Gastelum y ganó por decisión unánime. Fue la pelea del año 2019 y entró en el Hall of Fame de la UFC en 2025."
    ],
    datos: [
      { titulo: "Asaltos", valor: "5 completos" },
      { titulo: "Premio", valor: "Pelea del año 2019" },
      { titulo: "Hall of Fame", valor: "2025" }
    ]
  },
  {
    puesto: 8, rojo: "Conor McGregor", azul: "Nate Diaz", titulo: "McGregor vs. Diaz II",
    evento: "UFC 202", fecha: "20 de agosto de 2016", era: "dorada",
    recinto: "T-Mobile Arena", ciudad: "Las Vegas", ancla: "t-mobile",
    poster: "img/peleas/mcgregor-diaz.jpg", encuadre: "center 25%", // foto del combate: izquierda de McGregor (ufc.com)
    enJuego: "Revancha en el peso wélter, sin título", resultado: "Gana McGregor por decisión mayoritaria",
    historia: "Cinco meses antes, Diaz había sometido a McGregor por sorpresa. En la revancha, Conor lo derribó varias veces al principio, Diaz respondió y aguantaron los cinco asaltos.",
    detalle: [
      "En marzo de 2016, Nate Diaz aceptó pelear con McGregor con once días de aviso y lo sometió en el segundo asalto. Conor pidió la revancha enseguida y en el mismo peso, 77 kilos.",
      "En UFC 202, McGregor salió a por todas: con su izquierda derribó varias veces a Diaz en los dos primeros asaltos. Diaz, como siempre, aguantó y respondió en el tercero.",
      "Los dos llegaron de pie al final de los cinco asaltos y McGregor ganó por decisión mayoritaria. Fue la pelea de la noche y una de las revanchas más recordadas de la UFC."
    ],
    datos: [
      { titulo: "Tarjetas", valor: "48-47, 47-47, 48-47" },
      { titulo: "Peso", valor: "Wélter (77 kg)" },
      { titulo: "Primera pelea", valor: "Diaz (UFC 196)" }
    ]
  },
  {
    puesto: 9, rojo: "Frankie Edgar", azul: "Gray Maynard", titulo: "Edgar vs. Maynard II",
    evento: "UFC 125", fecha: "1 de enero de 2011", era: "inicios",
    recinto: "MGM Grand Garden Arena", ciudad: "Las Vegas", ancla: "mgm-grand",
    poster: "img/peleas/edgar-maynard.jpg", // foto del combate, recortada sobre los dos (ufc.com)
    enJuego: "Título del peso ligero", resultado: "Empate: Edgar conserva el título",
    historia: "Maynard derribó a Edgar varias veces en el primer asalto y casi lo noquea. Edgar sobrevivió, remontó y la pelea acabó en empate, así que conservó el cinturón.",
    detalle: [
      "Gray Maynard era el único que había ganado a Frankie Edgar, en 2008. Ahora Edgar era el campeón del peso ligero y Maynard, su aspirante.",
      "En el primer asalto, Maynard lo derribó varias veces y casi lo noquea. Edgar sobrevivió de milagro y, desde el segundo, empezó a remontar con su velocidad.",
      "La pelea acabó en empate y Edgar conservó el cinturón. Hizo falta una tercera pelea, en UFC 136, y ahí Edgar ganó por KO en el cuarto asalto."
    ],
    datos: [
      { titulo: "Tarjetas", valor: "48-46, 46-48, 47-47" },
      { titulo: "Resultado", valor: "Empate dividido" },
      { titulo: "Tercera pelea", valor: "Edgar, por KO" }
    ]
  },
  {
    puesto: 10, rojo: "Dustin Poirier", azul: "Max Holloway", titulo: "Poirier vs. Holloway II",
    evento: "UFC 236", fecha: "13 de abril de 2019", era: "moderna",
    recinto: "State Farm Arena", ciudad: "Atlanta",
    poster: "img/peleas/poirier-holloway.jpg", encuadre: "center 40%", // foto del abrazo al terminar (ufc.com)
    enJuego: "Título interino del peso ligero", resultado: "Gana Poirier por decisión unánime",
    historia: "Holloway, campeón del peso pluma, subió de peso para la revancha. Cinco asaltos de intercambios brutales y Poirier llorando con el cinturón. Fue la misma noche que Adesanya vs. Gastelum.",
    detalle: [
      "Poirier y Holloway ya se habían enfrentado en 2012, cuando los dos empezaban, y ganó Poirier. Siete años después, Holloway era el campeón del peso pluma y subió de peso para pelear por el cinturón interino del ligero.",
      "Fueron cinco asaltos de intercambios brutales en el centro del octágono. Holloway acabó con un corte en la frente y Poirier aguantó su ritmo hasta el final.",
      "Poirier ganó por decisión unánime y lloró al recibir el cinturón. Fue la misma noche que Adesanya contra Gastelum."
    ],
    datos: [
      { titulo: "Tarjetas", valor: "49-46 (×3)" },
      { titulo: "Primera pelea", valor: "Poirier (2012)" },
      { titulo: "Título", valor: "Interino ligero" }
    ]
  }
];

// Elementos del HTML que uso. querySelectorAll devuelve todos los botones
const listaPodio = document.getElementById("lista-podio");
const lista = document.getElementById("lista-peleas");
const bloquePodio = document.getElementById("bloque-podio");
const bloqueResto = document.getElementById("bloque-resto");
const contador = document.getElementById("contador-peleas");
const botonesFiltro = document.querySelectorAll(".boton-filtro");

/* pintarPeleas(era): pinta las peleas de esa época ("todas" = sin filtro).
   filter se queda con las que tocan y sort las ordena por puesto.
   replaceChildren vacía la lista y mete las tarjetas nuevas de golpe. */
function pintarPeleas(era) {
  const elegidas = PELEAS
    .filter(pelea => era === "todas" || pelea.era === era)
    .sort((a, b) => a.puesto - b.puesto);
  const podio = elegidas.filter(pelea => pelea.puesto <= 3);
  const resto = elegidas.filter(pelea => pelea.puesto > 3);

  // Podio: la foto va una vez a la izquierda y otra a la derecha.
  // animationDelay hace que las tarjetas aparezcan una detrás de otra
  listaPodio.replaceChildren(...podio.map((pelea, posicion) => {
    const tarjeta = crearTarjetaPodio(pelea, posicion % 2 === 1);
    tarjeta.style.animationDelay = posicion * 80 + "ms";
    return tarjeta;
  }));

  // Para que no queden huecos: si quitando la primera salen filas de 3
  // (7 = 1 + 6), la primera va destacada a todo el ancho
  const destacar = resto.length >= 4 && (resto.length - 1) % 3 === 0;

  // Con un filtro salen pocas, así que las pongo todas en grande
  const enGrande = era !== "todas";

  lista.replaceChildren(...resto.map((pelea, posicion) => {
    const tarjeta = enGrande
      ? crearTarjetaPodio(pelea, (podio.length + posicion) % 2 === 1)
      : crearTarjetaPelea(pelea, destacar && posicion === 0);
    tarjeta.style.animationDelay = posicion * 50 + "ms";
    return tarjeta;
  }));
  // dataset escribe data-columnas, y el CSS elige la rejilla con él
  lista.dataset.columnas = enGrande ? "grande" : destacar ? 3 : columnasPara(resto.length);

  // hidden oculta un bloque si se queda vacío; textContent pone el contador
  bloquePodio.hidden = podio.length === 0;
  bloqueResto.hidden = resto.length === 0;

  contador.textContent = (elegidas.length === 1 ? "1 pelea" : elegidas.length + " peleas") +
    (era === "todas" ? "" : " de " + ERAS[era].toLowerCase());

  // Marco el botón activo: classList.toggle pone o quita la clase y
  // aria-pressed le dice al lector de pantalla cuál está pulsado
  botonesFiltro.forEach(boton => {
    const activo = boton.dataset.era === era;
    boton.classList.toggle("activo", activo);
    boton.setAttribute("aria-pressed", activo);
  });
}

/* crearCartel(pelea): la foto de la pelea o, si no tiene, un cartel
   dibujado con el puesto y los apellidos en rojo y azul (las esquinas).
   Lleva aria-hidden porque es decoración: el texto ya lo dice todo. */
function crearCartel(pelea) {
  // Con foto, style.objectPosition elige qué parte se ve
  if (pelea.poster) {
    const imagen = crearImagen(pelea, "pelea-cartel con-poster");
    if (pelea.encuadre) imagen.style.objectPosition = pelea.encuadre;
    return imagen;
  }

  const cartel = document.createElement("div");
  cartel.className = "pelea-cartel";
  cartel.setAttribute("aria-hidden", "true");

  // Apellido = última palabra (split la parte y slice(-1) coge la última).
  // Con la desestructuración [rojo, azul] saco los dos de una vez
  const apellido = nombre => nombre.split(" ").slice(-1)[0];
  const [rojo, azul] = pelea.cortos || [apellido(pelea.rojo), apellido(pelea.azul)];
  cartel.append(
    crearTexto("span", "#" + pelea.puesto, "cartel-puesto"),
    crearTexto("span", rojo, "cartel-nombre rojo"),
    crearTexto("span", "vs", "cartel-vs"),
    crearTexto("span", azul, "cartel-nombre azul")
  );
  return cartel;
}

/* crearImagen(pelea, clase): el <img> de la pelea.
   alt vacío porque es decorativa (los nombres ya están escritos).
   width y height reservan el hueco para que la página no salte al cargar. */
function crearImagen(pelea, clase) {
  const imagen = document.createElement("img");
  imagen.className = clase;
  imagen.src = pelea.poster;
  imagen.alt = "";
  imagen.width = 700;
  imagen.height = 1000;
  // La del número 1 se ve nada más entrar: fetchPriority "high" la carga
  // antes. Las demás llevan loading "lazy" y cargan al acercarme a ellas
  if (pelea.puesto === 1) imagen.fetchPriority = "high";
  else imagen.loading = "lazy";
  return imagen;
}

// crearCabecera(pelea): la fecha y la época en una fila (append mete varios hijos)
function crearCabecera(pelea) {
  const cabecera = document.createElement("div");
  cabecera.className = "pelea-cabecera";
  cabecera.append(
    crearTexto("span", pelea.fecha, "pelea-fecha"),
    crearTexto("span", ERAS[pelea.era], "pelea-era")
  );
  return cabecera;
}

/* crearLugar(pelea): "UFC 189 · MGM Grand Garden Arena, Las Vegas".
   Si la arena está en arenas.html, su nombre es un <a> con #ancla que
   lleva directo a su tarjeta. */
function crearLugar(pelea) {
  const lugar = crearTexto("p", pelea.evento + " · ", "pelea-lugar");
  if (pelea.ancla) {
    const enlace = crearTexto("a", pelea.recinto, "");
    enlace.href = "arenas.html#" + pelea.ancla;
    enlace.title = "Ver " + pelea.recinto + " en Arenas míticas";
    lugar.append(enlace);
  } else {
    lugar.append(pelea.recinto);
  }
  lugar.append(", " + pelea.ciudad);
  return lugar;
}

/* crearTarjetaPelea(pelea, destacada): tarjeta pequeña de la rejilla.
   Un <li> con la foto y un div con el texto (así la destacada puede
   poner la foto a un lado y el texto al otro). */
function crearTarjetaPelea(pelea, destacada) {
  const tarjeta = document.createElement("li");
  tarjeta.className = "pelea" + (destacada ? " destacada" : "");

  const texto = document.createElement("div");
  texto.className = "pelea-texto";
  texto.append(
    crearCabecera(pelea),
    crearTitulo(pelea),
    crearLugar(pelea),
    crearTexto("p", pelea.enJuego, "pelea-en-juego"),
    crearTexto("p", pelea.resultado, "pelea-resultado"),
    crearTexto("p", pelea.historia, "pelea-historia")
  );

  tarjeta.append(crearCartel(pelea), texto);
  return tarjeta;
}

/* crearTitulo(pelea): el <h4>. "Puesto 4: " va con la clase solo-lectores:
   no se ve, pero el lector de pantalla lo lee. */
function crearTitulo(pelea) {
  const titulo = crearTexto("h4", "", "pelea-titulo");
  titulo.append(
    crearTexto("span", "Puesto " + pelea.puesto + ": ", "solo-lectores"),
    pelea.titulo
  );
  return titulo;
}

/* crearTarjetaPodio(pelea, invertida): tarjeta grande a todo el ancho.
   La clase puesto-1/2/3 le da color oro, plata o bronce; las del 4 al 10
   van con "sin-medalla". "invertida" pone la foto a la derecha. */
function crearTarjetaPodio(pelea, invertida) {
  const enPodio = pelea.puesto <= 3;
  const tarjeta = document.createElement("li");
  tarjeta.className = "pelea podio " + (enPodio ? "puesto-" + pelea.puesto : "sin-medalla") +
    (invertida ? " invertida" : "");

  const medallas = { 1: "Oro", 2: "Plata", 3: "Bronce" };

  const texto = document.createElement("div");
  texto.className = "podio-texto";

  const detalle = document.createElement("div");
  detalle.className = "iconica-detalle";
  (pelea.detalle || [pelea.historia]).forEach(parrafo => detalle.append(crearTexto("p", parrafo, "")));

  if (enPodio) {
    texto.append(crearTexto("p", "★ " + medallas[pelea.puesto] + " · Puesto " + pelea.puesto, "podio-sello"));
  }
  texto.append(
    crearCabecera(pelea),
    crearTitulo(pelea),
    crearLugar(pelea),
    crearTexto("p", pelea.enJuego, "pelea-en-juego"),
    crearTexto("p", pelea.resultado, "pelea-resultado"),
    detalle
  );

  // Tres datos clave en una lista de definición: <dl> con <dt> y <dd>
  if (pelea.datos) {
    const datos = document.createElement("dl");
    datos.className = "iconica-datos";
    pelea.datos.forEach(dato => {
      const casilla = document.createElement("div");
      casilla.append(crearTexto("dt", dato.titulo, ""), crearTexto("dd", dato.valor, ""));
      datos.append(casilla);
    });
    texto.append(datos);
  }

  // En grande la foto se recorta más: encuadreGrande evita cortar a nadie
  const cartel = crearCartel(pelea);
  if (pelea.encuadreGrande) cartel.style.objectPosition = pelea.encuadreGrande;

  tarjeta.append(cartel, texto);
  return tarjeta;
}

// addEventListener("click"): cada botón repinta el top y guarda la época
// con localStorage.setItem (se queda aunque cierre el navegador)
botonesFiltro.forEach(boton => {
  boton.addEventListener("click", () => {
    pintarPeleas(boton.dataset.era);
    localStorage.setItem(CLAVE_ERA, boton.dataset.era);
  });
});

// Al cargar leo la época guardada; "in ERAS" comprueba que es válida
const eraGuardada = localStorage.getItem(CLAVE_ERA);
pintarPeleas(eraGuardada in ERAS ? eraGuardada : "todas");
