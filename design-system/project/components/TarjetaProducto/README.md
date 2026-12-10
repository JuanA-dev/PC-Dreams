# TarjetaProducto

La unidad del catálogo: foto limpia sobre `fondo-foto`, nombre en dos líneas, tres chips, precio y una acción.

Lo que aporta quien la usa: `img` (la toma de producto en fondo blanco, nunca el flyer con fondo neón), `marca` si se conoce, `nombre` limpio (sin códigos internos tipo «003»), hasta tres `chips`, `price`, `was` opcional y el destino del enlace.

- Toda la tarjeta lleva a la ficha (el enlace del nombre se extiende); «Añadir» y «Comparar» quedan por encima y funcionan sin abrirla.
- Al pasar el puntero sube 2px con `sombra-hover`, la foto hace zoom 1.03 dentro de su marco y aparece «Vista rápida». Con teclado, el mismo estado aparece con el foco.
- Rejilla: 4 columnas a 1440px, 3 a 1024, 2 en móvil; hueco `space-5` (`space-4` en móvil).
- No hacer: texto sobre la foto, más de dos insignias, precios en imagen, «Disponible: undefined».
