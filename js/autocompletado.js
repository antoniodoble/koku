/* =========================================================
   autocompletado.js · Componente de autocompletado reutilizable
   Lo usan el buscador de ingredientes y el planificador.
   - Sugerencias en tiempo real con la coincidencia resaltada
   - Navegación con teclado (↑ ↓ Enter Esc)
   - Atributos ARIA del patrón "combobox" para lectores de pantalla
   ========================================================= */
import { normalizar } from "./utils.js";

/**
 * @param {object} opciones
 * @param {HTMLInputElement} opciones.campo - Campo de texto
 * @param {HTMLUListElement} opciones.lista - Lista donde se pintan las sugerencias
 * @param {(texto: string) => {es: string}[]} opciones.obtenerSugerencias
 * @param {(item: {es: string}) => void} opciones.alElegir - Qué hacer al elegir una
 * @param {boolean} [opciones.autoseleccionar=true] - Si la primera sugerencia queda marcada
 *        (y Enter la elige). Desactívalo cuando también se permita texto libre.
 * @param {(evento: KeyboardEvent) => void} [opciones.alPulsarEnter] - Enter sin sugerencia marcada
 */
export function crearAutocompletado({
  campo,
  lista,
  obtenerSugerencias,
  alElegir,
  autoseleccionar = true,
  alPulsarEnter,
}) {
  let sugerencias = [];
  let activa = -1;

  function cerrar() {
    sugerencias = [];
    activa = -1;
    lista.hidden = true;
    lista.replaceChildren();
    campo.setAttribute("aria-expanded", "false");
    campo.removeAttribute("aria-activedescendant");
  }

  function marcarActiva(indice) {
    activa = indice;
    [...lista.children].forEach((opcion, i) => {
      opcion.setAttribute("aria-selected", String(i === indice));
    });
    campo.setAttribute("aria-activedescendant", `${lista.id}-${indice}`);
  }

  function elegir(item) {
    cerrar();
    alElegir(item);
  }

  function crearOpcion(item, indice, consulta) {
    const opcion = document.createElement("li");
    opcion.id = `${lista.id}-${indice}`;
    opcion.className = "search__option";
    opcion.setAttribute("role", "option");
    opcion.setAttribute("aria-selected", "false");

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

    // mousedown (y no click) para que el campo no pierda el foco antes de elegir
    opcion.addEventListener("mousedown", (evento) => {
      evento.preventDefault();
      elegir(item);
    });

    return opcion;
  }

  function mostrar() {
    const consulta = normalizar(campo.value.trim());
    sugerencias = obtenerSugerencias(campo.value);

    if (sugerencias.length === 0) {
      cerrar();
      return;
    }

    lista.replaceChildren(
      ...sugerencias.map((item, i) => crearOpcion(item, i, consulta)),
    );
    lista.hidden = false;
    campo.setAttribute("aria-expanded", "true");

    if (autoseleccionar) {
      marcarActiva(0);
    } else {
      activa = -1;
      campo.removeAttribute("aria-activedescendant");
    }
  }

  campo.addEventListener("input", mostrar);

  campo.addEventListener("keydown", (evento) => {
    switch (evento.key) {
      case "ArrowDown":
        evento.preventDefault();
        if (sugerencias.length) marcarActiva((activa + 1) % sugerencias.length);
        else mostrar();
        break;
      case "ArrowUp":
        evento.preventDefault();
        if (sugerencias.length) {
          marcarActiva(activa <= 0 ? sugerencias.length - 1 : activa - 1);
        }
        break;
      case "Enter":
        if (sugerencias.length && activa >= 0) {
          evento.preventDefault();
          elegir(sugerencias[activa]);
        } else if (alPulsarEnter) {
          alPulsarEnter(evento);
        }
        break;
      case "Escape":
        if (sugerencias.length) cerrar();
        break;
    }
  });

  campo.addEventListener("blur", cerrar);

  return { cerrar };
}
