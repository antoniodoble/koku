/* =========================================================
   recetas.js · Resultados y detalle del plato
   - Consulta asíncrona a TheMealDB con estados de carga y error
   - Tarjetas de resultados, ordenación y "Ver más recetas"
   - Ventana de detalle con nutrición estimada y acordeón
   ========================================================= */
import { filtrarPorIngrediente, filtrarPorPais, obtenerReceta } from "./api.js";
import {
  traducirIngrediente,
  traducirPais,
  traducirCategoria,
  buscarPais,
} from "./diccionario.js";
import { planificarPlato } from "./planificador.js";
import { urlSegura } from "./utils.js";

const POR_PAGINA = 12;

let candidatas = []; // todas las recetas encontradas: { idMeal, strMeal, coincidencias }
let mostradas = 0; // cuántas se ven en pantalla
let modo = null; // "ingredientes" o "pais"
let paisActual = "";
const detalles = new Map(); // recetas ya descargadas (id → receta preparada)

const seccion = document.getElementById("resultados");
const info = document.getElementById("resultados-info");
const orden = document.getElementById("orden");
const estado = document.getElementById("estado");
const lista = document.getElementById("lista-recetas");
const dialogo = document.getElementById("detalle");

// Botón "Ver más recetas", creado con JavaScript debajo de las tarjetas
const contenedorMas = document.createElement("div");
contenedorMas.className = "results__more";
contenedorMas.hidden = true;
const botonMas = document.createElement("button");
botonMas.type = "button";
botonMas.className = "btn";
botonMas.textContent = "Ver más recetas";
contenedorMas.append(botonMas);
lista.after(contenedorMas);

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

function mostrarError(error) {
  mostrarEstado(
    "error",
    `${error.message} Comprueba tu conexión e inténtalo de nuevo.`,
  );
}

function actualizarInfo() {
  const total = candidatas.length;
  const descripcion =
    modo === "ingredientes"
      ? `${total === 1 ? "receta" : "recetas"} con tus ingredientes`
      : `${total === 1 ? "plato típico" : "platos típicos"} de ${paisActual}`;
  info.textContent =
    mostradas < total
      ? `Mostrando ${mostradas} de ${total} ${descripcion}`
      : `${total} ${descripcion}`;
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
function prepararReceta(datos) {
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
    imagen: urlSegura(datos.strMealThumb),
    pais: datos.strCountry || datos.strArea,
    categoria: datos.strCategory,
    etiquetas: datos.strTags,
    video: urlSegura(datos.strYoutube),
    instrucciones: datos.strInstructions ?? "",
    ingredientes,
    pasos,
    tiempo: estimarTiempo(ingredientes.length, pasos),
    dificultad: estimarDificultad(ingredientes.length, pasos),
  };
}

/* ---------- Carga y pintado por páginas ---------- */

/** Descarga el detalle de las recetas que aún no están en memoria. */
async function descargarDetalles(seleccion) {
  const pendientes = seleccion.filter((receta) => !detalles.has(receta.idMeal));
  const respuestas = await Promise.all(
    pendientes.map((receta) => obtenerReceta(receta.idMeal)),
  );
  respuestas.forEach((datos) => {
    if (datos) detalles.set(datos.idMeal, prepararReceta(datos));
  });
}

function ordenarCandidatas() {
  const criterios = {
    coincidencias: (a, b) =>
      b.coincidencias - a.coincidencias || a.strMeal.localeCompare(b.strMeal),
    az: (a, b) => a.strMeal.localeCompare(b.strMeal),
    za: (a, b) => b.strMeal.localeCompare(a.strMeal),
  };
  candidatas.sort(criterios[orden.value]);
}

function pintarRecetas() {
  const visibles = candidatas.slice(0, mostradas);
  lista.replaceChildren(
    ...visibles
      .filter((candidata) => detalles.has(candidata.idMeal))
      .map((candidata) =>
        crearTarjeta(detalles.get(candidata.idMeal), candidata.coincidencias),
      ),
  );
  contenedorMas.hidden = mostradas >= candidatas.length;
  actualizarInfo();
}

/** Primera página de resultados de una búsqueda nueva. */
async function mostrarResultados(textoVacio) {
  mostradas = 0;
  if (candidatas.length === 0) {
    info.textContent = "No hemos encontrado recetas.";
    mostrarEstado("empty", textoVacio);
    return;
  }
  ordenarCandidatas();
  await descargarDetalles(candidatas.slice(0, POR_PAGINA));
  mostradas = Math.min(POR_PAGINA, candidatas.length);
  ocultarEstado();
  pintarRecetas();
}

function prepararBusqueda(texto) {
  candidatas = [];
  mostradas = 0;
  lista.replaceChildren();
  contenedorMas.hidden = true;
  info.textContent = texto;
  mostrarEstado("loading", "Cargando recetas…");
  seccion.scrollIntoView({ behavior: "smooth" });
}

/* ---------- Búsquedas ---------- */
export async function buscarPorIngredientes(ingredientes) {
  modo = "ingredientes";
  orden.options[0].disabled = false;
  orden.value = "coincidencias";
  prepararBusqueda("Buscando recetas con tus ingredientes…");

  try {
    // Una petición por cada variante de cada ingrediente, todas a la vez.
    // Se omiten los nombres con comas porque la API los interpreta como varios ingredientes.
    const porIngrediente = await Promise.all(
      ingredientes.map(async (ingrediente) => {
        const variantes = ingrediente.en.filter(
          (nombre) => !nombre.includes(","),
        );
        const resultados = await Promise.all(
          variantes.map(filtrarPorIngrediente),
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
        conteo.set(id, {
          idMeal: id,
          strMeal: receta.strMeal,
          coincidencias: previas + 1,
        });
      });
    });

    candidatas = [...conteo.values()];
    await mostrarResultados("Sin resultados: prueba con otros ingredientes.");
  } catch (error) {
    info.textContent = "No se han podido cargar las recetas.";
    mostrarError(error);
  }
}

export async function buscarPorPais(pais) {
  modo = "pais";
  // Ordenar por coincidencias no tiene sentido al buscar por país
  orden.options[0].disabled = true;
  orden.value = "az";
  const datosPais = buscarPais(pais);
  paisActual = datosPais?.es ?? pais;
  prepararBusqueda(`Buscando platos típicos de ${paisActual}…`);

  try {
    // La API busca por país ("India"); si no hay nada, se prueba con el gentilicio ("Indian")
    let recetas = await filtrarPorPais(pais);
    if (recetas.length === 0 && datosPais && datosPais.gentilicio !== pais) {
      recetas = await filtrarPorPais(datosPais.gentilicio);
    }

    candidatas = recetas.map(({ idMeal, strMeal }) => ({
      idMeal,
      strMeal,
      coincidencias: 0,
    }));
    await mostrarResultados(
      `Todavía no hay platos de ${paisActual} en la base de datos.`,
    );
  } catch (error) {
    info.textContent = "No se han podido cargar los platos.";
    mostrarError(error);
  }
}

/** Carga la siguiente página de recetas. */
async function verMas(evento) {
  const primeraNueva = mostradas;
  botonMas.disabled = true;
  botonMas.textContent = "Cargando…";

  try {
    await descargarDetalles(
      candidatas.slice(mostradas, mostradas + POR_PAGINA),
    );
    mostradas = Math.min(mostradas + POR_PAGINA, candidatas.length);
    ocultarEstado();
    pintarRecetas();
    // Con teclado (detail === 0) lleva el foco a la primera receta nueva;
    // con ratón no, para que no parezca que se ha pulsado una tarjeta
    if (evento.detail === 0) {
      lista.children[primeraNueva]?.querySelector(".card__btn")?.focus();
    }
  } catch (error) {
    mostrarError(error);
  } finally {
    botonMas.disabled = false;
    botonMas.textContent = "Ver más recetas";
  }
}

/** Al cambiar el orden se reordena todo y se recargan las que estaban visibles. */
async function cambiarOrden() {
  if (candidatas.length === 0) return;
  ordenarCandidatas();
  try {
    await descargarDetalles(candidatas.slice(0, mostradas));
    pintarRecetas();
  } catch (error) {
    mostrarError(error);
  }
}

/* ---------- Tarjetas ---------- */
function crearTarjeta(receta, coincidencias) {
  const tarjeta = document.createElement("li");
  tarjeta.className = "card";

  const imagen = document.createElement("img");
  imagen.className = "card__img";
  if (receta.imagen) imagen.src = `${receta.imagen}/medium`;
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
      ? `${coincidencias} de tus ingredientes`
      : traducirCategoria(receta.categoria);
  meta.textContent = `${primerDato} · ~${receta.tiempo} min (est.)`;

  const etiqueta = document.createElement("span");
  etiqueta.className = "tag";
  etiqueta.textContent = receta.dificultad;

  tarjeta.append(imagen, titulo, meta, etiqueta);
  return tarjeta;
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

  // Se sustituye la imagen por una nueva (sin src) para que, mientras carga la foto,
  // se vea el fondo gris y no la del plato anterior ni el favicon provisional
  const imagenAnterior = document.getElementById("detalle-img");
  const imagen = imagenAnterior.cloneNode(false);
  imagen.removeAttribute("src");
  imagen.alt = receta.imagen ? `Foto de ${receta.nombre}` : "";
  imagenAnterior.replaceWith(imagen);
  if (receta.imagen) imagen.src = receta.imagen;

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
  orden.addEventListener("change", cambiarOrden);
  botonMas.addEventListener("click", verMas);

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
