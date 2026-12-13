/* =========================================================
   diccionario.js · Traducciones español ↔ inglés
   TheMealDB solo está en inglés: el usuario busca en español y
   la app consulta la API con los nombres originales.
   Varios nombres de la API comparten traducción (p. ej. "Onion",
   "Onions" y "Chopped Onion" → "Cebolla"): se agrupan en un único
   ingrediente y se consultan todas sus variantes.
   ========================================================= */
import { INGREDIENTES_API, PAISES_API } from "./datos.js";
import { normalizar } from "./utils.js";

/* ---------- Ingredientes ---------- */

// Agrupa los nombres de la API por su traducción
const grupos = new Map();
INGREDIENTES_API.forEach(([ingles, espanol]) => {
  if (!grupos.has(espanol)) grupos.set(espanol, []);
  grupos.get(espanol).push(ingles);
});

/** Catálogo de ingredientes: { es: "Cebolla", en: ["Onion", "Onions", …] } */
export const INGREDIENTES = [...grupos]
  .map(([es, en]) => ({
    es,
    en,
    claveEs: normalizar(es),
    clavesEn: en.map(normalizar),
  }))
  .sort((a, b) => a.es.localeCompare(b.es, "es"));

// Mapa inglés (en minúsculas) → español, para traducir el detalle de una receta
const TRADUCCION_INGREDIENTES = new Map(
  INGREDIENTES_API.map(([ingles, espanol]) => [ingles.toLowerCase(), espanol]),
);

export const traducirIngrediente = (nombre) =>
  TRADUCCION_INGREDIENTES.get(nombre.toLowerCase()) ?? nombre;

/**
 * Ingredientes que coinciden con el texto escrito, en español o en inglés,
 * sin tener en cuenta tildes ni mayúsculas. Primero los que empiezan por el texto.
 */
export function buscarIngredientes(texto, excluir = [], limite = 8) {
  const consulta = normalizar(texto.trim());
  if (!consulta) return [];

  const puntuar = (item) => {
    if (item.claveEs.startsWith(consulta)) return 0;
    if (item.claveEs.includes(` ${consulta}`)) return 1;
    if (item.claveEs.includes(consulta)) return 2;
    if (item.clavesEn.some((clave) => clave.includes(consulta))) return 3;
    return -1; // no coincide
  };

  return INGREDIENTES.filter((item) => !excluir.includes(item))
    .map((item) => ({ item, puntos: puntuar(item) }))
    .filter(({ puntos }) => puntos >= 0)
    .sort(
      (a, b) => a.puntos - b.puntos || a.item.es.localeCompare(b.item.es, "es"),
    )
    .slice(0, limite)
    .map(({ item }) => item);
}

/* ---------- Países ---------- */

/** Países de la API: { pais: "India", gentilicio: "Indian", es: "India" } */
export const PAISES = PAISES_API.map(([pais, gentilicio, es]) => ({
  pais,
  gentilicio,
  es,
})).sort((a, b) => a.es.localeCompare(b.es, "es"));

// La API usa a veces el país ("India") y a veces el gentilicio ("Indian")
const TRADUCCION_PAISES = new Map();
PAISES.forEach(({ pais, gentilicio, es }) => {
  TRADUCCION_PAISES.set(pais, es);
  if (!TRADUCCION_PAISES.has(gentilicio)) TRADUCCION_PAISES.set(gentilicio, es);
});

export const traducirPais = (valor) => TRADUCCION_PAISES.get(valor) ?? valor;

export const buscarPais = (pais) => PAISES.find((item) => item.pais === pais);

/* ---------- Categorías ---------- */
const CATEGORIAS = {
  Beef: "Ternera",
  Breakfast: "Desayuno",
  Chicken: "Pollo",
  Dessert: "Postre",
  Goat: "Cabra",
  Lamb: "Cordero",
  Miscellaneous: "Varios",
  Pasta: "Pasta",
  Pork: "Cerdo",
  Seafood: "Pescado y marisco",
  Side: "Guarnición",
  Starter: "Entrante",
  Vegan: "Vegano",
  Vegetarian: "Vegetariano",
};

export const traducirCategoria = (categoria) =>
  CATEGORIAS[categoria] ?? categoria;
