/* =========================================================
   planificador.js · Planificador semanal
   - Validación en tiempo real con la API de validación nativa
   - Alta y baja de elementos en la tabla
   - Filtro en vivo de la tabla
   - Guardado en localStorage
   ========================================================= */
import { normalizar, leer, guardar } from "./utils.js";
import { buscarIngredientes } from "./diccionario.js";
import { crearAutocompletado } from "./autocompletado.js";

const CLAVE = "koku-plan";
const DIAS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
];
const TIPOS = ["Compra", "Menú"];

/**
 * Carga el plan guardado y descarta lo que no tenga el formato esperado
 * (localStorage se puede modificar a mano desde el navegador).
 */
function cargarPlan() {
  const guardado = leer(CLAVE, []);
  if (!Array.isArray(guardado)) return [];

  return guardado.filter(
    (item) =>
      item &&
      typeof item.elemento === "string" &&
      item.elemento.trim().length >= 2 &&
      item.elemento.length <= 40 &&
      TIPOS.includes(item.tipo) &&
      DIAS.includes(item.dia) &&
      Number.isInteger(item.cantidad) &&
      item.cantidad >= 1 &&
      item.cantidad <= 99,
  );
}

let plan = cargarPlan();

const formulario = document.getElementById("form-plan");
const botonEnviar = formulario.querySelector('button[type="submit"]');
const campos = [...formulario.querySelectorAll(".field")];
const campoElemento = document.getElementById("plan-elemento");
const campoTipo = document.getElementById("plan-tipo");
const campoDia = document.getElementById("plan-dia");
const filtro = document.getElementById("filtro-plan");
const cuerpoTabla = document.getElementById("tabla-plan");

/* ---------- Validación ---------- */

/** Devuelve el mensaje de error de un campo según su estado de validez nativo. */
function mensajeError(campo) {
  const { validity } = campo;
  if (validity.valueMissing) {
    return campo.tagName === "SELECT"
      ? "Selecciona una opción."
      : "Este campo es obligatorio.";
  }
  if (validity.tooShort)
    return `Escribe al menos ${campo.minLength} caracteres.`;
  if (validity.rangeUnderflow) return `La cantidad mínima es ${campo.min}.`;
  if (validity.rangeOverflow) return `La cantidad máxima es ${campo.max}.`;
  if (validity.badInput || validity.stepMismatch)
    return "Introduce un número entero.";
  return "";
}

/** Muestra u oculta el error de un campo. Devuelve true si es válido. */
function validarCampo(campo) {
  const error = document.getElementById(campo.getAttribute("aria-describedby"));
  const mensaje = mensajeError(campo);
  error.textContent = mensaje;
  campo.setAttribute("aria-invalid", String(Boolean(mensaje)));
  return !mensaje;
}

/** El botón solo se activa cuando todo el formulario es válido. */
function actualizarBoton() {
  botonEnviar.disabled = !formulario.checkValidity();
}

function limpiarErrores() {
  campos.forEach((campo) => {
    delete campo.dataset.tocado;
    campo.removeAttribute("aria-invalid");
    document.getElementById(
      campo.getAttribute("aria-describedby"),
    ).textContent = "";
  });
}

/* ---------- Tabla ---------- */
function crearFila(item) {
  const fila = document.createElement("tr");

  [item.elemento, item.tipo, item.dia, item.cantidad].forEach((dato) => {
    const celda = document.createElement("td");
    celda.textContent = dato;
    fila.append(celda);
  });

  const celdaAccion = document.createElement("td");
  const botonBorrar = document.createElement("button");
  botonBorrar.type = "button";
  botonBorrar.className = "btn btn--icon";
  botonBorrar.textContent = "✕";
  botonBorrar.setAttribute("aria-label", `Eliminar ${item.elemento}`);
  botonBorrar.addEventListener("click", () => eliminar(item.id));
  celdaAccion.append(botonBorrar);
  fila.append(celdaAccion);

  return fila;
}

function crearFilaVacia(texto) {
  const fila = document.createElement("tr");
  fila.className = "table__empty";
  const celda = document.createElement("td");
  celda.colSpan = 5;
  celda.textContent = texto;
  fila.append(celda);
  return fila;
}

function pintarTabla() {
  const busqueda = normalizar(filtro.value.trim());

  const visibles = plan
    .filter((item) =>
      normalizar(`${item.elemento} ${item.tipo} ${item.dia}`).includes(
        busqueda,
      ),
    )
    .sort((a, b) => DIAS.indexOf(a.dia) - DIAS.indexOf(b.dia));

  cuerpoTabla.replaceChildren();

  if (plan.length === 0) {
    cuerpoTabla.append(
      crearFilaVacia("Tu plan está vacío. Añade el primer elemento."),
    );
  } else if (visibles.length === 0) {
    cuerpoTabla.append(
      crearFilaVacia(`No hay elementos que coincidan con «${filtro.value}».`),
    );
  } else {
    visibles.forEach((item) => cuerpoTabla.append(crearFila(item)));
  }
}

/* ---------- Acciones ---------- */
function anadir(datos) {
  plan.push({ id: Date.now(), ...datos });
  guardar(CLAVE, plan);
  pintarTabla();
}

function eliminar(id) {
  plan = plan.filter((item) => item.id !== id);
  guardar(CLAVE, plan);
  pintarTabla();
}

/**
 * Rellena el formulario con un plato (desde la ventana de detalle)
 * y lleva al usuario hasta él para que elija el día.
 */
export function planificarPlato(nombre) {
  campoElemento.value = nombre;
  campoTipo.value = "Menú";
  [campoElemento, campoTipo].forEach(validarCampo);
  actualizarBoton();
  document
    .getElementById("planificador")
    .scrollIntoView({ behavior: "smooth" });
  campoDia.focus({ preventScroll: true });
}

/* ---------- Arranque ---------- */
export function iniciarPlanificador() {
  // Usamos las reglas nativas (required, min, minlength…) pero con mensajes propios
  formulario.noValidate = true;

  campos.forEach((campo) => {
    campo.addEventListener("input", () => {
      if (campo.dataset.tocado) validarCampo(campo);
      actualizarBoton();
    });
    campo.addEventListener("blur", () => {
      campo.dataset.tocado = "true";
      validarCampo(campo);
    });
  });

  formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const validos = campos.map(validarCampo);
    if (validos.includes(false)) {
      campos[validos.indexOf(false)].focus();
      return;
    }

    anadir({
      elemento: campoElemento.value.trim(),
      tipo: campoTipo.value,
      dia: campoDia.value,
      cantidad: Number(document.getElementById("plan-cantidad").value),
    });

    formulario.reset();
    limpiarErrores();
    actualizarBoton();
    campoElemento.focus();
  });

  // Sugiere ingredientes, pero se puede escribir cualquier cosa ("Arroz 1 kg", un plato…)
  crearAutocompletado({
    campo: campoElemento,
    lista: document.getElementById("sugerencias-plan"),
    obtenerSugerencias: (texto) => buscarIngredientes(texto),
    autoseleccionar: false,
    alElegir: (item) => {
      campoElemento.value = item.es;
      // Un ingrediente suele ir a la lista de la compra
      if (!campoTipo.value) campoTipo.value = "Compra";
      campoElemento.dataset.tocado = "true";
      [campoElemento, campoTipo].forEach(validarCampo);
      actualizarBoton();
    },
  });

  filtro.addEventListener("input", pintarTabla);

  actualizarBoton();
  pintarTabla();
}
