/* =========================================================
   recetas.js · Resultados y detalle del plato
   - Consulta asíncrona a TheMealDB con estados de carga y error
   - Tarjetas de resultados y ordenación
   - Ventana de detalle con nutrición estimada y acordeón
   ========================================================= */
import { filtrarPorIngrediente, filtrarPorPais, obtenerReceta } from "./api.js";
import {
  traducirIngrediente,
  traducirPais,
  traducirCategoria,
} from "./diccionario.js";
import { planificarPlato } from "./planificador.js";

const MAX_RESULTADOS = 12;

let recetas = []; // recetas que se muestran
let modo = null; // "ingredientes" o "pais"

const seccion = document.getElementById("resultados");
const info = document.getElementById("resultados-info");
const orden = document.getElementById("orden");
const estado = document.getElementById("estado");
const lista = document.getElementById("lista-recetas");

const dialogo = document.getElementById("detalle");

/* ---------- Estados de la interfaz ---------- */
function mostrarEstado(tipo, texto) {
  estado.hidden = false;
  estado.className = `status status--${tipo}`;
  estado.textContent = texto;
}

function ocultarEstado() {
  estado.hidden = true;
  estado.textContent = "";
}

function prepararBusqueda(texto) {
  recetas = [];
  lista.replaceChildren();
  info.textContent = texto;
  mostrarEstado("loading", "Cargando recetas…");
  seccion.scrollIntoView({ behavior: "smooth" });
}

function mostrarError(error) {
  info.textContent = "No se han podido cargar las recetas.";
  mostrarEstado(
    "error",
    `${error.message} Comprueba tu conexión e inténtalo de nuevo.`,
  );
}

/* ---------- Estimaciones (la API no da tiempo, dificultad ni nutrición) ---------- */
function contarPasos(instrucciones = "") {
  const lineas = instrucciones
    .split(/\r?\n/)
    .filter((linea) => linea.trim().length > 20);
  if (lineas.length > 1) return lineas.length;
  return Math.max(1, Math.round(instrucciones.split(/\.\s+/).length / 2));
}

function estimarTiempo(numIngredientes, pasos) {
  const minutos = 10 + numIngredientes * 1.5 + pasos * 4;
  const redondeado = Math.round(minutos / 5) * 5;
  return Math.min(120, Math.max(15, redondeado));
}

function estimarDificultad(numIngredientes, pasos) {
  if (numIngredientes <= 8 && pasos <= 5) return "Fácil";
  if (numIngredientes <= 13 && pasos <= 10) return "Media";
  return "Difícil";
}

const GRUPOS_NUTRICION = {
  proteinas: [
    "chicken",
    "beef",
    "pork",
    "lamb",
    "egg",
    "fish",
    "salmon",
    "tuna",
    "prawn",
    "cod",
    "turkey",
    "tofu",
    "bean",
    "lentil",
    "chickpea",
    "yogurt",
    "milk",
    "ham",
    "sausage",
    "mince",
    "veal",
    "goat",
  ],
  hidratos: [
    "rice",
    "pasta",
    "spaghetti",
    "flour",
    "bread",
    "potato",
    "noodle",
    "sugar",
    "tortilla",
    "oats",
    "couscous",
    "penne",
    "macaroni",
    "lasagne",
    "honey",
    "corn",
    "banana",
    "apple",
  ],
  grasas: [
    "oil",
    "butter",
    "cream",
    "cheese",
    "bacon",
    "avocado",
    "nut",
    "almond",
    "peanut",
    "ghee",
    "coconut",
    "mayonnaise",
    "chorizo",
    "olive",
  ],
};

/** Reparto orientativo de macronutrientes según el tipo de ingredientes. */
function estimarNutricion(ingredientes) {
  const puntos = { proteinas: 1, hidratos: 1, grasas: 1 };

  ingredientes.forEach(({ nombre }) => {
    const texto = nombre.toLowerCase();
    Object.entries(GRUPOS_NUTRICION).forEach(([grupo, palabras]) => {
      if (palabras.some((palabra) => texto.includes(palabra)))
        puntos[grupo] += 1;
    });
  });

  const total = puntos.proteinas + puntos.hidratos + puntos.grasas;
  const proteinas = Math.round((puntos.proteinas / total) * 100);
  const hidratos = Math.round((puntos.hidratos / total) * 100);
  return { proteinas, hidratos, grasas: 100 - proteinas - hidratos };
}

/** Convierte una receta de la API en un objeto más cómodo de usar. */
function prepararReceta(datos, coincidencias = 0) {
  const ingredientes = [];
  for (let i = 1; i <= 20; i++) {
    const nombre = datos[`strIngredient${i}`]?.trim();
    if (nombre)
      ingredientes.push({
        nombre,
        medida: datos[`strMeasure${i}`]?.trim() ?? "",
      });
  }

  const pasos = contarPasos(datos.strInstructions);

  return {
    id: datos.idMeal,
    nombre: datos.strMeal,
    imagen: datos.strMealThumb,
    pais: datos.strArea,
    categoria: datos.strCategory,
    etiquetas: datos.strTags,
    video: datos.strYoutube,
    instrucciones: datos.strInstructions ?? "",
    ingredientes,
    pasos,
    tiempo: estimarTiempo(ingredientes.length, pasos),
    dificultad: estimarDificultad(ingredientes.length, pasos),
    coincidencias,
  };
}

/* ---------- Búsquedas ---------- */

/** Pide el detalle de las primeras recetas y las pinta. */
async function cargarRecetas(candidatas, textoVacio) {
  if (candidatas.length === 0) {
    info.textContent = "No hemos encontrado recetas.";
    mostrarEstado("empty", textoVacio);
    return;
  }

  const seleccion = candidatas.slice(0, MAX_RESULTADOS);
  const detalles = await Promise.all(
    seleccion.map((receta) => obtenerReceta(receta.idMeal)),
  );

  recetas = detalles
    .map((datos, i) =>
      datos ? prepararReceta(datos, seleccion[i].coincidencias) : null,
    )
    .filter(Boolean);

  ocultarEstado();
  pintarRecetas();
}

export async function buscarPorIngredientes(ingredientes) {
  modo = "ingredientes";
  orden.options[0].disabled = false;
  orden.value = "coincidencias";
  prepararBusqueda("Buscando recetas con tus ingredientes…");

  try {
    // Una petición por cada variante de cada ingrediente, todas a la vez
    const porIngrediente = await Promise.all(
      ingredientes.map(async (ingrediente) => {
        const resultados = await Promise.all(
          ingrediente.en.map(filtrarPorIngrediente),
        );
        // Un mismo plato puede aparecer en varias variantes: se cuenta una vez
        return new Map(
          resultados.flat().map((receta) => [receta.idMeal, receta]),
        );
      }),
    );

    // Cuenta cuántos de tus ingredientes tiene cada receta
    const conteo = new Map();
    porIngrediente.forEach((recetasIngrediente) => {
      recetasIngrediente.forEach((receta, id) => {
        const previas = conteo.get(id)?.coincidencias ?? 0;
        conteo.set(id, { ...receta, coincidencias: previas + 1 });
      });
    });

    const candidatas = [...conteo.values()].sort(
      (a, b) =>
        b.coincidencias - a.coincidencias || a.strMeal.localeCompare(b.strMeal),
    );

    const total = candidatas.length;
    await cargarRecetas(
      candidatas,
      "Sin resultados: prueba con otros ingredientes.",
    );
    if (total) {
      info.textContent =
        total > MAX_RESULTADOS
          ? `${total} recetas con tus ingredientes · se muestran las ${MAX_RESULTADOS} con más coincidencias`
          : `${total} ${total === 1 ? "receta" : "recetas"} con tus ingredientes`;
    }
  } catch (error) {
    mostrarError(error);
  }
}

export async function buscarPorPais(area) {
  modo = "pais";
  // Ordenar por coincidencias no tiene sentido al buscar por país
  orden.options[0].disabled = true;
  orden.value = "az";
  const pais = traducirPais(area);
  prepararBusqueda(`Buscando platos típicos de ${pais}…`);

  try {
    const candidatas = (await filtrarPorPais(area)).sort((a, b) =>
      a.strMeal.localeCompare(b.strMeal),
    );
    const total = candidatas.length;
    await cargarRecetas(
      candidatas,
      `No hay platos de ${pais} en la base de datos.`,
    );
    if (total) {
      info.textContent =
        total > MAX_RESULTADOS
          ? `${total} platos típicos de ${pais} · se muestran ${MAX_RESULTADOS}`
          : `${total} platos típicos de ${pais}`;
    }
  } catch (error) {
    mostrarError(error);
  }
}

/* ---------- Resultados ---------- */
function ordenarRecetas() {
  const criterios = {
    coincidencias: (a, b) =>
      b.coincidencias - a.coincidencias || a.nombre.localeCompare(b.nombre),
    az: (a, b) => a.nombre.localeCompare(b.nombre),
    za: (a, b) => b.nombre.localeCompare(a.nombre),
  };
  return [...recetas].sort(criterios[orden.value]);
}

function crearTarjeta(receta) {
  const tarjeta = document.createElement("li");
  tarjeta.className = "card";

  const imagen = document.createElement("img");
  imagen.className = "card__img";
  imagen.src = `${receta.imagen}/medium`;
  imagen.alt = `Foto de ${receta.nombre}`;
  imagen.width = 400;
  imagen.height = 300;
  imagen.loading = "lazy";

  const titulo = document.createElement("h3");
  titulo.className = "card__title";
  const boton = document.createElement("button");
  boton.type = "button";
  boton.className = "card__btn";
  boton.textContent = receta.nombre;
  boton.addEventListener("click", () => abrirDetalle(receta));
  titulo.append(boton);

  const meta = document.createElement("p");
  meta.className = "meta";
  const primerDato =
    modo === "ingredientes"
      ? `${receta.coincidencias} de tus ingredientes`
      : traducirCategoria(receta.categoria);
  meta.textContent = `${primerDato} · ~${receta.tiempo} min (est.)`;

  const etiqueta = document.createElement("span");
  etiqueta.className = "tag";
  etiqueta.textContent = receta.dificultad;

  tarjeta.append(imagen, titulo, meta, etiqueta);
  return tarjeta;
}

function pintarRecetas() {
  lista.replaceChildren(...ordenarRecetas().map(crearTarjeta));
}

/* ---------- Detalle del plato ---------- */
function pintarNutricion(receta) {
  const contenedor = document.getElementById("detalle-nutricion");
  const { proteinas, hidratos, grasas } = estimarNutricion(receta.ingredientes);

  const filas = [
    ["Proteínas", proteinas],
    ["Hidratos", hidratos],
    ["Grasas", grasas],
  ].map(([nombre, valor]) => {
    const fila = document.createElement("div");
    fila.className = "nutri";

    const etiqueta = document.createElement("span");
    etiqueta.textContent = nombre;

    const pista = document.createElement("div");
    pista.className = "nutri__track";
    pista.setAttribute("aria-hidden", "true");
    const relleno = document.createElement("div");
    relleno.className = "nutri__fill";
    relleno.style.width = "0%";
    relleno.dataset.valor = valor;
    pista.append(relleno);

    const cifra = document.createElement("span");
    cifra.className = "nutri__value";
    cifra.textContent = `${valor}%`;

    fila.append(etiqueta, pista, cifra);
    return fila;
  });

  contenedor.replaceChildren(...filas);

  // Las barras crecen con una transición después de dibujarse
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      contenedor.querySelectorAll(".nutri__fill").forEach((barra) => {
        barra.style.width = `${barra.dataset.valor}%`;
      });
    });
  });
}

function pintarCuriosidades(receta) {
  const contenedor = document.getElementById("detalle-curiosidades");

  const origen =
    receta.pais && receta.pais !== "Unknown"
      ? `Plato típico de ${traducirPais(receta.pais)}`
      : "Plato de origen internacional";
  const textoOrigen = [
    `${origen}, de la categoría «${traducirCategoria(receta.categoria)}».`,
  ];
  if (receta.etiquetas) {
    textoOrigen.push(` Etiquetas: ${receta.etiquetas.split(",").join(", ")}.`);
  }

  const textoDato = [
    `Lleva ${receta.ingredientes.length} ingredientes y se prepara en unos ${receta.pasos} pasos.`,
  ];
  if (receta.video) {
    const enlace = document.createElement("a");
    enlace.href = receta.video;
    enlace.target = "_blank";
    enlace.rel = "noopener";
    enlace.textContent = "Ver la receta en vídeo (YouTube)";
    textoDato.push(" ", enlace);
  }

  const apartados = [
    { titulo: "Origen del plato", contenido: textoOrigen },
    { titulo: "Dato curioso", contenido: textoDato },
  ];

  const elementos = apartados.flatMap((apartado, i) => {
    const abierto = i === 0;

    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "accordion__btn";
    boton.id = `acordeon-boton-${i}`;
    boton.textContent = apartado.titulo;
    boton.setAttribute("aria-expanded", String(abierto));
    boton.setAttribute("aria-controls", `acordeon-panel-${i}`);

    const panel = document.createElement("div");
    panel.className = "accordion__panel";
    panel.id = `acordeon-panel-${i}`;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-labelledby", boton.id);
    panel.hidden = !abierto;
    panel.append(...apartado.contenido);

    // Control de colapso: abre o cierra el panel
    boton.addEventListener("click", () => {
      const estaAbierto = boton.getAttribute("aria-expanded") === "true";
      boton.setAttribute("aria-expanded", String(!estaAbierto));
      panel.hidden = estaAbierto;
    });

    return [boton, panel];
  });

  contenedor.replaceChildren(...elementos);
}

let recetaAbierta = null;

function abrirDetalle(receta) {
  recetaAbierta = receta;

  document.getElementById("detalle-titulo").textContent = receta.nombre;

  const imagen = document.getElementById("detalle-img");
  imagen.src = receta.imagen;
  imagen.alt = `Foto de ${receta.nombre}`;

  document.getElementById("detalle-meta").textContent = [
    receta.pais && receta.pais !== "Unknown" ? traducirPais(receta.pais) : null,
    traducirCategoria(receta.categoria),
    `~${receta.tiempo} min (est.)`,
    receta.dificultad,
  ]
    .filter(Boolean)
    .join(" · ");

  const listaIngredientes = document.getElementById("detalle-ingredientes");
  listaIngredientes.replaceChildren(
    ...receta.ingredientes.map(({ nombre, medida }) => {
      const item = document.createElement("li");
      item.textContent = medida
        ? `${traducirIngrediente(nombre)} (${medida})`
        : traducirIngrediente(nombre);
      return item;
    }),
  );

  document.getElementById("detalle-preparacion").textContent =
    receta.instrucciones;

  pintarNutricion(receta);
  pintarCuriosidades(receta);

  dialogo.showModal();
  dialogo.scrollTop = 0;
}

/* ---------- Arranque ---------- */
export function iniciarRecetas() {
  orden.addEventListener("change", pintarRecetas);

  // La ventana se cierra con los botones, con Esc (nativo de <dialog>) o al pulsar fuera
  document
    .getElementById("cerrar-detalle")
    .addEventListener("click", () => dialogo.close());
  document
    .getElementById("detalle-volver")
    .addEventListener("click", () => dialogo.close());

  dialogo.addEventListener("click", (evento) => {
    const caja = dialogo.getBoundingClientRect();
    const fuera =
      evento.clientX < caja.left ||
      evento.clientX > caja.right ||
      evento.clientY < caja.top ||
      evento.clientY > caja.bottom;
    if (fuera) dialogo.close();
  });

  document
    .getElementById("detalle-planificar")
    .addEventListener("click", () => {
      dialogo.close();
      if (recetaAbierta) planificarPlato(recetaAbierta.nombre);
    });
}
