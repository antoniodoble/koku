/* =========================================================
   buscador.js · Búsqueda de ingredientes y de país
   - Autocompletado en tiempo real con la coincidencia resaltada
   - Navegación con teclado (↑ ↓ Enter Esc)
   - Lista de ingredientes en chips que se pueden quitar
   ========================================================= */
import { buscarIngredientes, PAISES } from "./diccionario.js";
import { normalizar } from "./utils.js";

export function iniciarBuscador({ alBuscarIngredientes, alBuscarPais }) {
  const formulario = document.getElementById("form-ingredientes");
  const campo = document.getElementById("ingrediente");
  const lista = document.getElementById("sugerencias");
  const chips = document.getElementById("chips");
  const botonBuscar = document.getElementById("buscar-recetas");
  const botonVaciar = document.getElementById("vaciar-lista");
  const formularioPais = document.getElementById("form-pais");
  const selectPais = document.getElementById("pais");

  let seleccionados = []; // ingredientes añadidos
  let sugerencias = []; // sugerencias visibles
  let activa = -1; // índice de la sugerencia marcada

  /* ---------- Sugerencias ---------- */
  function cerrarSugerencias() {
    sugerencias = [];
    activa = -1;
    lista.hidden = true;
    lista.replaceChildren();
    campo.setAttribute("aria-expanded", "false");
    campo.removeAttribute("aria-activedescendant");
  }

  function crearOpcion(item, indice, consulta) {
    const opcion = document.createElement("li");
    opcion.id = `sugerencia-${indice}`;
    opcion.className = "search__option";
    opcion.setAttribute("role", "option");

    // Resalta con <mark> la parte que coincide con lo escrito
    // (si solo coincide el nombre en inglés, se muestra sin resaltar)
    const inicio = normalizar(item.es).indexOf(consulta);
    if (inicio >= 0) {
      const resaltado = document.createElement("mark");
      resaltado.textContent = item.es.slice(inicio, inicio + consulta.length);
      opcion.append(
        item.es.slice(0, inicio),
        resaltado,
        item.es.slice(inicio + consulta.length),
      );
    } else {
      opcion.textContent = item.es;
    }

    // mousedown (y no click) para que el campo no pierda el foco antes de añadir
    opcion.addEventListener("mousedown", (evento) => {
      evento.preventDefault();
      anadir(item);
    });

    return opcion;
  }

  function marcarActiva(indice) {
    activa = indice;
    [...lista.children].forEach((opcion, i) => {
      opcion.setAttribute("aria-selected", String(i === indice));
    });
    campo.setAttribute("aria-activedescendant", `sugerencia-${indice}`);
  }

  function mostrarSugerencias() {
    const consulta = normalizar(campo.value.trim());
    sugerencias = buscarIngredientes(campo.value, seleccionados);

    if (sugerencias.length === 0) {
      cerrarSugerencias();
      return;
    }

    lista.replaceChildren(
      ...sugerencias.map((item, i) => crearOpcion(item, i, consulta)),
    );
    lista.hidden = false;
    campo.setAttribute("aria-expanded", "true");
    marcarActiva(0);
  }

  /* ---------- Chips ---------- */
  function crearChip(item) {
    const chip = document.createElement("li");
    chip.className = "chip";
    chip.textContent = item.es;

    const botonQuitar = document.createElement("button");
    botonQuitar.type = "button";
    botonQuitar.className = "chip__remove";
    botonQuitar.textContent = "✕";
    botonQuitar.setAttribute("aria-label", `Quitar ${item.es}`);
    botonQuitar.addEventListener("click", () => quitar(item));

    chip.append(botonQuitar);
    return chip;
  }

  function pintarChips() {
    chips.replaceChildren(...seleccionados.map(crearChip));
    // Sin ingredientes no se puede buscar ni vaciar
    const vacio = seleccionados.length === 0;
    botonBuscar.disabled = vacio;
    botonVaciar.disabled = vacio;
  }

  function anadir(item) {
    seleccionados.push(item);
    campo.value = "";
    campo.setCustomValidity("");
    cerrarSugerencias();
    pintarChips();
    campo.focus();
  }

  function quitar(item) {
    seleccionados = seleccionados.filter((otro) => otro !== item);
    pintarChips();
    campo.focus();
  }

  /* ---------- Países ---------- */
  function rellenarPaises() {
    const opciones = PAISES.map(({ pais, es }) => new Option(es, pais));
    selectPais.append(...opciones);
  }

  /* ---------- Eventos ---------- */
  campo.addEventListener("input", () => {
    campo.setCustomValidity("");
    mostrarSugerencias();
  });

  campo.addEventListener("keydown", (evento) => {
    switch (evento.key) {
      case "ArrowDown":
        evento.preventDefault();
        if (sugerencias.length) marcarActiva((activa + 1) % sugerencias.length);
        else mostrarSugerencias();
        break;
      case "ArrowUp":
        evento.preventDefault();
        if (sugerencias.length)
          marcarActiva((activa - 1 + sugerencias.length) % sugerencias.length);
        break;
      case "Enter":
        // Enter añade el ingrediente en lugar de enviar el formulario
        evento.preventDefault();
        if (sugerencias.length) {
          anadir(sugerencias[Math.max(activa, 0)]);
        } else if (campo.value.trim()) {
          campo.setCustomValidity(
            "Elige un ingrediente de la lista de sugerencias.",
          );
          campo.reportValidity();
        }
        break;
      case "Escape":
        cerrarSugerencias();
        break;
    }
  });

  campo.addEventListener("blur", cerrarSugerencias);

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if (seleccionados.length) alBuscarIngredientes([...seleccionados]);
  });

  botonVaciar.addEventListener("click", () => {
    seleccionados = [];
    pintarChips();
    campo.focus();
  });

  // El select tiene "required": el navegador no deja enviar sin elegir país
  formularioPais.addEventListener("submit", (evento) => {
    evento.preventDefault();
    alBuscarPais(selectPais.value);
  });

  rellenarPaises();
  pintarChips();
}
