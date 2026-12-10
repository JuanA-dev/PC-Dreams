# PanelFiltros

La columna izquierda del catálogo en escritorio y un cajón a pantalla completa en móvil.

- Grupos en `fieldset` con `legend` en estilo `etiqueta`: Marca, Precio (desde/hasta), Mostrar (solo ofertas) y Ordenar por.
- Cada casilla muestra cuántos productos quedan con ese filtro (`pd-check__n`), y el catálogo se actualiza al instante, sin botón «Aplicar».
- Fondo `superficie`, radio `radius-md`, relleno `space-5`. Campos de 40px con borde `borde-control`; el foco pasa a `azul` con halo `azul-tenue`.
- Lo que aporta quien lo usa: las marcas y conteos que salen del catálogo, y el rango real de precios.
