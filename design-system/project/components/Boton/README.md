# Boton

La píldora del logo hecha botón: un verbo y lo que la persona obtiene.

- **Primario** (`azul` con texto `sobre-azul`): una sola acción principal por vista. En la tienda es «Añadir al pedido» o «Enviar pedido por WhatsApp».
- **Secundario** (`superficie-elevada`, borde `borde-control`): acciones de apoyo como «Ver ficha técnica».
- **Texto** (`azul`, sin borde): acciones menores dentro de una fila, como «Comparar» o «Vaciar pedido».
- Tamaños: normal 44px de alto (táctil); `pd-btn--sm` 36px solo dentro de tarjetas en escritorio. `pd-btn--icono` necesita `aria-label`.

Lo que aporta quien lo usa: un `<button>` o `<a>` con las clases `pd-btn` y su variante, y el texto.

Hacer: etiquetas en minúsculas de oración que empiezan con verbo («Ver monitores», «Añadir»).
No hacer: «Ver más», «Click aquí», mayúsculas sostenidas, dos primarios juntos, o cambiar `transform`/`transition` en la página: el botón sube 1px al pasar el puntero y se hunde al presionarlo.
