/* js/menu.js — Menú hamburguesa para móvil y tablet (todas las páginas)
   ------------------------------------------------------------------
   En pantallas de menos de 800 px los cinco enlaces no caben en la barra,
   así que se esconden detrás de un botón de tres rayas que los despliega.

   Cómo funciona:
     1. Al cargar, añado la clase "con-menu" a la navegación. El CSS solo
        esconde los enlaces si existe esa clase: si el JS fallara, los enlaces
        seguirían visibles en la barra (no se queda nadie sin menú).
     2. El botón cambia aria-expanded entre "true" y "false". El CSS mira ese
        atributo para desplegar el menú y convertir las rayas en una X, y el
        lector de pantalla anuncia si está abierto o cerrado.
     3. El menú se cierra con Escape (y el foco vuelve al botón), al pulsar
        fuera, al elegir un enlace o al ensanchar la ventana a escritorio.
   Código escrito con ayuda de una IA (Claude) y revisado por mí.
   ------------------------------------------------------------------ */

"use strict";

const navegacion = document.querySelector(".navegacion");
const botonMenu = document.querySelector(".boton-menu");
const menu = document.getElementById("menu-principal");

// Ancho a partir del cual vuelven los enlaces en fila (igual que en el CSS)
const ESCRITORIO = window.matchMedia("(min-width: 800px)");

/* Abre o cierra el menú. Actualiza aria-expanded y el texto del botón
   para que el lector de pantalla diga lo que va a hacer */
function cambiarMenu(abrir) {
  botonMenu.setAttribute("aria-expanded", String(abrir));
  botonMenu.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
}

function menuAbierto() {
  return botonMenu.getAttribute("aria-expanded") === "true";
}

if (navegacion && botonMenu && menu) {
  navegacion.classList.add("con-menu");

  botonMenu.addEventListener("click", () => cambiarMenu(!menuAbierto()));

  // Escape cierra y devuelve el foco al botón (para no perderse con teclado)
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuAbierto()) {
      cambiarMenu(false);
      botonMenu.focus();
    }
  });

  // Un clic fuera de la barra cierra el menú
  document.addEventListener("click", (evento) => {
    if (menuAbierto() && !navegacion.contains(evento.target)) cambiarMenu(false);
  });

  // Al elegir un enlace se cierra (útil si el enlace es de la misma página)
  menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) cambiarMenu(false);
  });

  // Si se gira la tablet o se ensancha la ventana, el menú no se queda abierto
  ESCRITORIO.addEventListener("change", () => cambiarMenu(false));
}
