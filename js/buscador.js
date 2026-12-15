/* =========================================================
   buscador.js · Búsqueda de ingredientes y de país
   - Autocompletado en tiempo real (componente reutilizable)
   - Lista de ingredientes en chips que se pueden quitar
   - Selector de país
   ========================================================= */
import { buscarIngredientes, PAISES } from "./diccionario.js";
import { crearAutocompletado } from "./autocompletado.js";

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
    pintarChips();
    campo.focus();
  }

  function quitar(item) {
    seleccionados = seleccionados.filter((otro) => otro !== item);
    pintarChips();
    campo.focus();
  }

  /* ---------- Autocompletado ---------- */
  crearAutocompletado({
    campo,
    lista,
    obtenerSugerencias: (texto) => buscarIngredientes(texto, seleccionados),
    alElegir: anadir,
    // Aquí solo valen ingredientes de la lista: Enter elige la primera sugerencia
    autoseleccionar: true,
    alPulsarEnter: (evento) => {
      // Enter nunca envía este formulario; si no hay sugerencias, avisa
      evento.preventDefault();
      if (campo.value.trim()) {
        campo.setCustomValidity(
          "Elige un ingrediente de la lista de sugerencias.",
        );
        campo.reportValidity();
      }
    },
  });

  campo.addEventListener("input", () => campo.setCustomValidity(""));

  /* ---------- Países ---------- */
  function rellenarPaises() {
    const opciones = PAISES.map(({ pais, es }) => new Option(es, pais));
    selectPais.append(...opciones);
  }

  /* ---------- Eventos ---------- */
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
