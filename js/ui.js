/* =========================================================
   ui.js · Controles de interfaz
   - Menú colapsable (móvil)
   - Indicador de sección activa en la navegación
   - Tamaño de letra (A− / A+)
   - Modo claro / oscuro
   ========================================================= */
import { leer, guardar } from "./utils.js";

const raiz = document.documentElement;

/* ---------- Menú colapsable ---------- */
function iniciarMenu() {
  const cabecera = document.querySelector(".header");
  const boton = document.querySelector(".menu-toggle");
  const menu = document.getElementById("menu");
  const escritorio = window.matchMedia("(min-width: 48rem)");

  function cambiarMenu(abrir) {
    menu.classList.toggle("is-open", abrir);
    boton.classList.toggle("btn--solid", abrir);
    boton.setAttribute("aria-expanded", String(abrir));
    boton.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    boton.textContent = abrir ? "✕" : "☰";
  }

  boton.addEventListener("click", () => {
    cambiarMenu(!menu.classList.contains("is-open"));
  });

  // Se cierra al elegir una sección, al pulsar Esc o al hacer clic fuera
  menu.querySelectorAll(".nav__link").forEach((enlace) => {
    enlace.addEventListener("click", () => cambiarMenu(false));
  });

  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && menu.classList.contains("is-open")) {
      cambiarMenu(false);
      boton.focus();
    }
  });

  document.addEventListener("click", (evento) => {
    if (
      menu.classList.contains("is-open") &&
      !cabecera.contains(evento.target)
    ) {
      cambiarMenu(false);
    }
  });

  // Al pasar a escritorio, el menú vuelve a su estado normal
  escritorio.addEventListener("change", () => cambiarMenu(false));
}

/* ---------- Sección activa en la navegación ---------- */
function iniciarNavegacionActiva() {
  const enlaces = document.querySelectorAll(".nav__link");

  function marcarActivo(id) {
    enlaces.forEach((enlace) => {
      const activo = enlace.getAttribute("href") === `#${id}`;
      enlace.classList.toggle("is-active", activo);
      if (activo) {
        enlace.setAttribute("aria-current", "page");
      } else {
        enlace.removeAttribute("aria-current");
      }
    });
  }

  // Al hacer clic se marca al momento
  enlaces.forEach((enlace) => {
    enlace.addEventListener("click", () => marcarActivo(enlace.hash.slice(1)));
  });

  // Al hacer scroll se marca la sección que ocupa el centro de la pantalla
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (entrada.isIntersecting) {
          // "Resultados" forma parte de la vista "Cocinar"
          const id =
            entrada.target.id === "resultados" ? "cocinar" : entrada.target.id;
          marcarActivo(id);
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );

  ["cocinar", "resultados", "planificador"].forEach((id) => {
    observador.observe(document.getElementById(id));
  });
}

/* ---------- Tamaño de letra ---------- */
function iniciarTamanoTexto() {
  const ESCALAS = [0.875, 1, 1.125, 1.25]; // 14px, 16px, 18px y 20px
  const botonMenos = document.getElementById("font-down");
  const botonMas = document.getElementById("font-up");

  let indice = leer("koku-texto", 1);
  if (!Number.isInteger(indice) || indice < 0 || indice >= ESCALAS.length)
    indice = 1;

  function aplicar() {
    // Todo el CSS usa rem, así que basta con cambiar el tamaño de la raíz
    raiz.style.fontSize = `${ESCALAS[indice] * 100}%`;
    botonMenos.disabled = indice === 0;
    botonMas.disabled = indice === ESCALAS.length - 1;
    guardar("koku-texto", indice);
  }

  botonMenos.addEventListener("click", () => {
    indice -= 1;
    aplicar();
  });

  botonMas.addEventListener("click", () => {
    indice += 1;
    aplicar();
  });

  aplicar();
}

/* ---------- Modo claro / oscuro ---------- */
function iniciarTema() {
  const boton = document.getElementById("theme-toggle");
  const sistemaOscuro = window.matchMedia(
    "(prefers-color-scheme: dark)",
  ).matches;
  let tema = leer("koku-tema", sistemaOscuro ? "dark" : "light");

  function aplicar() {
    if (tema === "dark") {
      raiz.dataset.theme = "dark";
    } else {
      delete raiz.dataset.theme;
    }
    boton.setAttribute("aria-pressed", String(tema === "dark"));
    guardar("koku-tema", tema);
  }

  boton.addEventListener("click", () => {
    tema = tema === "dark" ? "light" : "dark";
    aplicar();
  });

  aplicar();
}

/* ---------- Arranque ---------- */
export function iniciarUI() {
  iniciarMenu();
  iniciarNavegacionActiva();
  iniciarTamanoTexto();
  iniciarTema();
}
