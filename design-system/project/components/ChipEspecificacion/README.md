# ChipEspecificacion

Dos usos de la misma píldora: el dato técnico que decide la compra, y el filtro de categoría que se puede pulsar.

- **Chip de ficha** (`pd-chip`): tres como máximo por tarjeta, los tres datos que un comprador compara primero (tamaño, frecuencia, capacidad). Texto corto con unidad: «144 Hz», «SSD 128 GB».
- **Chip de filtro** (`pd-chip--filtro`, un `<button>` con `aria-pressed`): fila de categorías encima del catálogo, con el conteo en `pd-chip__n`. El activo pasa a `azul-tenue` con borde `azul`.
- No hacer: chips con frases, más de una línea, o mayúsculas sostenidas como en el catálogo actual («DISCOS SÓLIDOS»).
