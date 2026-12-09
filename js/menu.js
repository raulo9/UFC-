/* js/menu.js — Menú hamburguesa para móvil y tablet (menos de 800 px)
   - Al cargar pongo la clase "con-menu". El CSS solo esconde los enlaces si
     existe, así que si el JS fallara el menú seguiría visible.
   - El botón cambia aria-expanded ("true"/"false"). El CSS lo usa para
     abrir el menú y hacer la X, y el lector de pantalla dice si está abierto.
   - Se cierra con Escape, al pulsar fuera, al elegir un enlace o al pasar a
     escritorio.
   Hecho con ayuda de una IA (Claude) y revisado por mí. */

"use strict";

const navegacion = document.querySelector(".navegacion");
const botonMenu = document.querySelector(".boton-menu");
const menu = document.getElementById("menu-principal");

// matchMedia me avisa cuando la pantalla cruza los 800 px (igual que el CSS)
const ESCRITORIO = window.matchMedia("(min-width: 800px)");

// Abro o cierro el menú y cambio el texto del botón para el lector de pantalla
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

  // Escape lo cierra y devuelvo el foco al botón para no perderse con el teclado
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menuAbierto()) {
      cambiarMenu(false);
      botonMenu.focus();
    }
  });

  // Clic fuera de la barra: contains() mira si el clic fue dentro de ella
  document.addEventListener("click", (evento) => {
    if (menuAbierto() && !navegacion.contains(evento.target)) cambiarMenu(false);
  });

  // Al elegir un enlace lo cierro. closest("a") mira si se pulsó un enlace
  menu.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) cambiarMenu(false);
  });

  // Si se gira la tablet o se ensancha la ventana, lo cierro
  ESCRITORIO.addEventListener("change", () => cambiarMenu(false));
}
