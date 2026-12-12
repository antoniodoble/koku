/* =========================================================
   api.js · Conexión con TheMealDB
   https://www.themealdb.com/api.php
   Todas las peticiones usan fetch + async/await dentro de try...catch.
   ========================================================= */

const URL_BASE = "https://www.themealdb.com/api/json/v1/1/";

/**
 * Hace una petición a la API y devuelve el JSON.
 * Si falla la red o el servidor responde con error, lanza un Error
 * con un mensaje comprensible para mostrar al usuario.
 */
async function pedir(endpoint) {
  try {
    const respuesta = await fetch(URL_BASE + endpoint);
    if (!respuesta.ok) {
      throw new Error(`Respuesta del servidor: ${respuesta.status}`);
    }
    return await respuesta.json();
  } catch (error) {
    console.error(`[API] Error en ${endpoint}:`, error);
    throw new Error("No se ha podido conectar con el servidor de recetas.");
  }
}

/** Recetas que contienen un ingrediente (nombre en inglés). */
export async function filtrarPorIngrediente(ingrediente) {
  const datos = await pedir(
    `filter.php?i=${encodeURIComponent(ingrediente.replaceAll(" ", "_"))}`,
  );
  return Array.isArray(datos.meals) ? datos.meals : [];
}

/** Recetas típicas de un país (área en inglés, p. ej. "Italian"). */
export async function filtrarPorPais(area) {
  const datos = await pedir(`filter.php?a=${encodeURIComponent(area)}`);
  return Array.isArray(datos.meals) ? datos.meals : [];
}

/** Detalle completo de una receta por su id. */
export async function obtenerReceta(id) {
  const datos = await pedir(`lookup.php?i=${encodeURIComponent(id)}`);
  return Array.isArray(datos.meals) ? datos.meals[0] : null;
}
