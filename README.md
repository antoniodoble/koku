La Salle FP Online · DAW\DAM
M04 Lenguajes de Marcas y Sistemas de Gestión de la Información\
José Antonio Doble Rodríguez\
Diciembre 2026

<p align="center">
  <img src="./assets/logo.svg" alt="Logo de Koku" width="240">
</p>
 
# Koku · コク
 
Aplicación web interactiva para descubrir recetas a partir de los ingredientes que tienes en casa o explorar platos típicos por país, y organizar un planificador semanal de menús y lista de la compra.
 
Desarrollada con HTML5, CSS3 y JavaScript Vanilla, sin librerías ni frameworks.
 
## Tabla de planificación
 
| Requisito | Respuesta |
| --- | --- |
| Temática | Recetario interactivo y planificador semanal de comidas |
| Objetivo | Buscar recetas por ingredientes o por país, consultar el detalle de cada plato (ingredientes, preparación, estimación nutricional y curiosidades) y gestionar un planificador de menús y compras |
| Target | Personas que cocinan en casa y buscan ideas rápidas: estudiantes, jóvenes que se independizan y familias (18–55 años) |
| Alcance | Global |
| Nombre del sitio | Koku (コク, en japonés «sabor profundo») |
| Logo | [`./assets/logo.svg`](./assets/logo.svg) · favicon: [`./assets/favicon.svg`](./assets/favicon.svg) |
| Paleta de colores | Escala de grises: Negro `#111111`, Gris oscuro `#4A4A4A`, Gris medio `#767676`, Gris claro `#D9D9D9`, Gris fondo `#F2F2F2`, Blanco `#FFFFFF` |
| API externa | TheMealDB · `https://www.themealdb.com/api/json/v1/1/` |
| Tipografía principal | Montserrat (H1 2rem / 32px, H2 1.5rem / 24px, H3 1.125rem / 18px) |
| Tipografía secundaria | Inter (párrafos 1rem / 16px) |
| Repositorio GitHub | https://github.com/antoniodoble/koku |
| Despliegue Vercel | _ _ |
 
## Paleta de colores
 
### Modo claro
 
| Rol | Color | Contraste |
| --- | --- | --- |
| Texto, líneas, botón principal | Negro `#111111` | 18,9:1 sobre blanco |
| Texto secundario, metadatos | Gris oscuro `#4A4A4A` | 8,9:1 sobre blanco |
| Texto auxiliar, marcadores | Gris medio `#767676` | 4,5:1 (solo sobre blanco) |
| Bordes suaves, fondos de imagen | Gris claro `#D9D9D9` | Solo fondo o borde |
| Fondo de chips y de página | Gris fondo `#F2F2F2` | Solo fondo |
| Fondo principal | Blanco `#FFFFFF` | — |
 
### Modo oscuro
 
| Rol | Color | Contraste |
| --- | --- | --- |
| Fondo | `#111111` | — |
| Superficies | `#1C1C1C` | — |
| Texto | `#F2F2F2` | 16,9:1 sobre el fondo |
| Texto auxiliar | `#9A9A9A` | 6,7:1 sobre el fondo |
| Bordes | `#4A4A4A` | Solo borde |
 
## Bocetos
 
Diseño Mobile-First y su versión de escritorio.
 
| Móvil | Escritorio |
| --- | --- |
| ![Boceto móvil](./assets/boceto-mobile.jpg) | ![Boceto escritorio](./assets/boceto-desktop.jpg) |
 
## Estructura del proyecto
 
```
/
├── index.html
├── README.md
├── css/
│   └── styles.css
├── js/
│   └── main.js
└── assets/
    ├── logo.svg
    ├── favicon.svg
    ├── boceto-mobile.jpg
    └── boceto-desktop.jpg
```
 
## Funcionamiento
 
_En desarrollo.
 
## Declaración Transparente de IA
 
| Herramienta | Uso |
| --- | --- |
|  |
