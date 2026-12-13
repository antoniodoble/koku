/* =========================================================
   utils.js · Funciones auxiliares compartidas
   ========================================================= */

/**
 * Quita tildes y pasa a minúsculas para comparar textos.
 * Ej.: "Limón" → "limon". Conserva la longitud del texto original.
 */
export function normalizar(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

/** Lee un valor guardado en localStorage (o devuelve el valor por defecto). */
export function leer(clave, porDefecto) {
  try {
    const valor = localStorage.getItem(clave);
    return valor === null ? porDefecto : JSON.parse(valor);
  } catch {
    return porDefecto;
  }
}

/** Guarda un valor en localStorage. Si el navegador no lo permite, no hace nada. */
export function guardar(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* almacenamiento no disponible: la app sigue funcionando sin guardar */
  }
}

/**
 * Devuelve la URL solo si usa https. Evita que un dato externo
 * cuele enlaces peligrosos como "javascript:alert(1)".
 */
export function urlSegura(url) {
  try {
    const direccion = new URL(url);
    return direccion.protocol === "https:" ? direccion.href : "";
  } catch {
    return "";
  }
}
