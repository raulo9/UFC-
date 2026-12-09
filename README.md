# Cartelera UFC

Web sobre la UFC hecha con **HTML, CSS y JavaScript puro**, sin librerías ni frameworks. Busca luchadores con datos en directo de una API, colecciona cromos del Hall of Fame y repasa las mejores peleas y las arenas más míticas de la historia.

**🔗 Web en directo: [raulo9.github.io/web-ufc-cartelera](https://raulo9.github.io/web-ufc-cartelera/)**

Proyecto de la asignatura de **Diseño de Interfaces Web** (2.º DAW).

![Portada de la web](capturas/portada.jpg)

## Páginas

| Página | Qué hay |
|---|---|
| **[Luchadores](https://raulo9.github.io/web-ufc-cartelera/)** (`index.html`) | Buscador por nombre y por división, con datos en directo de la API: ranking de cada división, ficha y récord de cada luchador, paginación y búsquedas recientes. |
| **[Hall of Fame](https://raulo9.github.io/web-ufc-cartelera/leyendas.html)** (`leyendas.html`) | 44 cromos coleccionables de leyendas retiradas y estrellas en activo. Al girarlos piden el récord a la API y lo guardan en `localStorage`. |
| **[Peleas](https://raulo9.github.io/web-ufc-cartelera/peleas.html)** (`peleas.html`) | Top 10 de las mejores peleas de la historia: podio con la historia completa y filtro por épocas. |
| **[Arenas](https://raulo9.github.io/web-ufc-cartelera/arenas.html)** (`arenas.html`) | 13 recintos históricos de la UFC en orden cronológico, filtrables por tipo, y el Bernabéu como posible sede en España. |
| **[Diseño](https://raulo9.github.io/web-ufc-cartelera/diseno.html)** (`diseno.html`) | Documento de diseño: la API y sus endpoints, decisiones de la interfaz, accesibilidad y los problemas que encontré y cómo los resolví. |

![Hall of Fame](capturas/hall-of-fame.jpg)

## Lo técnico

- **API:** [API-Sports MMA](https://api-sports.io/documentation/mma/v1) con `fetch` y `async/await`. Compruebo `respuesta.ok` y también el campo `errors` del JSON, porque esta API devuelve algunos errores con código 200. Todo va dentro de `try/catch`, con mensajes de carga y de error para el usuario.
- **DOM:** todo el contenido dinámico se crea con `createElement` y `textContent`, nunca con `innerHTML`.
- **Pocas peticiones:** el plan gratuito permite 100 al día. La paginación trabaja con los datos ya descargados y el récord de los cromos se guarda en `localStorage`.
- **Scripts** cargados con `defer`, en modo estricto y comentados.
- **Responsive, mobile first:** probado a 360, 768 y 1280 px, sin scroll horizontal. En móvil y tablet hay un menú hamburguesa.
- **Accesibilidad:** HTML semántico, `alt` en todas las imágenes, foco visible, `aria-live` en los mensajes, `aria-expanded` en el menú, `aria-pressed` en los filtros y respeto a «reducir movimiento».
- **Validación:** los 5 HTML y el CSS pasan los validadores del W3C sin errores.

<img src="capturas/movil.jpg" alt="La portada en un móvil" width="260">

## Estructura

```
├── index.html, leyendas.html, peleas.html, arenas.html, diseno.html
├── css/estilos.css      Hoja común de toda la web
├── js/
│   ├── api.js           Petición a la API y control de errores
│   ├── main.js          Buscador (index)
│   ├── leyendas.js      Cromos del Hall of Fame
│   ├── peleas.js        Top 10 de peleas
│   ├── arenas.js        Arenas míticas
│   ├── menu.js          Menú hamburguesa
│   └── easter-egg.js    Una sorpresa: escribe «king» con el teclado
├── img/                 Logo, fondo, banderas y fotos (cada carpeta tiene un LEEME.txt con su origen)
├── capturas/            Imágenes de este README
└── audio/
```

## Verlo en local

No hace falta instalar nada: abre `index.html` en el navegador o usa la extensión Live Server de VS Code.

> La clave de la API va en `js/api.js` y es visible, como en cualquier web estática sin servidor. Si la web se queda sin las 100 peticiones del día, el buscador muestra un aviso y vuelve a funcionar al día siguiente.

## Créditos y aviso

- Datos de luchadores: [API-Sports](https://api-sports.io/). Datos de peleas y arenas: ufc.com, Guinness World Records y prensa deportiva.
- Fotos: ufc.com (Zuffa LLC / Getty Images). Logo y marca UFC: Zuffa LLC.
- **Proyecto de clase sin ánimo de lucro y sin relación con la UFC.** El material de la UFC se usa solo con fines educativos.
- Parte del código está escrito con ayuda de una IA (Claude) y revisado por mí. Está indicado en los comentarios de cada archivo.

## Autor

**Raúl Oliva García** · [LinkedIn](https://www.linkedin.com/in/raul-oliva-garc%C3%ADa/) · [Portfolio](https://raulo9.github.io/) · [GitHub](https://github.com/raulo9)
