La Salle FP Online · CFGS DAW\
M04 Lenguajes de Marcas y Sistemas de Gestión de la Información\
José Antonio Doble Rodríguez\
Diciembre 2026

<p align="center">
  <img src="./assets/logo.svg" alt="Logo de Koku" width="240">
</p>
 
# Koku · コク
 
**Koku** (en japonés, «sabor profundo») es una aplicación web para descubrir recetas a partir de los ingredientes que tienes en casa, explorar platos típicos de cualquier país y organizar un planificador semanal de menús y lista de la compra.
 
Está desarrollada con **HTML5, CSS3 y JavaScript Vanilla**, sin librerías ni frameworks, y consume la API pública de **TheMealDB**.
 
🌐 **Aplicación:** https://koku-six.vercel.app \
🎬 **Vídeo demostrativo:** https://youtu.be/stq-K3oMvJk \
📁 **Repositorio:** https://github.com/antoniodoble/koku
 
---
 
## Índice
 
1. [Tabla de planificación](#tabla-de-planificación)
2. [Identidad visual](#identidad-visual)
3. [Bocetos y evolución del diseño](#bocetos-y-evolución-del-diseño)
4. [Funcionamiento](#funcionamiento)
5. [Requisitos técnicos](#requisitos-técnicos)
6. [Estructura del proyecto](#estructura-del-proyecto)
7. [Validación W3C](#validación-w3c)
8. [Seguridad](#seguridad)
9. [Ejecutar en local](#ejecutar-en-local)
10. [Limitaciones y próximas mejoras](#limitaciones-y-próximas-mejoras)
11. [Declaración Transparente de IA](#declaración-transparente-de-ia)
12. [Licencia](#licencia)
13. [Créditos](#créditos)
 
---
 
## Tabla de planificación
 
| Requisito | Respuesta |
| --- | --- |
| Temática | Recetario interactivo y planificador semanal de comidas |
| Objetivo | Buscar recetas por ingredientes o por país, consultar el detalle de cada plato (ingredientes, preparación, estimación nutricional y curiosidades) y gestionar un planificador de menús y compras |
| Target | Personas que cocinan en casa y buscan ideas rápidas: estudiantes, jóvenes que se independizan y familias (18–55 años) |
| Alcance | Global |
| Nombre del sitio | Koku (コク, «sabor profundo») |
| Logo | [`./assets/logo.svg`](./assets/logo.svg) · favicon: [`./assets/favicon.svg`](./assets/favicon.svg) |
| Paleta de colores | Escala de grises: Negro `#111111`, Gris oscuro `#4A4A4A`, Gris medio `#767676`, Gris claro `#D9D9D9`, Gris fondo `#F2F2F2`, Blanco `#FFFFFF` |
| API externa | TheMealDB · [documentación](https://www.themealdb.com/api.php) · URL base `https://www.themealdb.com/api/json/v1/1/` · [ejemplo de endpoint](https://www.themealdb.com/api/json/v1/1/filter.php?i=Eggs) |
| Tipografía principal | Montserrat (H1 2rem / 32px, H2 1.5rem / 24px, H3 1.125rem / 18px) |
| Tipografía secundaria | Inter (párrafos 1rem / 16px) |
| Repositorio GitHub | https://github.com/antoniodoble/koku |
| Despliegue Vercel | https://koku-six.vercel.app |
 
---
 
## Identidad visual
 
### Paleta · modo claro
 
| Rol | Color | Contraste |
| --- | --- | --- |
| Texto, líneas, botón principal | Negro `#111111` | 18,9:1 sobre blanco |
| Texto secundario, metadatos | Gris oscuro `#4A4A4A` | 8,9:1 sobre blanco |
| Texto auxiliar, marcadores | Gris medio `#767676` | 4,5:1 (solo sobre blanco) |
| Bordes suaves, fondos de imagen | Gris claro `#D9D9D9` | Solo fondo o borde |
| Fondo de chips | Gris fondo `#F2F2F2` | Solo fondo |
| Fondo principal | Blanco `#FFFFFF` | — |
 
### Paleta · modo oscuro
 
| Rol | Color | Contraste |
| --- | --- | --- |
| Fondo | `#111111` | — |
| Superficies | `#1C1C1C` | — |
| Texto | `#F2F2F2` | 16,9:1 sobre el fondo |
| Texto auxiliar | `#9A9A9A` | 6,7:1 sobre el fondo |
| Bordes | `#4A4A4A` | Solo borde |
 
Todos los colores, tipografías, espaciados y sombras están declarados como variables CSS en `:root`. El modo oscuro solo redefine esas variables.
 
---
 
## Bocetos y evolución del diseño
 
Diseño **Mobile-First** y su versión de escritorio, con anotaciones de usabilidad.
 
| Móvil | Escritorio |
| --- | --- |
| ![Boceto móvil](./assets/boceto-mobile.jpg) | ![Boceto escritorio](./assets/boceto-desktop.jpg) |
 
Durante el desarrollo, el diseño se adaptó a las necesidades reales de la aplicación y a los datos de la API:
 
- **Botón «Ver más recetas»:** una búsqueda puede devolver cientos de recetas, así que se muestran de 12 en 12 con un contador («Mostrando 12 de 517»).
- **Países:** el desplegable se genera con los 195 países que ofrece la API, traducidos al español.
- **Ingredientes:** el autocompletado incluye los 992 ingredientes de la API con su nombre común en España.
- **Datos estimados:** TheMealDB no proporciona tiempo, dificultad ni valores nutricionales, así que se calculan de forma orientativa y se marcan como «(est.)».
- **Orden de resultados:** «Más rápidas primero» se sustituyó por «Más ingredientes tuyos primero», que sí se puede calcular con datos reales.
 
---
 
## Funcionamiento

### Vídeo demostrativo

[![Ver el vídeo demostrativo en YouTube](https://img.youtube.com/vi/stq-K3oMvJk/hqdefault.jpg)](https://youtu.be/stq-K3oMvJk)

_Haz clic en la imagen para ver el vídeo (menos de 1 minuto)._

### Vista principal

La cabecera contiene el logo, la navegación (con la sección activa marcada) y los controles de vista. Debajo están las dos formas de buscar: por ingredientes o por país.

![Vista principal en escritorio](./assets/capturas/01_escritorio.png)

### Versión móvil

En pantallas pequeñas el menú se pliega en un botón ☰ que despliega la navegación y los controles de vista.

<p align="center">
  <img src="./assets/capturas/02_movil.jpg" alt="Vista principal en móvil" width="320">
</p>
 
### Búsqueda por ingredientes con autocompletado
 
Al escribir aparecen sugerencias en tiempo real con la coincidencia resaltada. Se puede elegir con el ratón o con el teclado (↑ ↓ Enter Esc). Cada ingrediente añadido se muestra como un chip que se puede quitar. Los botones «Buscar recetas» y «Vaciar lista» permanecen deshabilitados hasta que hay ingredientes.
 
![Autocompletado de ingredientes](./assets/capturas/03_autocompletado.png)
 
### Resultados
 
Mientras la API responde se muestra «Cargando recetas…». Las tarjetas indican cuántos de tus ingredientes contiene cada receta, el tiempo estimado y la dificultad, y se pueden ordenar. Al pasar el ratón, la imagen se oscurece y el título se subraya.
 
![Resultados de la búsqueda](./assets/capturas/04_resultados.png)
 
### Detalle del plato
 
Al hacer clic en una tarjeta se abre una ventana con la foto, los ingredientes traducidos, la preparación, una estimación nutricional con barras animadas y un acordeón de curiosidades. Se cierra con el botón, con la tecla Esc o pulsando fuera. «Añadir al planificador» lleva el plato directamente al formulario del planificador.
 
![Ventana de detalle](./assets/capturas/05_detalle.png)
 
### Planificador semanal
 
El campo Elemento sugiere ingredientes mientras escribes, aunque admite cualquier texto. Formulario con validación en tiempo real: cada campo muestra su error al salir de él y el botón «Añadir al plan» solo se activa cuando todo es válido. La tabla se ordena por día, se puede filtrar en directo y se guarda en el navegador.
 
![Planificador con validación](./assets/capturas/06_planificador.png)
 
### Modo oscuro y tamaño de letra
 
El botón «Modo oscuro» cambia toda la interfaz y recuerda la preferencia. Los botones A− y A+ ajustan el tamaño de la letra en cuatro niveles.
 
![Modo oscuro](./assets/capturas/07_modo_oscuro.png)
 
---
 
## Requisitos técnicos
 
### HTML (Tarea 2)
 
- Metadatos completos: `charset`, `viewport`, `description`, título, favicon SVG y script cargado como módulo diferido.
- Estructura semántica: `header`, `nav`, `main`, `section`, `dialog` y `footer`, con encabezados jerarquizados.
- Rutas relativas para todos los recursos internos.
- Tabla con `caption`, `thead` y `scope`, e imágenes con texto alternativo.
- Formulario accesible de 4 campos (dos de ellos `<select>`), con `label for`/`id`, `aria-describedby` y validación nativa (`required`, `minlength`, `min`, `max`).
 
### CSS (Tarea 3)
 
- Mobile-First con `@media (min-width: …)`.
- CSS Grid para la estructura global (`body`, secciones, tarjetas) y Flexbox para los componentes.
- Variables en `:root` para colores, tipografía, espaciados, sombras y transiciones.
- Unidades relativas (`rem`, `%`, `vh`).
- Zonas táctiles de 48 × 48 px como mínimo y márgenes de 16 px con los bordes de la pantalla.
- Feedback visual en enlaces, botones, tarjetas, chips y filas de la tabla.
- Estados de foco y validación visibles (`:focus-visible`, `[aria-invalid]`) y acciones no permitidas deshabilitadas.
- Indicador de sección activa en la navegación.
 
### JavaScript (Tarea 4)
 
| Requisito | Implementación |
| --- | --- |
| Buscador o filtro dinámico | Autocompletado de ingredientes, ordenación de resultados y filtro en vivo de la tabla del planificador |
| Control de colapso | Menú ☰ plegable en móvil y acordeón de curiosidades en el detalle |
| Ajuste de vista | Modo claro/oscuro y tamaño de letra (A− / A+), guardados en `localStorage` |
| API asíncrona | `fetch` con `async/await` dentro de `try…catch`, con estados de carga, error y sin resultados |
 
### Despliegue (Tarea 5)
 
Repositorio conectado a Vercel con despliegue automático en cada `push` a `main`.
 
---
 
## Estructura del proyecto
 
```
/
├── index.html
├── README.md
├── LICENSE                  -- Licencia MIT
├── vercel.json              -- Cabeceras de seguridad para el despliegue
├── css/
│   └── styles.css
├── js/
│   ├── main.js              -- Punto de entrada: arranca los módulos
│   ├── ui.js                -- Menú, sección activa, tamaño de letra y modo oscuro
│   ├── buscador.js          -- Autocompletado, chips y selector de país
│   ├── autocompletado.js    -- Componente de autocompletado reutilizable
│   ├── recetas.js           -- Resultados, paginación y ventana de detalle
│   ├── planificador.js      -- Formulario validado, tabla y filtro
│   ├── api.js               -- Peticiones a TheMealDB
│   ├── diccionario.js       -- Traducciones español ↔ inglés
│   ├── datos.js             -- Ingredientes y países de la API traducidos
│   └── utils.js             -- Funciones auxiliares
└── assets/
    ├── logo.svg
    ├── favicon.svg
    ├── boceto-mobile.jpg
    ├── boceto-desktop.jpg
    └── capturas/
```
---
 
## Validación W3C

| Validador                                                                                                                                         | Resultado                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| [HTML (Nu Html Checker)](https://validator.w3.org/nu/?doc=https%3A%2F%2Fkoku-six.vercel.app%2F)                                                   | 0 errores, 0 advertencias            |
| [CSS (W3C CSS Validator)](https://jigsaw.w3.org/css-validator/validator?uri=https%3A%2F%2Fkoku-six.vercel.app%2Fcss%2Fstyles.css&profile=css3svg) | 0 errores · CSS nivel 3 + SVG válido |

Las advertencias del validador CSS se deben a que no puede comprobar las variables CSS de forma estática.

![Validación HTML](./assets/capturas/08_validacion_html.png)

![Validación CSS](./assets/capturas/09_validacion_css.png)

### Compatibilidad entre navegadores

La aplicación se ha probado en cuatro navegadores, con el mismo aspecto y comportamiento en todos. Las capturas muestran la vista principal en escritorio.

| Chrome                                     | Safari                                     |
| ------------------------------------------ | ------------------------------------------ |
| ![Chrome](./assets/capturas/10_chrome.png) | ![Safari](./assets/capturas/11_safari.png) |

| Firefox                                      | Brave                                    |
| -------------------------------------------- | ---------------------------------------- |
| ![Firefox](./assets/capturas/12_firefox.png) | ![Brave](./assets/capturas/13_brave.png) |

---

## Seguridad

Aunque es una aplicación sin servidor propio ni base de datos (por lo que no le afecta la inyección SQL), se han aplicado estas medidas:

- **Protección frente a XSS:** todo el contenido de la API o del usuario se inserta con `textContent` y `createElement`, nunca con `innerHTML`.
- **Validación de URLs externas:** los enlaces e imágenes que llegan de la API solo se usan si son `https`, lo que bloquea enlaces del tipo `javascript:`.
- **Datos guardados:** el plan almacenado en `localStorage` se valida al cargarse y se descartan los elementos con formato incorrecto.
- **Parámetros codificados:** los valores enviados a la API pasan por `encodeURIComponent`.
- **Enlaces externos** con `rel="noopener"`.
- **Cabeceras HTTP** configuradas en `vercel.json`:
  - `Content-Security-Policy`: solo permite scripts propios y conexiones a TheMealDB y Google Fonts.
  - `X-Frame-Options: DENY` y `frame-ancestors 'none'`: impiden que la web se incruste en otras páginas.
  - `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`.

**Resultado del análisis:** nota **A+** en [securityheaders.com](https://securityheaders.com/?q=https%3A%2F%2Fkoku-six.vercel.app&followRedirects=on) (diciembre de 2026).

---

## Ejecutar en local

Los scripts son módulos ES, así que la web debe abrirse desde un servidor local, no con doble clic:

1. Clona el repositorio: `git clone https://github.com/antoniodoble/koku.git`
2. Ábrelo en VS Code y, con la extensión **Live Server**, elige **Open with Live Server** sobre `index.html`.

---

## Limitaciones y próximas mejoras

### Idioma de las instrucciones de preparación

La interfaz, los ingredientes, los países y las categorías están en español, pero las instrucciones de preparación se muestran en inglés, tal como las ofrece TheMealDB, y así se indica en la ventana de detalle.

Se ha decidido mantenerlas en su idioma original por estos motivos:

- **No se pueden traducir de antemano:** la API contiene miles de recetas que se consultan en tiempo real, a diferencia de los ingredientes y países, que forman una lista cerrada y se tradujeron una sola vez.
- **Una traducción de calidad requiere un servidor:** los servicios profesionales (como DeepL o Google Cloud Translation) necesitan una clave privada que no puede incluirse en el código del navegador sin exponerla. Haría falta una función de servidor, algo que queda fuera del alcance de este proyecto, centrado en HTML, CSS y JavaScript del lado del cliente.
- **Las alternativas gratuitas sin clave** tienen límites diarios de uso y una calidad de traducción que no garantiza una buena experiencia.

### Próximas mejoras

Una vez evaluado el proyecto, está previsto añadir soporte multiidioma (**español, inglés y alemán**):

1. **Interfaz:** archivos de traducción por idioma y uso de las APIs nativas `Intl` para plurales y formatos.
2. **Datos de referencia:** nombres de países con `Intl.DisplayNames` y traducción de los ingredientes al alemán.
3. **Instrucciones de preparación:** traducción con DeepL mediante una función de servidor en Vercel que proteja la clave y guarde en caché las traducciones.

---

## Declaración Transparente de IA

Durante el proyecto he utilizado **Claude (Anthropic)** como asistente de forma continuada. Lo declaro con detalle:

| Fase          | Uso de la IA                                                                                                                                                                                                                                                                                                           |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planificación | Revisión del enunciado para confirmar los requisitos                                                                                                                                                                                                                                                                   |
| Diseño        | Ajustes de accesibilidad en mis bocetos (contraste WCAG y tamaño táctil de 48 px)                                                                                                                                                                                                                                      |
| Git y GitHub  | Apoyo puntual en el flujo de ramas y en la resolución de incidencias                                                                                                                                                                                                                                                   |
| Código        | Generación del HTML, CSS y JavaScript a partir de mis bocetos e indicaciones. Yo lo integré por partes en commits progresivos, utilizando diferentes ramas para cada feat, lo probé en escritorio y móvil, detecté errores (búsqueda por país, límite de resultados, ingredientes no encontrados) y decidí las mejoras |
| Traducciones  | Traducción al español de los 992 ingredientes y 195 países de la API                                                                                                                                                                                                                                                   |
| Seguridad     | Auditoría del código y configuración de cabeceras HTTP, a petición mía antes del despliegue                                                                                                                                                                                                                            |
| Documentación | Redacción del README a partir de mis capturas y revisión de que cubre todos los puntos del enunciado                                                                                                                                                                                                                   |

**Mi trabajo:** la idea y la temática del proyecto, el diseño inicial de los bocetos y la identidad visual, las decisiones sobre funcionalidades y diseño, la configuración del entorno (VS Code, Git, GitHub y Vercel), la integración del código paso a paso, las pruebas en escritorio y móvil, la detección de errores y la verificación final.

---

## Licencia

- **Código:** [MIT](./LICENSE) © 2026 José Antonio Doble Rodríguez
- **Logo, bocetos y documentación:** [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es)
- **Datos de recetas:** propiedad de [TheMealDB](https://www.themealdb.com), sujetos a sus condiciones de uso

---

## Créditos

- Datos de recetas: [TheMealDB](https://www.themealdb.com)
- Tipografías: [Montserrat](https://fonts.google.com/specimen/Montserrat) e [Inter](https://fonts.google.com/specimen/Inter) (Google Fonts)
