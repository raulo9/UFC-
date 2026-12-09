/* js/leyendas.js — Hall of Fame: cromos coleccionables (leyendas.html)
   ------------------------------------------------------------------
   Usa de js/api.js: pedirApi, textoDeError, crearTexto, IMAGEN_SIN_FOTO,
   GUARDIAS_ES y las funciones convertirAltura / convertirPeso / convertirAlcance.

   Qué viene de dónde:
     - La parte delantera (foto, época, logro) la he preparado yo: la API no
       tiene títulos ni historia de los luchadores.
     - El reverso SÍ viene de la API y se pide al dar la vuelta al cromo:
         · /fighters?id=X          → altura, peso, alcance y guardia
         · /fighters/records?id=X  → victorias, derrotas, KO y sumisiones
       Las dos peticiones salen a la vez con Promise.all. No se piden al cargar
       la página porque con 44 cromos serían 88 peticiones y el plan gratuito
       solo deja 10 por minuto y 100 al día. Lo que llega se guarda en
       localStorage para no volver a pedirlo.
   Código escrito con ayuda de una IA (Claude) y revisado por mí.
   ------------------------------------------------------------------ */

"use strict";

/* Nombre de cada categoría de peso, tal como sale en la etiqueta del cromo */
const PESOS = {
  libre:      { texto: "Peso libre" },
  pesado:     { texto: "Peso pesado" },
  semipesado: { texto: "Peso semipesado" },
  medio:      { texto: "Peso medio" },
  welter:     { texto: "Peso wélter" },
  ligero:     { texto: "Peso ligero" },
  pluma:      { texto: "Peso pluma" },
  gallo:      { texto: "Peso gallo" },
  mosca:      { texto: "Peso mosca" },
  paja:       { texto: "Peso paja" }
};

/* Banderas: nombre de cada país (para el texto alternativo) y archivo SVG en
   img/banderas/ (de flagcdn.com, dominio público). Uso imágenes y no emojis
   de banderas porque Windows no los dibuja: salen dos letras ("IE", "BR"). */
const PAISES = {
  us: "Estados Unidos", br: "Brasil", ca: "Canadá", "gb-eng": "Inglaterra",
  ru: "Rusia", cm: "Camerún", ie: "Irlanda", es: "España", au: "Australia",
  nz: "Nueva Zelanda", ae: "Emiratos Árabes Unidos", ng: "Nigeria",
  ge: "Georgia", cn: "China", kg: "Kirguistán"
};

/* País de cada luchador (por su id de la API): la bandera con la que sale en
   la UFC. Topuria pelea por España y Chimaev por los Emiratos. */
const BANDERAS = {
  916: "br", 920: "us", 1018: "us", 1066: "us", 1020: "us", 1096: "us",
  403: "us", 1479: "us", 69: "br", 1172: "ca", 43: "br", 532: "us",
  91: "us", 148: "br", 1810: "us", 1961: "us", 214: "us", 1535: "gb-eng",
  21: "us", 549: "us", 548: "us", 553: "ru", 164: "us", 255: "us",
  92: "cm", 691: "ie", 550: "us", 389: "br", 333: "ru", 855: "es",
  2436: "br", 361: "au", 256: "us", 47: "br", 70: "nz", 743: "ae",
  135: "ng", 290: "ge", 479: "us", 701: "gb-eng", 268: "ru", 142: "cn",
  380: "kg", 2672: "us"
};

/* Datos de cada cromo.
   - id: id del luchador en la API (lo busqué con /fighters?search=nombre).
   - peso: clave de PESOS (la categoría por la que más se le conoce).
   - foto: mi foto de acción, o null si no tengo (entonces se usa la de la API).
   - encuadre (opcional): qué parte de la foto se ve (object-position). Las
     fotos tienen proporciones distintas y el cromo siempre es 5:7, así que
     hay que decir dónde está el luchador para que no se corte. */
const COLECCION = [
  // ----- Retirados: el Hall of Fame -----
  {
    id: 916, nombre: "Royce Gracie", apodo: null, grupo: "leyenda", peso: "libre",
    foto: "img/hall-of-fame/royce-gracie.jpg", encuadre: "center top", era: "1993 – 2006",
    logro: "El pionero: ganó UFC 1, UFC 2 y UFC 4.",
    logros: ["Dio a conocer el jiu-jitsu brasileño al mundo.", "Entró en el Salón de la Fama de la UFC en 2003."]
  },
  {
    id: 920, nombre: "Ken Shamrock", apodo: "The World's Most Dangerous Man", grupo: "leyenda", peso: "pesado",
    foto: "img/hall-of-fame/shamrock.jpg", encuadre: "center", era: "1993 – 2006",
    logro: "Primer campeón del Superfight de la UFC (1995).",
    logros: ["Sus combates contra Royce Gracie hicieron famosa la UFC.", "Entró en el Salón de la Fama de la UFC en 2003."]
  },
  {
    id: 1018, nombre: "Randy Couture", apodo: "The Natural", grupo: "leyenda", peso: "pesado",
    foto: "img/hall-of-fame/randy.jpg", encuadre: "center 30%", era: "1997 – 2011",
    logro: "Campeón de peso pesado y de semipesado.",
    logros: ["Recuperó el título de peso pesado con 43 años.", "Entró en el Salón de la Fama de la UFC en 2006."]
  },
  {
    id: 1066, nombre: "Chuck Liddell", apodo: "Iceman", grupo: "leyenda", peso: "semipesado",
    foto: "img/hall-of-fame/chuck.jpg", encuadre: "center top", era: "1998 – 2010",
    logro: "Campeón de peso semipesado (2005 – 2007).",
    logros: ["Uno de los grandes noqueadores de su época.", "Entró en el Salón de la Fama de la UFC en 2009."]
  },
  {
    id: 1020, nombre: "Tito Ortiz", apodo: "The Huntington Beach Bad Boy", grupo: "leyenda", peso: "semipesado",
    foto: "img/hall-of-fame/titoortiz.jpg", encuadre: "center", era: "1997 – 2012",
    logro: "Campeón de peso semipesado (2000 – 2002).",
    logros: ["5 defensas del título.", "Entró en el Salón de la Fama de la UFC en 2012."]
  },
  {
    id: 1096, nombre: "Matt Hughes", apodo: null, grupo: "leyenda", peso: "welter",
    foto: "img/hall-of-fame/matt.jpg", encuadre: "center 25%", era: "1999 – 2011",
    logro: "Dos veces campeón de peso wélter.",
    logros: ["Ganó a Royce Gracie en 2006.", "Entró en el Salón de la Fama de la UFC en 2010."]
  },
  {
    id: 403, nombre: "BJ Penn", apodo: "The Prodigy", grupo: "leyenda", peso: "ligero",
    foto: "img/hall-of-fame/bj.jpg", encuadre: "center 12%", era: "2001 – 2019",
    logro: "Campeón de peso wélter y de peso ligero.",
    logros: ["Uno de los primeros en ganar títulos en dos categorías.", "Entró en el Salón de la Fama de la UFC en 2015."]
  },
  {
    id: 1479, nombre: "Forrest Griffin", apodo: null, grupo: "leyenda", peso: "semipesado",
    foto: "img/hall-of-fame/grifin.jpg", encuadre: "center top", era: "2005 – 2012",
    logro: "Campeón de peso semipesado (2008).",
    logros: ["Su pelea con Stephan Bonnar en 2005 hizo despegar la UFC.", "Entró en el Salón de la Fama de la UFC en 2013."]
  },
  {
    id: 69, nombre: "Anderson Silva", apodo: "The Spider", grupo: "leyenda", peso: "medio",
    foto: "img/hall-of-fame/silva.jpg", encuadre: "center", era: "2006 – 2020",
    logro: "Campeón de peso medio durante casi 7 años.",
    logros: ["16 victorias seguidas en la UFC.", "10 defensas del título de peso medio."]
  },
  {
    id: 1172, nombre: "Georges St-Pierre", apodo: "Rush", grupo: "leyenda", peso: "welter",
    foto: "img/hall-of-fame/gsp.jpg", encuadre: "center 15%", era: "2004 – 2017",
    logro: "Dos veces campeón de peso wélter.",
    logros: ["9 defensas seguidas del título de peso wélter.", "Volvió en 2017 y ganó el título de peso medio.", "Entró en el Salón de la Fama de la UFC en 2020."]
  },
  {
    id: 43, nombre: "José Aldo", apodo: "Junior", grupo: "leyenda", peso: "pluma",
    foto: "img/hall-of-fame/aldo.jpg", encuadre: "center 15%", era: "2011 – 2025",
    logro: "Primer campeón de peso pluma de la UFC.",
    logros: ["18 victorias seguidas entre 2005 y 2015.", "Famoso por sus patadas bajas.", "Se retiró de las MMA en 2025; ahora compite en grappling."]
  },
  {
    id: 532, nombre: "Frankie Edgar", apodo: "The Answer", grupo: "leyenda", peso: "ligero",
    foto: "img/hall-of-fame/edgar.jpg", encuadre: "center 10%", era: "2007 – 2022",
    logro: "Campeón de peso ligero (2010), ganando a BJ Penn.",
    logros: ["Compitió en tres categorías: ligero, pluma y gallo."]
  },
  {
    id: 91, nombre: "Cain Velasquez", apodo: null, grupo: "leyenda", peso: "pesado",
    foto: "img/hall-of-fame/cainvelazquez.jpg", encuadre: "25% center", era: "2008 – 2019",
    logro: "Dos veces campeón de peso pesado.",
    logros: ["Primer campeón de peso pesado de origen mexicano."]
  },
  {
    id: 148, nombre: "Junior dos Santos", apodo: "Cigano", grupo: "leyenda", peso: "pesado",
    foto: "img/hall-of-fame/dos-santos.jpg", encuadre: "45% center", era: "2008 – 2020",
    logro: "Campeón de peso pesado (2011).",
    logros: ["Ganó el título a Cain Velasquez en 64 segundos."]
  },
  {
    id: 1810, nombre: "Demetrious Johnson", apodo: "Mighty Mouse", grupo: "leyenda", peso: "mosca",
    foto: "img/hall-of-fame/dimitrius.jpg", encuadre: "center 20%", era: "2011 – 2018",
    logro: "Primer campeón de peso mosca de la UFC.",
    logros: ["Récord de 11 defensas seguidas del título."]
  },
  {
    id: 1961, nombre: "Ronda Rousey", apodo: "Rowdy", grupo: "leyenda", peso: "gallo",
    foto: "img/hall-of-fame/ronda.jpg", encuadre: "center top", era: "2012 – 2016",
    logro: "Primera campeona femenina de la UFC.",
    logros: ["Abrió la UFC a las mujeres.", "Primera mujer en el Salón de la Fama de la UFC (2018).", "En 2026 volvió una noche fuera de la UFC y ganó a Gina Carano en 17 segundos."]
  },
  {
    id: 214, nombre: "Jon Jones", apodo: "Bones", grupo: "leyenda", peso: "semipesado",
    foto: "img/hall-of-fame/jonjones.jpg", encuadre: "center 100%", era: "2008 – 2024",
    logro: "El campeón más joven de la historia de la UFC (23 años).",
    logros: ["Campeón de peso semipesado.", "Campeón de peso pesado en 2023.", "Se retiró en 2025 y, de forma definitiva, en 2026."]
  },
  {
    id: 1535, nombre: "Michael Bisping", apodo: "The Count", grupo: "leyenda", peso: "medio",
    foto: "img/hall-of-fame/bispin.jpg", encuadre: "center 35%", era: "2006 – 2017",
    logro: "Primer campeón británico de la UFC (2016).",
    logros: ["Ganó el título con poco más de dos semanas de aviso.", "Entró en el Salón de la Fama de la UFC en 2019."]
  },
  {
    id: 21, nombre: "Henry Cejudo", apodo: "Triple C", grupo: "leyenda", peso: "mosca",
    foto: "img/hall-of-fame/cejudo.jpg", encuadre: "center top", era: "2014 – 2025",
    logro: "Campeón olímpico y campeón de la UFC en dos categorías.",
    logros: ["Oro olímpico de lucha libre en 2008.", "Campeón de peso mosca y de peso gallo a la vez (2019).", "Se retiró por segunda vez en diciembre de 2025."]
  },
  {
    id: 549, nombre: "Daniel Cormier", apodo: "DC", grupo: "leyenda", peso: "semipesado",
    foto: "img/hall-of-fame/danielcormier.jpg", encuadre: "center top", era: "2013 – 2020",
    logro: "Campeón de semipesado y de peso pesado a la vez (2018).",
    logros: ["Fue luchador olímpico antes de pasar a las MMA.", "Entró en el Salón de la Fama de la UFC en 2022."]
  },
  {
    id: 548, nombre: "Stipe Miocic", apodo: null, grupo: "leyenda", peso: "pesado",
    foto: "img/hall-of-fame/stipe.jpg", encuadre: "center 70%", era: "2011 – 2024",
    logro: "Récord de defensas seguidas del título de peso pesado (3).",
    logros: ["Dos veces campeón de peso pesado.", "Compaginaba la UFC con su trabajo de bombero en Ohio."]
  },
  {
    id: 553, nombre: "Khabib Nurmagomedov", apodo: "The Eagle", grupo: "leyenda", peso: "ligero",
    foto: "img/hall-of-fame/khabib.jpg", encuadre: "center 25%", era: "2012 – 2020",
    logro: "Se retiró invicto: 29 victorias y 0 derrotas.",
    logros: ["Campeón de peso ligero (2018 – 2020).", "Ganó a Conor McGregor en 2018."]
  },
  {
    id: 164, nombre: "Jorge Masvidal", apodo: "Gamebred", grupo: "leyenda", peso: "welter",
    foto: "img/hall-of-fame/masvidal.jpg", encuadre: "center top", era: "2013 – 2023",
    logro: "El KO más rápido de la historia de la UFC: 5 segundos (2019).",
    logros: ["Ganó el primer cinturón BMF de la UFC ante Nate Diaz (2019).", "Retirado desde 2023, aunque habla de volver a la UFC."]
  },
  {
    id: 255, nombre: "Dustin Poirier", apodo: "The Diamond", grupo: "leyenda", peso: "ligero",
    foto: "img/hall-of-fame/poirier.jpg", encuadre: "center 80%", era: "2011 – 2025",
    logro: "Campeón interino de peso ligero (2019).",
    logros: ["Ganó dos veces a Conor McGregor (2021).", "Se retiró en 2025 tras su combate contra Max Holloway."]
  },

  // ----- En activo (diciembre de 2026) -----
  // "nota" explica qué le pasa en la API (por qué no sale en su categoría del buscador)
  {
    id: 92, nombre: "Francis Ngannou", apodo: "The Predator", grupo: "actual", peso: "pesado",
    foto: "img/hall-of-fame/ngannou.jpg", encuadre: "center 10%", era: "2015 – hoy · fuera de la UFC",
    logro: "Campeón de peso pesado (2021).",
    logros: ["Tiene uno de los golpes más fuertes jamás medidos.", "Salió de la UFC en 2023 sin haber perdido el título.", "En 2026 volvió a las MMA (MVP) con un KO a Philipe Lins."]
  },
  {
    id: 691, nombre: "Conor McGregor", apodo: "The Notorious", grupo: "actual", peso: "pluma",
    foto: "img/hall-of-fame/mcgregor.jpg", encuadre: "center 20%", era: "2013 – hoy",
    logro: "Primer campeón de dos categorías a la vez en la UFC.",
    logros: ["Ganó el título de peso pluma en 13 segundos (2015).", "Campeón de peso ligero en 2016 sin soltar el de pluma.", "Volvió en 2026 ante Max Holloway (UFC 329) y perdió por una lesión de rodilla."]
  },
  {
    id: 550, nombre: "Nate Diaz", apodo: null, grupo: "actual", peso: "welter",
    foto: "img/hall-of-fame/natediaz.jpg", encuadre: "center 30%", era: "2007 – hoy · fuera de la UFC",
    logro: "Ganó a Conor McGregor por sumisión en 2016.",
    logros: ["Ganador de The Ultimate Fighter 5 (2007).", "Uno de los luchadores más populares de la historia de la UFC.", "En 2026 volvió a las MMA (MVP) ante Mike Perry."]
  },
  {
    id: 389, nombre: "Amanda Nunes", apodo: "The Lioness", grupo: "actual", peso: "gallo",
    foto: "img/hall-of-fame/amandanunes.jpg", encuadre: "center 5%", era: "2013 – hoy",
    logro: "Campeona de peso gallo y pluma a la vez.",
    logros: ["Ganó a Ronda Rousey y a Cris Cyborg.", "Considerada la mejor luchadora de la historia.", "Volvió en 2026 tras tres años retirada y perdió ante Kayla Harrison (UFC 334)."]
  },
  {
    id: 333, nombre: "Islam Makhachev", apodo: null, grupo: "actual", peso: "welter",
    foto: "img/hall-of-fame/islam.jpg", encuadre: "center 85%", era: "Campeón de peso wélter",
    logro: "Campeón en dos categorías: ligero y wélter.",
    logros: ["Campeón de peso ligero (2022 – 2025).", "Subió a wélter y ganó también ese título."]
  },
  {
    id: 855, nombre: "Ilia Topuria", apodo: "El Matador", grupo: "actual", peso: "ligero",
    foto: "img/hall-of-fame/topuria.jpg", encuadre: "center 60%", era: "#1 del peso ligero",
    logro: "Campeón de peso pluma y de peso ligero.",
    logros: ["Ganó el título de peso pluma noqueando a Volkanovski (2024).", "Ganó el de peso ligero noqueando a Charles Oliveira (2025)."],
    nota: "La API lo tiene como peso pluma: por eso no sale en el ranking de peso ligero del buscador."
  },
  {
    id: 2436, nombre: "Alex Pereira", apodo: "Poatan", grupo: "actual", peso: "semipesado",
    foto: "img/hall-of-fame/poatan.jpg", encuadre: "center", era: "#4 del peso semipesado",
    logro: "Campeón de peso medio y de semipesado.",
    logros: ["Campeón de peso medio (2022) y de semipesado (2023).", "Antes fue campeón de kickboxing en Glory."]
  },
  {
    id: 361, nombre: "Alexander Volkanovski", apodo: "The Great", grupo: "actual", peso: "pluma",
    foto: "img/hall-of-fame/volkanovski.jpg", encuadre: "center top", era: "Campeón de peso pluma",
    logro: "Dos veces campeón de peso pluma.",
    logros: ["Ganó a Max Holloway en sus tres combates."]
  },
  {
    id: 256, nombre: "Max Holloway", apodo: "Blessed", grupo: "actual", peso: "ligero",
    foto: "img/hall-of-fame/holloway.jpg", encuadre: "center top", era: "#4 del peso ligero",
    logro: "Campeón de peso pluma (2016 – 2019).",
    logros: ["Ganó el cinturón BMF con un KO en el último segundo (2024).", "Récord de golpes conectados en un combate de la UFC."]
  },
  {
    id: 47, nombre: "Charles Oliveira", apodo: "Do Bronx", grupo: "actual", peso: "ligero",
    foto: "img/hall-of-fame/charles.jpg", encuadre: "center 40%", era: "#3 del peso ligero",
    logro: "Campeón de peso ligero (2021 – 2022).",
    logros: ["Récord de victorias por sumisión en la UFC.", "Récord de finalizaciones en la UFC."]
  },
  {
    id: 70, nombre: "Israel Adesanya", apodo: "The Last Stylebender", grupo: "actual", peso: "medio",
    foto: "img/hall-of-fame/adesanya.jpg", encuadre: "center", era: "#9 del peso medio",
    logro: "Dos veces campeón de peso medio.",
    logros: ["Llegó del kickboxing, igual que Alex Pereira, su gran rival."]
  },
  {
    id: 743, nombre: "Khamzat Chimaev", apodo: "Borz", grupo: "actual", peso: "medio",
    foto: "img/hall-of-fame/khanzat.jpg", encuadre: "center 30%", era: "#1 del peso medio",
    logro: "Ganó el título de peso medio en 2025.",
    logros: ["Ganó tres combates de la UFC en solo 66 días (2020)."],
    nota: "En la API no tiene categoría (category: null): no sale en ningún filtro."
  },
  {
    id: 135, nombre: "Kamaru Usman", apodo: "Nigerian Nightmare", grupo: "actual", peso: "welter",
    foto: "img/hall-of-fame/usman.jpg", encuadre: "center 10%", era: "#10 del peso wélter",
    logro: "Campeón de peso wélter (2019 – 2022).",
    logros: ["5 defensas del título."]
  },
  {
    id: 290, nombre: "Merab Dvalishvili", apodo: "The Machine", grupo: "actual", peso: "gallo",
    foto: "img/hall-of-fame/merab.jpg", encuadre: "center 10%", era: "#1 del peso gallo",
    logro: "Campeón de peso gallo (2024).",
    logros: ["Récord de derribos en la historia de la UFC."]
  },
  {
    id: 479, nombre: "Sean O'Malley", apodo: "Suga", grupo: "actual", peso: "gallo",
    foto: "img/hall-of-fame/omalley.jpg", encuadre: "center 20%", era: "#2 del peso gallo",
    logro: "Campeón de peso gallo (2023).",
    logros: ["Ganó el título noqueando a Aljamain Sterling."],
    nota: "La API escribe su nombre como «O&#x27;Malley» (con el código HTML del apóstrofo)."
  },
  {
    id: 701, nombre: "Tom Aspinall", apodo: null, grupo: "actual", peso: "pesado",
    foto: "img/hall-of-fame/aspinal.jpg", encuadre: "center top", era: "#1 del peso pesado",
    logro: "Campeón interino de peso pesado (2023).",
    logros: ["Ganó ese título en 69 segundos ante Sergei Pavlovich."]
  },
  {
    id: 268, nombre: "Alexander Volkov", apodo: "Drago", grupo: "actual", peso: "pesado",
    foto: "img/hall-of-fame/volkov.jpg", encuadre: "center", era: "#2 del peso pesado",
    logro: "Uno de los pesos pesados más altos de la UFC (2,01 m).",
    logros: ["Fue campeón de peso pesado de Bellator."],
    nota: "En la API no tiene categoría (category: null): no sale en ningún filtro."
  },
  {
    id: 142, nombre: "Zhang Weili", apodo: "Magnum", grupo: "actual", peso: "paja",
    foto: "img/hall-of-fame/weili.jpg", encuadre: "center top", era: "#1 del peso paja",
    logro: "Primera campeona china de la UFC (2019).",
    logros: ["Dos veces campeona de peso paja."],
    nota: "La API la tiene como peso mosca, aunque su ranking es en peso paja."
  },
  {
    id: 380, nombre: "Valentina Shevchenko", apodo: "Bullet", grupo: "actual", peso: "mosca",
    foto: "img/hall-of-fame/valentina.jpg", encuadre: "center top", era: "#1 del peso mosca",
    logro: "Dos veces campeona de peso mosca.",
    logros: ["Una de las campeonas con más defensas del título de la UFC."]
  },
  {
    id: 2672, nombre: "Kayla Harrison", apodo: null, grupo: "actual", peso: "gallo",
    foto: "img/hall-of-fame/kaila.jpg", encuadre: "48% 10%", era: "Campeona de peso gallo",
    logro: "Dos veces campeona olímpica de judo (2012 y 2016).",
    logros: ["Primera estadounidense con un oro olímpico en judo."]
  }
];

const CLAVE_FICHAS = "mma-fichas"; // estadísticas + récord ya descargados de la API
const fichas = leerStorage(CLAVE_FICHAS, {});

/* leerStorage(clave, valorPorDefecto)
   localStorage solo guarda texto: lo guardo como JSON y aquí lo convierto de
   vuelta. Si no hay nada o está corrupto, devuelvo el valor por defecto. */
function leerStorage(clave, valorPorDefecto) {
  try {
    return JSON.parse(localStorage.getItem(clave)) || valorPorDefecto;
  } catch {
    return valorPorDefecto;
  }
}

/* pintarColeccion()
   No pide nada a la API: crea los cromos a partir de COLECCION y los reparte
   en los dos álbumes. En la página salen primero los que están en activo y
   después los retirados, así que numero los cromos en ese mismo orden
   (Nº 01, Nº 02...), como en un álbum de verdad. */
function pintarColeccion() {
  const albumes = {
    leyenda: document.getElementById("cromos-leyendas"),
    actual: document.getElementById("cromos-actuales")
  };

  const enOrden = [
    ...COLECCION.filter(luchador => luchador.grupo === "actual"),
    ...COLECCION.filter(luchador => luchador.grupo === "leyenda")
  ];

  enOrden.forEach((luchador, posicion) => {
    const cromo = crearCromo(luchador, posicion + 1);
    cromo.style.animationDelay = (posicion % 8) * 60 + "ms";
    albumes[luchador.grupo].append(cromo);
  });
}

/* crearCromo(luchador, numero)
   Estructura: article.coleccionable > div.interior > las dos caras.
   El "interior" es lo que gira 180° al darle la vuelta.
   La cara que está de espaldas lleva "inert": no se llega a sus botones con
   el tabulador ni la lee el lector de pantalla. */
function crearCromo(luchador, numero) {
  const peso = PESOS[luchador.peso];

  const cromo = document.createElement("article");
  cromo.className = "coleccionable " + luchador.grupo;
  cromo.setAttribute("aria-label", "Cromo " + numero + ": " + luchador.nombre);

  const interior = document.createElement("div");
  interior.className = "interior";

  const delantera = crearDelantera(luchador, numero, peso);
  const trasera = crearTrasera(luchador);
  trasera.inert = true;

  /* Se gira SOLO con el botón del puño de cada cara.
     evento.detail es el número de clics: con el ratón vale 1 o más y con el
     teclado (Enter o espacio) vale 0. Lo uso para saber si hay que mover el
     foco al otro botón (solo hace falta con el teclado). */
  const girar = (evento) => girarCromo(cromo, delantera, trasera, luchador, evento.detail === 0);
  delantera.querySelector(".boton-girar").addEventListener("click", girar);
  trasera.querySelector(".boton-girar").addEventListener("click", girar);

  interior.append(delantera, trasera);
  cromo.append(interior);
  return cromo;
}

/* crearDelantera(luchador, numero, peso)
   Esquema clásico de cromo, de arriba abajo:
     1. Cabecera: número y rareza.
     2. Ventana con la foto (nada se pone encima de la foto).
     3. Nombre, apodo y época.
     4. Logro y, abajo, la categoría con el botón de girar. */
function crearDelantera(luchador, numero, peso) {
  const cara = document.createElement("div");
  cara.className = "cara cara-delantera";

  // 1. Cabecera
  const cabecera = document.createElement("div");
  cabecera.className = "carta-cabecera";
  cabecera.append(
    crearTexto("span", "Nº " + String(numero).padStart(2, "0"), "cromo-numero"),
    crearTexto("span", luchador.grupo === "leyenda" ? "★ Hall of Fame" : "● En activo", "rareza")
  );

  // 2. Ventana de la foto
  const ventana = document.createElement("div");
  ventana.className = "ventana";
  ventana.append(crearArte(luchador, ventana, numero));

  // 3. Nombre con la bandera de su país a la derecha (los nombres largos van
  //    más pequeños para que siempre quepan en una línea)
  const nombre = document.createElement("h3");
  nombre.className = "carta-nombre";
  if (luchador.nombre.length > 16) nombre.classList.add("largo");
  nombre.append(crearTexto("span", luchador.nombre, "carta-nombre-texto"));
  const bandera = crearBandera(BANDERAS[luchador.id]);
  if (bandera) nombre.append(bandera);
  const subtitulo = crearTexto("p", (luchador.apodo ? "«" + luchador.apodo + "» · " : "") + luchador.era, "carta-subtitulo");

  // 4. Logro y pie (categoría + botón de girar)
  const pie = crearPie(
    crearTexto("span", peso.texto, "cromo-tipo"),
    "Dar la vuelta y ver las estadísticas de " + luchador.nombre,
    "¡Golpea!"
  );

  cara.append(
    cabecera,
    ventana,
    nombre,
    subtitulo,
    crearTexto("p", luchador.logro, "cromo-logro"),
    pie
  );
  return cara;
}

/* crearPie(izquierda, textoBoton, rotulo)
   Fila de abajo del cromo: un texto a la izquierda y, a la derecha, el botón
   del puño para girar el cromo "de un golpe". El puño es decorativo
   (aria-hidden): lo que lee el lector de pantalla es el aria-label. */
function crearPie(izquierda, textoBoton, rotulo) {
  const pie = document.createElement("div");
  pie.className = "carta-pie";

  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "boton-girar";
  boton.setAttribute("aria-label", textoBoton);
  const puno = document.createElement("img");
  puno.src = "img/puno.png";
  puno.alt = ""; // decorativa: el botón ya tiene su aria-label
  puno.className = "puno";
  puno.width = 397;
  puno.height = 326;
  boton.append(puno, crearTexto("span", rotulo, "rotulo"));

  pie.append(izquierda, boton);
  return pie;
}

/* crearTrasera(luchador)
   El reverso tiene SIEMPRE las mismas casillas en el mismo sitio (altura,
   peso, alcance, guardia, récord), aunque falte algún dato: así todos los
   cromos miden igual y nada se mueve cuando llegan los datos de la API.
   Mientras cargan, cada casilla enseña "…". */
function crearTrasera(luchador) {
  const cara = document.createElement("div");
  cara.className = "cara cara-trasera";

  const titulo = crearTexto("h3", luchador.nombre, "reverso-titulo");

  // Casillas de la API (se rellenan en pintarFicha)
  const stats = document.createElement("dl");
  stats.className = "reverso-stats";
  ["Altura", "Peso", "Alcance", "Guardia"].forEach(etiqueta => {
    const casilla = document.createElement("div");
    casilla.append(crearTexto("dt", etiqueta, ""), crearTexto("dd", "…", ""));
    casilla.dataset.dato = etiqueta;
    stats.append(casilla);
  });

  const record = document.createElement("div");
  record.className = "reverso-record";
  record.append(
    crearTexto("p", "…", "record-grande"),
    crearTexto("p", "Victorias – Derrotas – Empates", "record-leyenda"),
    crearTexto("p", "", "record-detalle")
  );

  // Mensaje de estado del reverso (cargando / error), anunciado por aria-live
  const estado = crearTexto("p", "", "reverso-estado");
  estado.setAttribute("aria-live", "polite");

  const lista = document.createElement("ul");
  lista.className = "logros";
  luchador.logros.forEach(texto => lista.append(crearTexto("li", texto, "")));

  const cuerpo = document.createElement("div");
  cuerpo.className = "reverso-cuerpo";
  cuerpo.append(stats, record, estado, lista);
  if (luchador.nota) cuerpo.append(crearTexto("p", luchador.nota, "reverso-nota"));

  const pie = crearPie(
    crearTexto("span", "Datos: API-Sports", "pie-pista"),
    "Volver a la cara delantera de " + luchador.nombre,
    "Volver"
  );

  cara.append(titulo, cuerpo, pie);
  return cara;
}

/* crearBandera(codigo)
   Devuelve la bandera pequeña que va a la derecha del nombre, o null si el
   luchador no tiene país asignado. El texto alternativo es el nombre del país,
   así el lector de pantalla dice "Conor McGregor, Irlanda". Si el SVG no
   carga, se quita la imagen para que no quede un icono roto. */
function crearBandera(codigo) {
  if (!codigo || !PAISES[codigo]) return null;
  const bandera = document.createElement("img");
  bandera.className = "bandera";
  bandera.src = "img/banderas/" + codigo + ".svg";
  bandera.alt = PAISES[codigo];
  bandera.title = PAISES[codigo];
  bandera.width = 21;
  bandera.height = 14;
  bandera.addEventListener("error", () => bandera.remove());
  return bandera;
}

/* crearArte(luchador, ventana, numero)
   Los 8 primeros cromos (las dos primeras filas) se cargan enseguida: son
   los que se ven al abrir la página. El resto, con lazy loading.
   Prueba varias fuentes en orden: mi foto, la de la API y la silueta. Cada
   vez que una falla (evento "error"), paso a la siguiente.
   Si acaba cargando la de la API (foto de carné con fondo blanco), marco la
   ventana con la clase "carne" para que el CSS la muestre entera. */
function crearArte(luchador, ventana, numero) {
  const fuentes = [
    luchador.foto,
    "https://media.api-sports.io/mma/fighters/" + luchador.id + ".png",
    IMAGEN_SIN_FOTO
  ].filter(Boolean);

  let intento = 0;
  const foto = document.createElement("img");
  foto.className = "cromo-arte";
  foto.alt = luchador.nombre;
  foto.width = 260;
  foto.height = 230;
  if (numero > 8) foto.loading = "lazy";
  if (luchador.encuadre) foto.style.objectPosition = luchador.encuadre;

  foto.addEventListener("load", () => {
    const esPropia = Boolean(luchador.foto) && intento === 0;
    ventana.classList.toggle("carne", !esPropia);
  });
  foto.addEventListener("error", () => {
    intento++;
    if (intento < fuentes.length) foto.src = fuentes[intento];
  });

  foto.src = fuentes[0];
  return foto;
}

/* girarCromo(...)
   Primero el "golpe": la clase "golpe" lanza en el CSS el puñetazo del puño
   y una sacudida del cromo. Un instante después (RETRASO_GOLPE) se pone o
   quita la clase "girado" y el CSS da la vuelta al cromo (rotateY 180°), así
   parece que es el golpe lo que lo hace girar.
   Si el usuario prefiere menos movimiento, no hay golpe y gira al momento.
   Cambia qué cara es "inert" y, si se usó el teclado, lleva el foco al
   botón de la cara visible.
   La primera vez que se ve el reverso pide los datos a la API. */
const RETRASO_GOLPE = 170;  // ms entre el puñetazo y el giro
const DURACION_GOLPE = 450; // ms que dura la animación del golpe
const menosMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

function girarCromo(cromo, delantera, trasera, luchador, conTeclado) {
  if (menosMovimiento.matches) {
    darLaVuelta(cromo, delantera, trasera, luchador, conTeclado);
    return;
  }
  if (cromo.classList.contains("golpe")) return; // ya está girando: ignoro el doble clic

  cromo.classList.add("golpe");
  setTimeout(() => darLaVuelta(cromo, delantera, trasera, luchador, conTeclado), RETRASO_GOLPE);
  setTimeout(() => cromo.classList.remove("golpe"), DURACION_GOLPE);
}

function darLaVuelta(cromo, delantera, trasera, luchador, conTeclado) {
  const mostrandoReverso = cromo.classList.toggle("girado");
  delantera.inert = mostrandoReverso;
  trasera.inert = !mostrandoReverso;
  // Con el teclado, el foco pasa al botón de la cara que se ve ahora (el
  // otro botón queda "inert" y se perdería). Con el ratón no hace falta.
  if (conTeclado) (mostrandoReverso ? trasera : delantera).querySelector(".boton-girar").focus();

  if (mostrandoReverso && !trasera.dataset.cargado) {
    cargarFicha(luchador, trasera);
  }
}

/* cargarFicha(luchador, trasera)
   Endpoints (en paralelo con Promise.all, porque no dependen uno del otro):
     GET /fighters?id=X          → response[0]: height, weight, reach, stance
     GET /fighters/records?id=X  → response[0]: total.win/loss/draw, ko.win, sub.win
   Antes miro si ya lo tengo en localStorage de otra visita. Si algo falla
   (por ejemplo, más de 10 peticiones en un minuto), lo digo en el reverso y
   no lo marco como cargado: al girarlo otra vez se vuelve a intentar. */
async function cargarFicha(luchador, trasera) {
  const estado = trasera.querySelector(".reverso-estado");

  if (fichas[luchador.id]) {
    pintarFicha(fichas[luchador.id], trasera);
    return;
  }

  estado.textContent = "Cargando estadísticas…";
  estado.classList.remove("error");

  try {
    const [[ficha], [record]] = await Promise.all([
      pedirApi("fighters", { id: luchador.id }),
      pedirApi("fighters/records", { id: luchador.id })
    ]);

    // Guardo solo lo que muestro, ya convertido, no la respuesta entera
    fichas[luchador.id] = {
      altura: ficha ? convertirAltura(ficha.height) : null,
      peso: ficha ? convertirPeso(ficha.weight) : null,
      alcance: ficha ? convertirAlcance(ficha.reach) : null,
      guardia: ficha ? (GUARDIAS_ES[ficha.stance] || ficha.stance) : null,
      record: record ? {
        victorias: record.total.win, derrotas: record.total.loss, empates: record.total.draw,
        ko: record.ko.win, sumision: record.sub.win
      } : null
    };
    localStorage.setItem(CLAVE_FICHAS, JSON.stringify(fichas));
    pintarFicha(fichas[luchador.id], trasera);
  } catch (error) {
    console.warn("Error al cargar la ficha:", error);
    estado.textContent = textoDeError(error) + " Gira el cromo otra vez para reintentar.";
    estado.classList.add("error");
  }
}

/* pintarFicha(datos, trasera)
   Rellena las casillas que ya existían en el reverso (no crea ni quita
   ninguna, para que el cromo no cambie de tamaño). Si un dato no está en la
   API pongo "—". */
function pintarFicha(datos, trasera) {
  const valores = { Altura: datos.altura, Peso: datos.peso, Alcance: datos.alcance, Guardia: datos.guardia };
  trasera.querySelectorAll(".reverso-stats > div").forEach(casilla => {
    casilla.querySelector("dd").textContent = valores[casilla.dataset.dato] || "—";
  });

  const grande = trasera.querySelector(".record-grande");
  const detalle = trasera.querySelector(".record-detalle");
  if (datos.record) {
    const r = datos.record;
    grande.textContent = r.victorias + " – " + r.derrotas + " – " + r.empates;
    detalle.textContent = r.ko + " por KO · " + r.sumision + " por sumisión";
  } else {
    grande.textContent = "—";
    detalle.textContent = "La API no tiene su récord";
  }

  trasera.querySelector(".reverso-estado").textContent = "";
  trasera.dataset.cargado = "si";
}

pintarColeccion();
