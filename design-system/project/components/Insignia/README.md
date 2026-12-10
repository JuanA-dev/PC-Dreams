# Insignia

Una o dos palabras de estado sobre la foto o junto al nombre; cada tono significa algo.

- **Descuento** (`lima` con `sobre-lima`): el porcentaje real calculado entre `was` y `price`, con signo menos y espacio fino: «−43 %». Solo cuando existe un precio anterior.
- **Disponible** (`azul-tenue` con `azul` y un punto): stock confirmado. Si el inventario no está cargado, no se muestra nada; nunca «Disponible: undefined».
- **Variante** (borde `borde-control`): el producto tiene opciones, por ejemplo una impresora con o sin tintas extra.
- **Neutra** (`superficie`): datos de servicio como «Retiro en 24 h».

Lo que aporta quien la usa: un `<span>` con `pd-insignia` y su variante. En tarjeta van dentro de `pd-tarjeta__insignias`, máximo dos.
