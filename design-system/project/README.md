PC Dreams es una tienda de tecnología en Quito (Av. Río Coca y Amazonas, Centro Comercial Droira) que vende cómputo, impresión, periféricos, energía y hogar inteligente, con retiro en el local y envíos a todo el país. Este sistema toma su personalidad del logo: la píldora azul con el disco «pc», la palabra «dreams» y el filete verde lima que la subraya. Es una propuesta de rediseño para su catálogo en línea.

## Contenido y voz

- Escribe en español de Ecuador, de tú, en frases cortas que se pueden decir en voz alta en el mostrador: «Retiro en tienda en 24 horas», «Diferido hasta 24 meses con tarjeta».
- Usa minúsculas de oración en todo: titulares, botones, chips y categorías. Nunca mayúsculas sostenidas («DISCOS SÓLIDOS», «AV. RIO COCA…»).
- Nombra cada producto con la fórmula **tipo + marca + modelo + dato clave**: «Monitor curvo gamer MSI 24" 144 Hz», «SSD Kingston NV3 2 TB NVMe PCIe 4.0». Sin códigos internos al inicio («001», «003»), sin «(copia)», sin espacios ni caracteres invisibles al final.
- Escribe precios en el formato que ya usa la tienda: «$333.00». Escribe especificaciones con coma decimal y espacio antes de la unidad: «15,6"», «0,74 galones», «144 Hz», «2 TB».
- Convierte las descripciones con viñetas ✅ y emojis en filas de ficha (`pd-ficha`): etiqueta a la izquierda, dato a la derecha. Sin emojis en la interfaz.
- No repitas en cada producto los datos de la tienda (dirección, teléfonos, formas de pago): van una sola vez en la cabecera, el pie y el pedido.
- Promete solo lo que la tienda ya ofrece: retiro en 24 horas, envíos por Servientrega, diferido a 3, 6, 9, 12, 18 y 24 meses, garantía. Nada de reseñas, cifras ni sellos que la tienda no tenga.
- Botones con verbo y objeto: «Añadir al pedido», «Ver monitores», «Enviar pedido por WhatsApp». Nunca «Ver más» ni «Click aquí».

## Color

- Usa `fondo` para la página y `superficie` para bandas alternas, el panel de filtros y la barra de avisos. Las tarjetas, cajones y modales van en `superficie-elevada`.
- `azul` es el azul medido del logo: solo para el botón principal, enlaces, el filtro activo y el anillo de foco. `azul-profundo` es su estado hover y presionado. El texto sobre esos rellenos es `sobre-azul`, nunca blanco escrito a mano.
- `lima` es el filete del logo. Úsalo en dos lugares: la raya corta bajo cada titular de sección (`EncabezadoSeccion`) y la insignia de descuento, con texto `sobre-lima`. Nunca como texto ni como fondo grande.
- Texto en `tinta`; secundario en `tinta-suave`. Ambos superan 4.5:1 sobre `fondo`, `superficie` y `superficie-elevada` en los dos temas.
- Bordes de campos y casillas en `borde-control` (3:1); filetes decorativos en `linea`.
- Toda foto de producto va sobre `fondo-foto`, blanco en ambos temas, porque las tomas traen fondo blanco.
- No uses verde Kyte, violeta, degradados ni fondos neón en la interfaz: el color fuerte lo ponen los productos.

## Tipografía

- Una sola familia, Albert Sans (Google Fonts, pesos 400 a 600), cargada por `components/bundle.css`.
- Titulares en peso 400 con tracking negativo: `display` solo para el h1 de portada, `titulo-1` para el nombre en la ficha, `titulo-2` para titulares de sección, `titulo-3` para subtítulos en cajones.
- Texto corrido en `cuerpo`; nombre en tarjeta en `cuerpo-fuerte`, dos líneas como máximo; notas en `pequeno`; chips e insignias en `etiqueta`.
- Precios en `precio` y `precio-grande`, peso 600, cifras tabulares; el anterior en `precio-anterior`, tachado y en `tinta-suave`.

## Forma, espacio y profundidad

- La píldora del logo es la forma de la marca: botones, chips, insignias, buscador y el contenedor del logo usan `radius-pill`.
- Tarjetas y paneles en `radius-md`; cajón, vista rápida y comparador en `radius-lg`; campos y miniaturas en `radius-sm`.
- Escala de espacio de 4px: `space-4` dentro de tarjetas, `space-5` entre tarjetas en escritorio, `space-7` de margen lateral, `space-9` entre secciones grandes.
- Contenido a 1344px de ancho máximo con márgenes de 48px; en móvil, 16px. Rejilla de productos de 4 columnas a 1440px, 3 a 1024px y 2 en móvil.
- Sin sombras en reposo. `sombra-hover` solo cuando el puntero está sobre una tarjeta enlazada; `sombra-flotante` para lo que flota (cajón, vista rápida, resultados del buscador, barra de comparar).

## Movimiento

- Al pasar el puntero: la tarjeta sube 2px, su foto se acerca a 1.03 dentro del marco en 600ms, el nombre se subraya y aparece «Vista rápida». Los botones suben 1px y al presionarlos bajan y se encogen a .985. Los enlaces dibujan su subrayado de izquierda a derecha y la flecha avanza 3px.
- Cajones y modales entran en 240ms desde su borde; los resultados del buscador aparecen sin animación.
- Nada se mueve por hacer scroll, nada rota en carrusel y los avisos no cambian solos.
- Con `prefers-reduced-motion` todo queda quieto y visible.
- Foco de teclado: anillo sólido de 2px en `azul`, separado 2px del control, visible en ambos temas.

## Fotografía de producto

- La primera foto de cada producto es la toma limpia en fondo blanco, cuadrada, de 900px o más. La tienda ya tiene esa toma para 40 de sus 43 productos: hoy está en tercer o cuarto lugar, detrás del flyer.
- El flyer con fondo neón, marca de agua y mascota (ver `assets/Material actual`) queda como última foto de la galería o para redes sociales. Nunca como foto principal ni en tarjetas.
- Sin texto incrustado en la foto principal («GRATIS», «Regreso a clases», precios): las promociones son insignias y banners editables.
- Faltan tomas limpias de la memoria RAM Lexar 32 GB, el disco externo ADATA 1 TB y el regulador Quasad.

## Logo

- Usa `assets/Logos/logo-pcdreams-recorte.png` dentro de la píldora `pd-logo` (fondo `fondo-foto`), a 40px de alto en la cabecera y nunca por debajo de 32px.
- No lo recolorees, no lo estires, no le pongas sombra ni lo coloques sobre fotos o fondos de color sin la píldora.
- El archivo disponible es un JPG de 1009 × 840 px con fondo blanco: hace falta una versión vectorial (SVG) con fondo transparente, una versión de una tinta y un favicon con solo el disco «pc».

## Iconografía

- Iconos de línea de 24px, trazo 1,8 a 2px, puntas redondeadas, en `currentColor`: lupa, carrito, cerrar, flecha. Están dibujados en los componentes `Buscador` y `Cabecera`.
- Sin emojis como iconos. Las formas de pago y redes se nombran en texto hasta contar con los logotipos oficiales de cada marca.

## Accesibilidad

- Todo control mide 44px de alto en táctil y tiene nombre accesible; los botones de solo icono llevan `aria-label`.
- Los filtros son `fieldset` con `legend`; los chips de filtro usan `aria-pressed`; el buscador es un `listbox` que se maneja con flechas, Enter y Escape.
- El cajón del pedido y la vista rápida atrapan el foco y se cierran con Escape.
- Cada foto lleva como texto alternativo el nombre del producto.
