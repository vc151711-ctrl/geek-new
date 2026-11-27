# GeekNew — Catálogo de Productos Tecnológicos

Sitio web de comercio electrónico tipo catálogo para la tienda de tecnología **GeekNew**, desarrollado íntegramente con **HTML5 semántico**, **CSS3 modular** y **JavaScript ES6 puro**, sin frameworks externos.

## Funcionalidades principales

- **Inicio (`index.html`)**: Presentación de la tienda, producto insignia, 6 categorías principales con conteo dinámico y selección de productos destacados.
- **Catálogo (`catalogo.html`)**: 20 productos cargados dinámicamente desde `data/productos.json` con precios en **Pesos Mexicanos (MXN)**, búsqueda en tiempo real, filtros combinables por categoría, rango de precios en MXN y favoritos, además de ordenamiento por precio o nombre.
- **Detalle del producto (`producto.html`)**: Ficha completa con fotografía, categoría, disponibilidad en tiempo real, especificaciones técnicas, selector de cantidad, botón de carrito, favoritos, enlace directo de consulta por **WhatsApp (`3329256959`)** y productos relacionados.
- **Carrito (`carrito.html`)**: Persistencia en `localStorage`, control de cantidades respetando el stock disponible, eliminación de artículos, cálculo automático en MXN (envío gratuito desde $4,500 MXN), envío directo del pedido por **WhatsApp (`3329256959`)** y confirmación de compra.
- **Favoritos**: Guardado persistente en `localStorage` con sincronización automática de contadores en la barra de navegación.
- **Tema Oscuro / Claro**: Diseño principal en negro obsidiana y morado oscuro, con cambio a modo claro persistente en `localStorage`.
- **Contacto (`contacto.html`)**: Información de contacto (Tel: `3310127136`, Ubicación: `Av. Terranova 450 Lunes a Viernes 09:00 - 18:30`), mensajería directa por **WhatsApp (`3329256959`)** y formulario validado.
- **Página 404 (`404.html`)**: Página personalizada para rutas inexistentes.

## Estructura del proyecto

```text
GeekNew/
├── 404.html
├── carrito.html
├── catalogo.html
├── contacto.html
├── index.html
├── producto.html
├── README.md
├── css/
│   ├── base.css
│   ├── components.css
│   ├── pages.css
│   └── variables.css
├── data/
│   └── productos.json
├── img/
│   ├── p1.jpg ... p20.jpg
│   └── p1.svg ... p8.svg
└── js/
    ├── carrito.js
    ├── catalogo.js
    ├── contacto.js
    ├── inicio.js
    ├── main.js
    └── producto.js
```

## Cómo ejecutar el proyecto en local

Debido a que las páginas utilizan `fetch('data/productos.json')` y módulos ES6 (`type="module"`), abre el proyecto desde un servidor HTTP local:

```bash
python3 -m http.server 8080
```
Luego abre `http://localhost:8080` en tu navegador.
