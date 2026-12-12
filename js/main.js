/* =========================================================
   main.js · Punto de entrada de la aplicación
   Importa los módulos y los pone en marcha.
   ========================================================= */
import { iniciarUI } from "./ui.js";
import { iniciarPlanificador } from "./planificador.js";
import { iniciarBuscador } from "./buscador.js";
import {
  iniciarRecetas,
  buscarPorIngredientes,
  buscarPorPais,
} from "./recetas.js";

iniciarUI();
iniciarPlanificador();
iniciarRecetas();
iniciarBuscador({
  alBuscarIngredientes: buscarPorIngredientes,
  alBuscarPais: buscarPorPais,
});
