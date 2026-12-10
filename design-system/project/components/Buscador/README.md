# Buscador

Búsqueda instantánea en la cabecera: resultados con foto y precio mientras se escribe, sin recargar la página.

- Campo `pd-buscador__campo` (píldora, 44px) con lupa a la izquierda y etiqueta accesible «Buscar productos».
- La lista (`role="listbox"`) muestra hasta 6 productos; las letras que coinciden van en `<mark>` (azul, peso 600). Flechas arriba y abajo mueven la selección; Enter abre la ficha; Escape cierra.
- Sin resultados: una línea en `pd-buscador__vacio` que propone escribir por WhatsApp.
- Lo que aporta quien lo usa: el catálogo (nombre, marca, categoría y chips se buscan sin tildes ni mayúsculas).
