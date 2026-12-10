# PC Dreams: propuesta de rediseño de la tienda en línea

Propuesta de rediseño para PC Dreams, una tienda de tecnología en Quito que hoy vende en Kyte. Incluye un sistema de diseño sacado del logo y una maqueta navegable de la tienda con sus 43 productos, sus fotos y sus precios actuales.

> Esta maqueta es una propuesta: no es la tienda oficial de PC Dreams y los pedidos no se envían.

## Capturas

**Inicio.** Un carrusel abre con el monitor MSI en oferta y pasa a la laptop HP, las impresoras Epson, energía y el SSD Kingston.

![Inicio de la maqueta con el carrusel](propuesta/img/despues-portada.jpg)

**Página de categoría.** Cada categoría tiene su página, con subcategorías y orden por precio o descuento.

![Categoría Impresión con 4 impresoras](propuesta/img/despues-impresoras.jpg)

**Ficha de producto.** El obsequio de las impresoras es una opción que cambia el precio, en lugar de publicar el mismo producto dos veces.

![Ficha de la impresora Epson 4 en 1](propuesta/img/despues-ficha.jpg)

**En el teléfono, antes y después.** A la izquierda, la tienda actual en Kyte; a la derecha, la maqueta, con el buscador arriba y el total del pedido fijo abajo.

![Comparación en el teléfono](propuesta/img/par-telefono.jpg)

## Qué puede hacer el cliente en la maqueta

- Buscar con sugerencias mientras escribe.
- Recorrer las 7 categorías y filtrar por marca, precio y ofertas.
- Abrir la vista rápida sin salir del listado.
- Comparar hasta 3 productos de la misma categoría.
- Armar el pedido, que se guarda si vuelve más tarde, y ver el mensaje de WhatsApp ya escrito.

## Estructura

| Carpeta | Contenido |
| --- | --- |
| `maqueta/` | La tienda en HTML, CSS y JavaScript, sin dependencias |
| `maqueta-para-alojar/` | La misma maqueta, con el aviso al pie y sin indexar en buscadores, lista para subir a un hosting |
| `design-system/` | Colores, tipografía (Albert Sans), espacios y 13 componentes |
| `propuesta/img/` | Capturas de antes y después |

## Verla en tu computadora

Desde la carpeta del proyecto:

```
python -m http.server 8811
```

y abre http://localhost:8811/maqueta/index.html.

Funciona en computadora, tableta y teléfono (probada en 1440, 1024, 768 y 390 px de ancho).
