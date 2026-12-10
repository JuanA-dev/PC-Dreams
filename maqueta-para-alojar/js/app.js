/* Maqueta PC Dreams — catálogo interactivo. Sin dependencias. */
(function () {
  'use strict';
  var D = window.CATALOG;
  var P = D.products;
  var CATS = D.categories;
  var byId = {}; P.forEach(function (p, i) { p._i = i; byId[p.id] = p; });
  var catById = {}; CATS.forEach(function (c) { catById[c.id] = c; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fmt = function (n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  var dto = function (p) { return p.was ? Math.round((1 - p.price / p.was) * 100) : 0; };
  var norm = function (s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); };
  var plural = function (n, a, b) { return n + ' ' + (n === 1 ? a : b); };
  var IC = window.ICONOS || {};
  var ico = function (k, cls) { return (IC[k] || '').replace('<svg ', '<svg class="' + (cls || 'icono') + '" '); };

  /* ---------- Estado ---------- */
  var st = { cat: null, brands: new Set(), min: null, max: null, ofertas: false, orden: 'rel', vista: 'rejilla', q: '' };
  var compare = [];
  var cart = [];
  try { cart = JSON.parse(localStorage.getItem('pcd-pedido') || '[]').filter(function (l) { return byId[l.id]; }); } catch (e) { cart = []; }
  function saveCart() { try { localStorage.setItem('pcd-pedido', JSON.stringify(cart)); } catch (e) {} }

  /* ---------- Plantillas ---------- */
  function card(p, i) {
    var d = dto(p);
    var ins = (d ? '<span class="pd-insignia pd-insignia--descuento">' + ico('etiqueta', 'icono icono-latido') + '−' + d + ' %</span>' : '') + (p.variants ? '<span class="pd-insignia pd-insignia--variante">' + ico('regalo', 'icono icono-sacudida') + p.variants.length + ' opciones</span>' : '');
    var chips = (p.chips || []).slice(0, 3).map(function (c) { return '<li class="pd-chip">' + esc(c) + '</li>'; }).join('');
    var add = p.variants
      ? '<button class="pd-btn pd-btn--primario pd-btn--sm" type="button" data-quick="' + p.id + '">Elegir obsequio</button>'
      : '<button class="pd-btn pd-btn--primario pd-btn--sm pd-btn--agregar" type="button" data-add="' + p.id + '">' + ico('mas', 'icono icono-mas') + 'Añadir</button>';
    return '<article class="pd-tarjeta" data-id="' + p.id + '" data-aparece style="--d: ' + (((i || 0) % 4) * 70) + 'ms">' +
      '<a class="pd-tarjeta__foto" href="#producto-' + p.id + '" tabindex="-1" aria-hidden="true"><img src="' + p.imgs[0] + '" alt="" loading="lazy" decoding="async" width="900" height="900"></a>' +
      '<div class="pd-tarjeta__insignias">' + ins + '</div>' +
      '<div class="pd-tarjeta__cuerpo">' +
        '<span class="pd-tarjeta__marca">' + esc(p.brand || catById[p.cat].name) + '</span>' +
        '<h3 class="pd-tarjeta__nombre"><a href="#producto-' + p.id + '">' + esc(p.name) + '</a></h3>' +
        '<ul class="pd-chips">' + chips + '</ul>' +
        '<div class="pd-precio"><span class="pd-precio__actual">' + fmt(p.price) + '</span>' + (p.was ? '<span class="pd-precio__anterior"><span class="oculto">Antes </span>' + fmt(p.was) + '</span>' : '') + '</div>' +
        '<div class="pd-tarjeta__pie"><button class="pd-btn pd-btn--secundario pd-btn--sm pd-tarjeta__rapida" type="button" data-quick="' + p.id + '">' + ico('ojo', 'icono icono-salto') + 'Vista rápida</button>' + add + '</div>' +
      '</div></article>';
  }

  /* ---------- Filtros ---------- */
  function matchesQ(p, q) {
    if (!q) return true;
    var hay = norm([p.name, p.brand || '', catById[p.cat].name, p.sub, (p.chips || []).join(' ')].join(' '));
    return norm(q).split(/\s+/).filter(Boolean).every(function (t) { return hay.indexOf(t) > -1; });
  }
  function pass(p, skip) {
    if (skip !== 'cat' && st.cat && p.cat !== st.cat) return false;
    if (skip !== 'brand' && st.brands.size && !st.brands.has(p.brand)) return false;
    if (st.min != null && p.price < st.min) return false;
    if (st.max != null && p.price > st.max) return false;
    if (skip !== 'ofertas' && st.ofertas && !p.was) return false;
    if (!matchesQ(p, st.q)) return false;
    return true;
  }
  function sorted(list, orden) {
    var l = list.slice();
    var by = {
      rel: function (a, b) { return (dto(b) > 0) - (dto(a) > 0) || a._i - b._i; },
      asc: function (a, b) { return a.price - b.price; },
      desc: function (a, b) { return b.price - a.price; },
      dto: function (a, b) { return dto(b) - dto(a) || a.price - b.price; },
      az: function (a, b) { return a.name.localeCompare(b.name, 'es'); }
    }[orden || st.orden];
    return l.sort(by);
  }

  function renderFilters() {
    var catCount = {}; P.forEach(function (p) { if (pass(p, 'cat')) catCount[p.cat] = (catCount[p.cat] || 0) + 1; });
    var totalCat = Object.keys(catCount).reduce(function (a, k) { return a + catCount[k]; }, 0);
    $('#f-categorias').innerHTML = '<label class="pd-check"><input type="radio" name="fc" value=""' + (!st.cat ? ' checked' : '') + '> Todas <span class="pd-check__n">' + totalCat + '</span></label>' +
      CATS.map(function (c) { return '<label class="pd-check"><input type="radio" name="fc" value="' + c.id + '"' + (st.cat === c.id ? ' checked' : '') + '> ' + esc(c.name) + ' <span class="pd-check__n">' + (catCount[c.id] || 0) + '</span></label>'; }).join('');
    var bc = {}; P.forEach(function (p) { if (p.brand && pass(p, 'brand')) bc[p.brand] = (bc[p.brand] || 0) + 1; });
    var brands = Array.from(new Set(P.map(function (p) { return p.brand; }).filter(Boolean))).sort(function (a, b) { return (bc[b] || 0) - (bc[a] || 0) || a.localeCompare(b); });
    var visibles = st.todasMarcas ? brands : brands.filter(function (b, i) { return i < 6 || st.brands.has(b); });
    $('#f-marcas').innerHTML = visibles.map(function (b) { return '<label class="pd-check"><input type="checkbox" value="' + esc(b) + '"' + (st.brands.has(b) ? ' checked' : '') + (bc[b] ? '' : ' disabled') + '> ' + esc(b) + ' <span class="pd-check__n">' + (bc[b] || 0) + '</span></label>'; }).join('') +
      (brands.length > 6 ? '<button class="pd-btn pd-btn--texto pd-btn--sm ver-marcas" type="button" data-todas-marcas aria-expanded="' + !!st.todasMarcas + '">' + (st.todasMarcas ? 'Ver menos marcas' : 'Ver las ' + brands.length + ' marcas') + '</button>' : '');
    $('#n-ofertas').textContent = P.filter(function (p) { return p.was && pass(p, 'ofertas'); }).length;
    $('#f-ofertas').checked = st.ofertas;
    $('#chips-cat').innerHTML = '<button class="pd-chip pd-chip--filtro" type="button" data-chipcat="" aria-pressed="' + !st.cat + '">Todo<span class="pd-chip__n">' + totalCat + '</span></button>' +
      CATS.map(function (c) { return '<button class="pd-chip pd-chip--filtro" type="button" data-chipcat="' + c.id + '" aria-pressed="' + (st.cat === c.id) + '"' + (!catCount[c.id] && st.cat !== c.id ? ' disabled' : '') + '>' + esc(c.name) + '<span class="pd-chip__n">' + (catCount[c.id] || 0) + '</span></button>'; }).join('');
  }

  function renderCatalog() {
    renderFilters();
    var list = sorted(P.filter(function (p) { return pass(p); }));
    var g = $('#rejilla-catalogo');
    soltar(g); g.innerHTML = list.map(card).join('');
    g.classList.toggle('is-lista', st.vista === 'lista');
    $('#vacio').hidden = list.length > 0;
    var bits = [plural(list.length, 'producto', 'productos')];
    if (st.q) bits.push('para «' + esc(st.q) + '» <button class="pd-btn pd-btn--texto pd-btn--sm" type="button" data-quitar-q>Quitar búsqueda</button>');
    $('#conteo').innerHTML = bits.join(' ');
    revelar();
  }

  function renderHome() {
    var orden = ['laptop-hp-15', 'monitor-msi-24-curvo', 'ssd-kingston-nv3-2tb', 'hub-8en1', 'monitor-hp-20', 'ram-32gb-ddr4-sodimm', 'generador-1500w', 'generador-1200w'];
    var ofertas = P.filter(function (p) { return p.was; }).sort(function (a, b) { return (orden.indexOf(a.id) + 1 || 99) - (orden.indexOf(b.id) + 1 || 99); });
    var maxDto = Math.max.apply(null, ofertas.map(dto));
    $('#rejilla-ofertas').innerHTML = ofertas.map(card).join('');
    var rep = { computo: 'laptop-hp-15', impresion: 'epson-3en1-inalambrica', perifericos: 'tableta-010', conectividad: 'hub-3en1', energia: 'ups-sat-ur1000', hogar: 'fire-tv-4k-max', relojes: 'fossil-grant' };
    var tiles = CATS.map(function (c, i) {
      var ps = P.filter(function (p) { return p.cat === c.id; });
      var min = Math.min.apply(null, ps.map(function (p) { return p.price; }));
      return '<li><a class="categoria" href="#categoria-' + c.id + '" data-aparece style="--d: ' + ((i % 4) * 70) + 'ms"><span><span class="categoria__nombre">' + esc(c.name) + '</span><span class="categoria__info">' + plural(ps.length, 'producto', 'productos') + ' · desde ' + fmt(min) + '</span></span><span class="categoria__foto"><img src="' + byId[rep[c.id]].imgs[0] + '" alt="" loading="lazy" width="900" height="900"></span></a></li>';
    });
    tiles.push('<li><a class="categoria categoria--ofertas" href="#categoria-ofertas" data-aparece style="--d: 210ms"><span><span class="categoria__nombre">Ofertas</span><span class="categoria__info">' + plural(ofertas.length, 'producto', 'productos') + ' hasta −' + maxDto + ' %</span></span><span class="categoria__foto"><img src="' + byId['ssd-kingston-nv3-2tb'].imgs[0] + '" alt="" loading="lazy" width="900" height="900"></span></a></li>');
    $('#rejilla-categorias').innerHTML = tiles.join('');
    var menu = CATS.map(function (c) { return '<li><a href="#categoria-' + c.id + '">' + esc(c.name) + '</a></li>'; });
    menu.push('<li><a class="menu__ofertas" href="#categoria-ofertas">Ofertas</a></li>');
    $('#menu-categorias').innerHTML = menu.join('');
    $('#pie-categorias').innerHTML = CATS.map(function (c) { return '<li><a href="#categoria-' + c.id + '">' + esc(c.name) + '</a></li>'; }).join('');
    $$('[data-redes]').forEach(function (ul) { ul.innerHTML = redes(ul.dataset.redes); });
    $('[data-whatsapp]').innerHTML = ico('whatsapp');
  }

  /* ---------- Producto (página y vista rápida) ---------- */
  function gallery(p) {
    var thumbs = p.imgs.map(function (src, i) { return '<li><button type="button" aria-label="Foto ' + (i + 1) + ' de ' + p.imgs.length + '"' + (i === 0 ? ' aria-current="true"' : '') + ' data-foto="' + src + '"><img src="' + src + '" alt=""></button></li>'; }).join('');
    return '<div class="pd-galeria"><ul class="pd-galeria__miniaturas">' + thumbs + '</ul><div class="pd-galeria__principal" role="button" tabindex="0" aria-label="Acercar foto"><img src="' + p.imgs[0] + '" alt="' + esc(p.name) + '"></div></div>';
  }
  function infoBlock(p, headingTag, headingId) {
    var d = dto(p);
    var variants = p.variants ? '<fieldset class="variantes"><legend>Obsequio incluido</legend>' + p.variants.map(function (v, i) {
      return '<label><input type="radio" name="var-' + p.id + '-' + headingId + '" value="' + i + '"' + (i === 0 ? ' checked' : '') + '><span>' + esc(v.label) + '</span><strong class="pd-num">' + fmt(v.price) + '</strong></label>'; }).join('') + '</fieldset>' : '';
    return '<div class="producto__info" data-producto="' + p.id + '">' +
      '<p class="producto__marca">' + esc(p.brand ? p.brand + ' · ' + p.sub : p.sub) + '</p>' +
      '<' + headingTag + ' class="titulo-1" id="' + headingId + '">' + esc(p.name) + '</' + headingTag + '>' +
      '<div class="pd-precio pd-precio--grande"><span class="pd-precio__actual" data-precio>' + fmt(p.price) + '</span>' + (p.was ? '<span class="pd-precio__anterior"><span class="oculto">Antes </span>' + fmt(p.was) + '</span><span class="pd-insignia pd-insignia--descuento">−' + d + ' %</span>' : '') +
      '<span class="pd-precio__nota">' + (p.was ? 'Ahorras ' + fmt(p.was - p.price) + ' · ' : '') + 'Diferido hasta 24 meses con tarjeta</span></div>' +
      variants +
      '<div class="producto__compra"><div class="pd-cantidad" role="group" aria-label="Cantidad"><button type="button" aria-label="Quitar uno" data-qty="-1" disabled>−</button><output aria-live="polite">1</output><button type="button" aria-label="Agregar uno" data-qty="1">+</button></div>' +
      '<button class="pd-btn pd-btn--primario pd-btn--agregar" type="button" data-add-detalle="' + p.id + '">' + ico('mas', 'icono icono-mas') + 'Añadir al pedido</button></div>' +
      '<label class="producto__comparar"><input type="checkbox" data-compare="' + p.id + '"' + (compare.indexOf(p.id) > -1 ? ' checked' : '') + '> Comparar con otros productos de ' + esc(catById[p.cat].name.toLowerCase()) + '</label>' +
      '<ul class="producto__servicio"><li>Retiro en Av. Río Coca y Amazonas en 24 horas</li><li>Envío a todo el país por Servientrega</li><li>Equipo con garantía</li></ul>' +
      (p.note ? '<p class="wa-nota">' + esc(p.note) + '</p>' : '') +
      '</div>';
  }
  function specsTable(p) {
    return '<table class="pd-ficha"><tbody>' + p.specs.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function renderProduct(id) {
    var p = byId[id];
    var v = $('#vista-producto');
    if (!p) { location.hash = '#inicio'; return; }
    var rel = P.filter(function (o) { return o.cat === p.cat && o.id !== p.id; }).slice(0, 4);
    v.innerHTML = '<div class="wrap producto">' +
      '<ol class="migas"><li><a href="#inicio">Inicio</a></li><li><a href="#categoria-' + p.cat + '">' + esc(catById[p.cat].name) + '</a></li><li aria-current="page">' + esc(p.sub) + '</li></ol>' +
      '<div class="producto__rejilla"><div>' + gallery(p) +
        '<div class="producto__ficha"><h2 class="titulo-3">Ficha técnica</h2>' + specsTable(p) + '</div></div>' +
        infoBlock(p, 'h1', 'producto-h') + '</div>' +
      (rel.length ? '<section class="relacionados" aria-labelledby="rel-h"><div class="pd-encabezado"><h2 class="pd-encabezado__titulo" id="rel-h">Más en ' + esc(catById[p.cat].name) + '</h2><p class="pd-encabezado__lado"><a class="pd-link" href="#categoria-' + p.cat + '">Ver toda la categoría <span class="pd-flecha">→</span></a></p></div><div class="rejilla">' + rel.map(card).join('') + '</div></section>' : '') +
      '</div>';
    $('#vista-inicio').hidden = true; $('#vista-categoria').hidden = true; v.hidden = false;
    document.title = p.name + ' · PC Dreams (propuesta)';
    window.scrollTo(0, 0);
    var h = $('#producto-h'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    marcarMenu(p.cat); revelar();
  }

  /* ---------- Página de categoría ---------- */
  var cst = { id: null, sub: null, orden: 'rel' };
  function catList() { return P.filter(function (p) { return cst.id === 'ofertas' ? !!p.was : p.cat === cst.id; }); }
  function subOf(p) { return cst.id === 'ofertas' ? p.cat : p.sub; }
  function subName(s) { return cst.id === 'ofertas' ? catById[s].name : s; }
  var ORDENES = [['rel', 'Recomendados'], ['asc', 'Precio: menor a mayor'], ['desc', 'Precio: mayor a menor'], ['dto', 'Mayor descuento'], ['az', 'Nombre A–Z']];
  function renderCategory(id) {
    if (id !== 'ofertas' && !catById[id]) { location.hash = '#inicio'; return; }
    if (cst.id !== id) { cst.id = id; cst.sub = null; cst.orden = 'rel'; }
    var all = catList();
    var nombre = id === 'ofertas' ? 'Ofertas' : catById[id].name;
    var precios = all.map(function (p) { return p.price; });
    var info = id === 'ofertas'
      ? plural(all.length, 'producto rebajado', 'productos rebajados') + ', hasta −' + Math.max.apply(null, all.map(dto)) + ' %'
      : plural(all.length, 'producto', 'productos') + ' de ' + fmt(Math.min.apply(null, precios)) + ' a ' + fmt(Math.max.apply(null, precios));
    var otras = CATS.filter(function (c) { return c.id !== id; }).map(function (c) { return '<li><a class="pd-chip pd-chip--filtro" href="#categoria-' + c.id + '">' + esc(c.name) + '</a></li>'; });
    if (id !== 'ofertas') otras.push('<li><a class="pd-chip pd-chip--filtro" href="#categoria-ofertas">Ofertas</a></li>');
    var v = $('#vista-categoria');
    soltar(v);
    v.innerHTML = '<div class="wrap categoria-pagina">' +
      '<ol class="migas"><li><a href="#inicio">Inicio</a></li><li aria-current="page">' + esc(nombre) + '</li></ol>' +
      '<div class="categoria-pagina__cabeza"><h1 class="titulo-1 categoria-pagina__titulo" id="categoria-h">' + esc(nombre) + '</h1><p class="categoria-pagina__info">' + info + '</p></div>' +
      '<div class="barra-catalogo"><div class="pd-chips chips-cat" role="group" aria-label="Tipo de producto" id="chips-sub"></div>' +
      '<div class="barra-catalogo__der"><label class="orden"><span>Ordenar</span><select class="pd-campo pd-select" id="orden-cat">' + ORDENES.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('') + '</select></label></div></div>' +
      '<div class="rejilla rejilla--categoria" id="rejilla-categoria"></div>' +
      '<nav class="otras-categorias" aria-labelledby="otras-h" data-aparece><h2 class="titulo-3" id="otras-h">Otras categorías</h2><ul class="pd-chips">' + otras.join('') + '</ul></nav>' +
      '</div>';
    $('#vista-inicio').hidden = true; $('#vista-producto').hidden = true; v.hidden = false;
    document.title = nombre + ' · PC Dreams (propuesta)';
    window.scrollTo(0, 0);
    var h = $('#categoria-h'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    marcarMenu(id);
    renderCategoryGrid();
  }
  function renderCategoryGrid() {
    var all = catList();
    var subs = [], cuenta = {};
    all.forEach(function (p) { var s = subOf(p); if (!s) return; if (!cuenta[s]) { cuenta[s] = 0; subs.push(s); } cuenta[s]++; });
    if (cst.id !== 'ofertas') { var ref = catById[cst.id].subs || []; subs.sort(function (a, b) { return (ref.indexOf(a) + 1 || 99) - (ref.indexOf(b) + 1 || 99); }); }
    var chips = $('#chips-sub');
    chips.hidden = subs.length < 2;
    chips.innerHTML = '<button class="pd-chip pd-chip--filtro" type="button" data-subcat="" aria-pressed="' + !cst.sub + '">Todo<span class="pd-chip__n">' + all.length + '</span></button>' +
      subs.map(function (s) { return '<button class="pd-chip pd-chip--filtro" type="button" data-subcat="' + esc(s) + '" aria-pressed="' + (cst.sub === s) + '">' + esc(subName(s)) + '<span class="pd-chip__n">' + cuenta[s] + '</span></button>'; }).join('');
    var list = sorted(all.filter(function (p) { return !cst.sub || subOf(p) === cst.sub; }), cst.orden);
    var g = $('#rejilla-categoria');
    soltar(g); g.innerHTML = list.map(card).join('');
    $('#orden-cat').value = cst.orden;
    revelar();
  }
  function openQuick(id) {
    var p = byId[id]; var dlg = $('#dialogo-rapida');
    dlg.innerHTML = '<div class="modal__cabeza"><h2 id="rapida-h">Vista rápida</h2><button class="pd-btn pd-btn--texto pd-btn--sm" type="button" data-cerrar>Cerrar</button></div>' +
      '<div class="modal__cuerpo rapida"><div>' + gallery(p) + '</div><div>' + infoBlock(p, 'h3', 'rapida-nombre') +
      '<div class="producto__ficha" style="margin-top:24px">' + specsTable(p) + '</div><p style="margin-top:16px"><a class="pd-link" href="#producto-' + p.id + '" data-cerrar>Ver la ficha completa <span class="pd-flecha">→</span></a></p></div></div>';
    dlg.showModal();
  }

  /* ---------- Pedido ---------- */
  function lineKey(l) { return l.id + '|' + (l.v == null ? '' : l.v); }
  function priceOf(l) { var p = byId[l.id]; return p.variants && l.v != null ? p.variants[l.v].price : p.price; }
  function addToCart(id, qty, v) {
    var p = byId[id]; if (p.variants && v == null) v = 0;
    var key = id + '|' + (v == null ? '' : v);
    var l = cart.find(function (x) { return lineKey(x) === key; });
    if (l) l.qty = Math.min(9, l.qty + qty); else cart.push({ id: id, v: v == null ? null : v, qty: qty });
    saveCart(); renderCart(); rebotarCarrito();
    toast('<img src="' + p.imgs[0] + '" alt=""><span>Añadido: ' + esc(p.name) + '</span><button class="pd-btn pd-btn--sm" type="button" data-abrir-pedido>Ver pedido</button>');
  }
  function renderCart() {
    var n = cart.reduce(function (a, l) { return a + l.qty; }, 0);
    var total = cart.reduce(function (a, l) { return a + priceOf(l) * l.qty; }, 0);
    var c = $('#contador'); c.hidden = n === 0; c.textContent = n;
    $('#abrir-pedido').setAttribute('aria-label', 'Abrir pedido, ' + plural(n, 'producto', 'productos'));
    $('#pedido-h').textContent = n ? 'Tu pedido · ' + plural(n, 'producto', 'productos') : 'Tu pedido';
    $('#pedido-vacio').hidden = n > 0; $('#pedido-pie').hidden = n === 0;
    $('#pedido-lista').innerHTML = cart.map(function (l, i) {
      var p = byId[l.id];
      return '<li class="pd-linea"><img src="' + p.imgs[0] + '" alt=""><div><p class="pd-linea__nombre">' + esc(p.name) + '</p>' + (l.v != null ? '<p class="pd-linea__variante">' + esc(p.variants[l.v].label) + '</p>' : '') +
        '<div class="pd-linea__fila"><div class="pd-cantidad pd-cantidad--sm" role="group" aria-label="Cantidad de ' + esc(p.name) + '"><button type="button" aria-label="Quitar uno" data-linea="' + i + '" data-delta="-1"' + (l.qty === 1 ? ' disabled' : '') + '>−</button><output>' + l.qty + '</output><button type="button" aria-label="Agregar uno" data-linea="' + i + '" data-delta="1"' + (l.qty === 9 ? ' disabled' : '') + '>+</button></div>' +
        '<span class="pd-num" style="font-weight:600">' + fmt(priceOf(l) * l.qty) + '</span></div><button class="pd-linea__quitar" type="button" data-quitar="' + i + '">Quitar</button></div></li>';
    }).join('');
    $('#pedido-total').textContent = fmt(total);
    var bar = $('#barra-movil'); bar.hidden = n === 0;
    $('#barra-movil-n').textContent = plural(n, 'producto', 'productos');
    $('#barra-movil-total').textContent = fmt(total);
  }
  function rebotarCarrito() { var b = $('#abrir-pedido'); b.classList.remove('is-rebote'); void b.offsetWidth; b.classList.add('is-rebote'); }
  $('#abrir-pedido').addEventListener('animationend', function (e) { if (e.animationName === 'rebote-carrito') this.classList.remove('is-rebote'); });
  function openCart() { var d = $('#dialogo-pedido'); if (!d.open) d.showModal(); }
  function whatsappMessage() {
    var entrega = $('input[name="entrega"]:checked').value === 'retiro' ? 'Retiro en tienda (Av. Río Coca y Amazonas)' : 'Envío nacional por Servientrega';
    var lines = cart.map(function (l) { var p = byId[l.id]; return '• ' + l.qty + ' × ' + p.name + (l.v != null ? ' (' + p.variants[l.v].label + ')' : '') + ' — ' + fmt(priceOf(l) * l.qty); });
    var total = cart.reduce(function (a, l) { return a + priceOf(l) * l.qty; }, 0);
    return 'Hola PC Dreams, quiero hacer este pedido:\n\n' + lines.join('\n') + '\n\nSubtotal: ' + fmt(total) + '\nEntrega: ' + entrega + '\n\n¿Me confirman disponibilidad y forma de pago?';
  }
  function openWhatsapp(general) {
    var msg = general ? 'Hola PC Dreams, quiero información sobre un producto.' : whatsappMessage(); var dlg = $('#dialogo-whatsapp');
    dlg.innerHTML = '<div class="modal__cabeza"><h2 id="wa-h">Mensaje listo para WhatsApp</h2><button class="pd-btn pd-btn--texto pd-btn--sm" type="button" data-cerrar>Cerrar</button></div>' +
      '<div class="modal__cuerpo"><p class="wa-nota">En la tienda publicada, este botón abre WhatsApp de ventas con el mensaje escrito. En esta maqueta no se envía nada.</p><p class="wa-mensaje" id="wa-texto">' + esc(msg) + '</p>' +
      '<button class="pd-btn pd-btn--primario pd-btn--bloque" type="button" id="wa-copiar">Copiar el mensaje</button></div>';
    closeDialogs();
    dlg.showModal();
  }

  /* ---------- Redes ---------- */
  var REDES = [['whatsapp', 'WhatsApp'], ['instagram', 'Instagram'], ['facebook', 'Facebook'], ['tiktok', 'TikTok']];
  function redes(tam) {
    var lista = tam === 'grande' ? REDES : REDES.slice(1);
    return lista.map(function (r, i) {
      return '<li><a class="red red--' + tam + '" href="#" data-red="' + r[0] + '" style="--n: ' + i + '"' + (tam === 'grande' ? '' : ' aria-label="' + r[1] + ' de PC Dreams"') + '>' + ico(r[0]) + (tam === 'grande' ? '<span>' + r[1] + '</span>' : '') + '</a></li>';
    }).join('');
  }

  /* ---------- Aparición al desplazarse (de ida y de vuelta) ---------- */
  var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (ents) {
    ents.forEach(function (e) { e.target.classList.toggle('is-visible', e.isIntersecting); });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }) : null;
  if (io) document.documentElement.classList.add('js-aparece');
  function revelar() { if (!io) return; $$('[data-aparece]:not([data-obs])').forEach(function (el) { el.setAttribute('data-obs', ''); io.observe(el); }); }
  function soltar(root) { if (!io) return; $$('[data-obs]', root).forEach(function (el) { io.unobserve(el); }); }
  function marcarMenu(id) {
    $$('#menu-categorias a').forEach(function (a) { if (id && a.getAttribute('href') === '#categoria-' + id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }

  /* ---------- Comparador ---------- */
  function renderCompare() {
    var bar = $('#comparar-barra');
    bar.hidden = compare.length === 0;
    var fotos = compare.map(function (id) { return '<li><img src="' + byId[id].imgs[0] + '" alt="' + esc(byId[id].name) + '"></li>'; });
    for (var i = compare.length; i < 3; i++) fotos.push('<li class="pd-comparar-barra__vacio" aria-hidden="true"></li>');
    $('#comparar-fotos').innerHTML = fotos.join('');
    $('#comparar-texto').textContent = compare.length + ' de 3 para comparar' + (compare.length ? ' · ' + catById[byId[compare[0]].cat].name : '');
    var b = $('#comparar-abrir'); b.disabled = compare.length < 2; b.textContent = compare.length < 2 ? 'Elige otro' : 'Comparar ' + compare.length;
    $$('[data-compare]').forEach(function (cb) { cb.checked = compare.indexOf(cb.dataset.compare) > -1; });
  }
  function toggleCompare(id, on) {
    var i = compare.indexOf(id);
    if (on && i < 0) {
      if (compare.length && byId[compare[0]].cat !== byId[id].cat) { toast('<span>Compara productos de la misma categoría: ahora estás comparando ' + esc(catById[byId[compare[0]].cat].name) + '.</span>'); renderCompare(); return; }
      if (compare.length >= 3) { toast('<span>Puedes comparar hasta 3 productos a la vez.</span>'); renderCompare(); return; }
      compare.push(id);
    } else if (!on && i > -1) compare.splice(i, 1);
    renderCompare();
  }
  function openCompare() {
    var ps = compare.map(function (id) { return byId[id]; });
    var labels = []; ps.forEach(function (p) { p.specs.forEach(function (r) { if (labels.indexOf(r[0]) < 0) labels.push(r[0]); }); });
    var get = function (p, l) { var r = p.specs.find(function (x) { return x[0] === l; }); return r ? r[1] : '—'; };
    var row = function (label, vals) { var diff = new Set(vals).size > 1; return '<tr' + (diff ? ' class="is-diferente"' : '') + '><th scope="row">' + esc(label) + '</th>' + vals.map(function (v) { return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; };
    var head = '<tr><th scope="col"><span class="oculto">Dato</span></th>' + ps.map(function (p) { return '<th scope="col"><img src="' + p.imgs[0] + '" alt="">' + esc(p.name) + '</th>'; }).join('') + '</tr>';
    var body = row('Precio', ps.map(function (p) { return fmt(p.price); })) + row('Marca', ps.map(function (p) { return p.brand || '—'; })) + labels.map(function (l) { return row(l, ps.map(function (p) { return get(p, l); })); }).join('');
    var foot = '<tr><th scope="row"><span class="oculto">Acción</span></th>' + ps.map(function (p) { return '<td>' + (p.variants ? '<button class="pd-btn pd-btn--secundario pd-btn--sm" type="button" data-quick="' + p.id + '">Elegir opción</button>' : '<button class="pd-btn pd-btn--primario pd-btn--sm" type="button" data-add="' + p.id + '">Añadir</button>') + '</td>'; }).join('') + '</tr>';
    var dlg = $('#dialogo-comparar');
    dlg.innerHTML = '<div class="modal__cabeza"><h2 id="comparar-h">Comparar ' + esc(catById[ps[0].cat].name.toLowerCase()) + '</h2><button class="pd-btn pd-btn--texto pd-btn--sm" type="button" data-cerrar>Cerrar</button></div>' +
      '<div class="modal__cuerpo"><p class="wa-nota">Las filas resaltadas son las que cambian entre productos.</p><div class="comparar-tabla-caja"><table class="pd-tabla-comparar"><thead>' + head + '</thead><tbody>' + body + foot + '</tbody></table></div></div>';
    dlg.showModal();
  }

  /* ---------- Aviso ---------- */
  var toastTimer;
  function toast(html) {
    var t = $('#toast'); t.innerHTML = html; t.hidden = false; t.classList.remove('is-visible'); void t.offsetWidth; t.classList.add('is-visible');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 4200);
  }

  /* ---------- Buscador ---------- */
  var q = $('#q'), qList = $('#q-lista'), qSel = -1, qItems = [];
  function highlight(name, query) {
    var chars = name.split(''); var base = chars.map(function (c) { return norm(c).charAt(0) || c; }).join('');
    var marks = new Array(chars.length).fill(false);
    norm(query).split(/\s+/).filter(Boolean).forEach(function (t) { var i = base.indexOf(t); if (i > -1) for (var k = i; k < i + t.length; k++) marks[k] = true; });
    var out = '', open = false;
    chars.forEach(function (c, i) { if (marks[i] && !open) { out += '<mark>'; open = true; } if (!marks[i] && open) { out += '</mark>'; open = false; } out += esc(c); });
    return out + (open ? '</mark>' : '');
  }
  function renderSearch() {
    var val = q.value.trim();
    if (!val) { closeSearch(); return; }
    var res = P.filter(function (p) { return matchesQ(p, val); });
    qItems = res.slice(0, 6); qSel = -1;
    var html = qItems.map(function (p, i) { return '<li class="pd-buscador__item" role="option" id="q-op-' + i + '" aria-selected="false" data-ir="' + p.id + '"><img src="' + p.imgs[0] + '" alt=""><span>' + highlight(p.name, val) + '</span><span class="pd-num">' + fmt(p.price) + '</span></li>'; }).join('');
    if (!res.length) html = '<li class="pd-buscador__vacio">Sin resultados para «' + esc(val) + '». Prueba con la marca o el tipo de equipo, o pregunta por WhatsApp: la tienda trae equipos bajo pedido.</li>';
    else if (res.length > 6 || true) html += '<li class="pd-buscador__item" role="option" id="q-op-todos" aria-selected="false" data-ver-todos style="grid-template-columns:1fr"><span class="pd-link">Ver ' + plural(res.length, 'resultado', 'resultados') + ' en el catálogo <span class="pd-flecha">→</span></span></li>';
    qList.innerHTML = html; qList.hidden = false; q.setAttribute('aria-expanded', 'true');
  }
  function closeSearch() { qList.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); qSel = -1; }
  function moveSel(d) {
    var opts = $$('[role="option"]', qList); if (!opts.length) return;
    qSel = (qSel + d + opts.length) % opts.length;
    opts.forEach(function (o, i) { o.setAttribute('aria-selected', String(i === qSel)); });
    q.setAttribute('aria-activedescendant', opts[qSel].id);
  }
  function searchAll(val) { st.q = val; st.cat = null; closeSearch(); goCatalog(); }
  q.addEventListener('input', renderSearch);
  q.addEventListener('focus', function () { if (q.value.trim()) renderSearch(); });
  q.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (qList.hidden) renderSearch(); moveSel(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveSel(-1); }
    else if (e.key === 'Escape') { closeSearch(); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      var opt = $$('[role="option"]', qList)[qSel];
      if (opt && opt.dataset.ir) { location.hash = '#producto-' + opt.dataset.ir; closeSearch(); q.blur(); }
      else if (q.value.trim()) searchAll(q.value.trim());
    }
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('#buscador')) closeSearch(); });
  qList.addEventListener('mousedown', function (e) { e.preventDefault(); });
  qList.addEventListener('click', function (e) {
    var it = e.target.closest('[data-ir]'); if (it) { location.hash = '#producto-' + it.dataset.ir; closeSearch(); q.blur(); return; }
    if (e.target.closest('[data-ver-todos]')) searchAll(q.value.trim());
  });

  /* ---------- Navegación ---------- */
  function showHome() { $('#vista-producto').hidden = true; $('#vista-categoria').hidden = true; $('#vista-inicio').hidden = false; marcarMenu(null); document.title = 'PC Dreams · Tienda de tecnología en Quito (propuesta de rediseño)'; }
  function goCatalog() {
    if ($('#vista-inicio').hidden) showHome();
    renderCatalog();
    if (location.hash !== '#catalogo') { try { history.pushState(null, '', '#catalogo'); } catch (e) {} }
    $('#catalogo').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  function route() {
    var h = location.hash;
    if (h.indexOf('#producto-') === 0) { renderProduct(decodeURIComponent(h.slice(10))); return; }
    if (h.indexOf('#categoria-') === 0) { renderCategory(decodeURIComponent(h.slice(11))); return; }
    var wasProduct = $('#vista-inicio').hidden;
    showHome();
    if (h === '#inicio' || h === '') { if (wasProduct || h === '#inicio') window.scrollTo(0, 0); return; }
    var el = document.getElementById(h.slice(1)); if (el && wasProduct) el.scrollIntoView();
  }
  window.addEventListener('hashchange', route);

  /* ---------- Eventos ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var a;
    if ((a = t.closest('[data-cat]'))) { e.preventDefault(); st.cat = a.dataset.cat; st.ofertas = false; closeDialogs(); goCatalog(); return; }
    if ((a = t.closest('[data-filtro-ofertas]'))) { e.preventDefault(); st.ofertas = true; st.cat = null; goCatalog(); return; }
    if ((a = t.closest('[data-chipcat]'))) { st.cat = a.dataset.chipcat || null; renderCatalog(); return; }
    if ((a = t.closest('[data-carrusel]'))) { var paso = +a.dataset.carrusel; irA(actual + paso, paso); return; }
    if ((a = t.closest('[data-ir-diapo]'))) { irA(+a.dataset.irDiapo); return; }
    if (t.closest('#carrusel-pausa')) { ponerPausa(!carrusel.classList.contains('is-pausado')); return; }
    if ((a = t.closest('[data-subcat]'))) { cst.sub = a.dataset.subcat || null; renderCategoryGrid(); return; }
    if (t.closest('[data-whatsapp]')) { openWhatsapp(true); return; }
    if ((a = t.closest('[data-red]'))) {
      e.preventDefault();
      if (a.dataset.red === 'whatsapp') { openWhatsapp(true); return; }
      var red = REDES.filter(function (r) { return r[0] === a.dataset.red; })[0][1];
      toast('<span>En la tienda publicada, este enlace abre el ' + red + ' de PC Dreams.</span>'); return;
    }
    if ((a = t.closest('[data-add]'))) { addToCart(a.dataset.add, 1); return; }
    if ((a = t.closest('[data-quick]'))) { closeDialogs(); openQuick(a.dataset.quick); return; }
    if ((a = t.closest('[data-abrir-pedido]')) || t.closest('#abrir-pedido')) { $('#toast').hidden = true; openCart(); return; }
    if ((a = t.closest('[data-limpiar]')) || t.closest('#limpiar')) { clearFilters(); return; }
    if (t.closest('[data-quitar-q]')) { st.q = ''; q.value = ''; renderCatalog(); return; }
    if ((a = t.closest('[data-add-detalle]'))) {
      var box = a.closest('.producto__info'); var p = byId[a.dataset.addDetalle];
      var qty = +box.querySelector('.pd-cantidad output').textContent; var vr = box.querySelector('.variantes input:checked');
      addToCart(p.id, qty, vr ? +vr.value : null);
      var dq = $('#dialogo-rapida'); if (dq.open) dq.close();
      return;
    }
    if ((a = t.closest('[data-qty]'))) {
      var grp = a.closest('.pd-cantidad'); var out = grp.querySelector('output'); var n = Math.max(1, Math.min(9, +out.textContent + +a.dataset.qty));
      out.textContent = n; grp.querySelector('[data-qty="-1"]').disabled = n === 1; grp.querySelector('[data-qty="1"]').disabled = n === 9; return;
    }
    if ((a = t.closest('[data-delta]'))) { var l = cart[+a.dataset.linea]; l.qty = Math.max(1, Math.min(9, l.qty + +a.dataset.delta)); saveCart(); renderCart(); return; }
    if ((a = t.closest('[data-quitar]'))) { cart.splice(+a.dataset.quitar, 1); saveCart(); renderCart(); return; }
    if (t.closest('#vaciar')) { cart = []; saveCart(); renderCart(); return; }
    if (t.closest('#enviar-whatsapp')) { openWhatsapp(); return; }
    if (t.closest('#wa-copiar')) {
      var txt = $('#wa-texto').textContent; var btn = $('#wa-copiar');
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { btn.textContent = 'Mensaje copiado'; }, function () { btn.textContent = 'Selecciona el texto para copiarlo'; });
      return;
    }
    if (t.closest('#comparar-abrir')) { openCompare(); return; }
    if (t.closest('#comparar-limpiar')) { compare = []; renderCompare(); return; }
    if ((a = t.closest('[data-foto]'))) {
      var gal = a.closest('.pd-galeria'); var main = gal.querySelector('.pd-galeria__principal');
      main.querySelector('img').src = a.dataset.foto; main.classList.remove('is-zoom');
      $$('[data-foto]', gal).forEach(function (b) { b.setAttribute('aria-current', String(b === a)); }); return;
    }
    if ((a = t.closest('.pd-galeria__principal'))) { a.classList.toggle('is-zoom'); return; }
    if ((a = t.closest('[data-vista]'))) { st.vista = a.dataset.vista; $$('[data-vista]').forEach(function (b) { b.setAttribute('aria-pressed', String(b === a)); }); renderCatalog(); return; }
    if (t.closest('[data-todas-marcas]')) { st.todasMarcas = !st.todasMarcas; renderFilters(); $('[data-todas-marcas]').focus(); return; }
    if (t.closest('#abrir-filtros')) { $('#filtros-caja').classList.add('is-abierto'); $('#cerrar-filtros').focus(); return; }
    if (t.closest('#cerrar-filtros')) { $('#filtros-caja').classList.remove('is-abierto'); $('#abrir-filtros').focus(); return; }
    if ((a = t.closest('[data-cerrar]'))) { var dlg = a.closest('dialog'); if (dlg) dlg.close(); if (a.hasAttribute('data-ir-catalogo')) goCatalog(); return; }
    if (t.tagName === 'DIALOG') { t.close(); }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.dataset.compare) { toggleCompare(t.dataset.compare, t.checked); return; }
    if (t.name === 'fc') { st.cat = t.value || null; renderCatalog(); return; }
    if (t.closest('#f-marcas')) { if (t.checked) st.brands.add(t.value); else st.brands.delete(t.value); renderCatalog(); return; }
    if (t.id === 'f-ofertas') { st.ofertas = t.checked; renderCatalog(); return; }
    if (t.id === 'orden') { st.orden = t.value; renderCatalog(); return; }
    if (t.id === 'orden-cat') { cst.orden = t.value; renderCategoryGrid(); return; }
    if (t.name && t.name.indexOf('var-') === 0) { var box = t.closest('.producto__info'); var p = byId[box.dataset.producto]; box.querySelector('[data-precio]').textContent = fmt(p.variants[+t.value].price); }
  });
  ['#f-min', '#f-max'].forEach(function (s) { $(s).addEventListener('input', function () { var v = parseFloat($(s).value); st[s === '#f-min' ? 'min' : 'max'] = isNaN(v) ? null : v; renderCatalog(); }); });
  document.addEventListener('keydown', function (e) {
    var m = e.target.closest && e.target.closest('.pd-galeria__principal');
    if (m && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); m.classList.toggle('is-zoom'); }
    if (e.key === 'Escape' && $('#filtros-caja').classList.contains('is-abierto')) $('#filtros-caja').classList.remove('is-abierto');
  });
  document.addEventListener('mousemove', function (e) {
    var m = e.target.closest && e.target.closest('.pd-galeria__principal.is-zoom'); if (!m) return;
    var r = m.getBoundingClientRect(); m.querySelector('img').style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%';
  });
  function clearFilters() { st.cat = null; st.brands.clear(); st.min = st.max = null; st.ofertas = false; st.q = ''; q.value = ''; $('#f-min').value = ''; $('#f-max').value = ''; renderCatalog(); }
  function closeDialogs() { $$('dialog[open]').forEach(function (d) { d.close(); }); }

  /* ---------- Carrusel del inicio ---------- */
  var DIAPOS = [
    { fondo: '#eef2e2', id: 'laptop-hp-15', ante: 'Laptop HP 15"', titulo: 'Para la oficina y la universidad.', detalle: 'SSD de 128 GB y 8 GB de RAM, con Windows 11.', href: '#producto-laptop-hp-15', cta: 'Ver la laptop' },
    { fondo: '#f3f6fa', id: 'epson-4en1-color', ante: 'Impresoras Epson', titulo: 'Con resma o tintas de obsequio.', detalle: '4 modelos inalámbricos; el obsequio se elige en la ficha.', href: '#categoria-impresion', cta: 'Ver impresoras', desde: 'impresion' },
    { fondo: '#fcefe4', id: 'generador-1500w', ante: 'Energía', titulo: 'Que un apagón no detenga tu trabajo.', detalle: 'Generadores, reguladores y UPS para la casa y la oficina.', href: '#categoria-energia', cta: 'Ver energía', desde: 'energia' },
    { fondo: '#e8eef8', id: 'ssd-kingston-nv3-2tb', ante: 'Kingston NV3 2 TB', titulo: 'Más espacio y más velocidad.', detalle: 'SSD NVMe PCIe 4.0 para laptops y computadores de escritorio.', href: '#producto-ssd-kingston-nv3-2tb', cta: 'Ver el SSD' }
  ];
  var carrusel = $('#carrusel'), escenario = $('#carrusel-escenario'), puntos = $('#carrusel-puntos'), pausaBtn = $('#carrusel-pausa');
  var sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var total = DIAPOS.length + 1;
  escenario.insertAdjacentHTML('beforeend', DIAPOS.map(function (d, i) {
    var p = byId[d.id];
    var precio = d.desde
      ? 'Desde <strong class="pd-num">' + fmt(Math.min.apply(null, P.filter(function (x) { return x.cat === d.desde; }).map(function (x) { return x.price; }))) + '</strong>'
      : '<strong class="pd-num">' + fmt(p.price) + '</strong>' + (p.was ? '<s class="pd-num">' + fmt(p.was) + '</s><span class="pd-insignia pd-insignia--descuento">−' + dto(p) + ' %</span>' : '');
    return '<article class="carrusel__diapo" style="--fondo-diapo: ' + d.fondo + '" aria-roledescription="diapositiva" aria-label="' + (i + 2) + ' de ' + total + '" aria-hidden="true" inert>' +
      '<div class="wrap carrusel__rejilla"><div class="carrusel__texto">' +
      '<p class="carrusel__antetitulo">' + esc(d.ante) + '</p><h2 class="carrusel__titulo">' + esc(d.titulo) + '</h2>' +
      '<p class="carrusel__sub">' + esc(d.detalle) + '</p><p class="carrusel__precio">' + precio + '</p>' +
      '<div class="carrusel__acciones"><a class="pd-btn pd-btn--primario" href="' + d.href + '">' + esc(d.cta) + ' <span class="pd-flecha" aria-hidden="true">→</span></a></div></div>' +
      '<a class="carrusel__foto" href="' + d.href + '" tabindex="-1" aria-hidden="true"><img src="' + p.imgs[0] + '" alt="" width="900" height="900" loading="lazy"></a></div></article>';
  }).join(''));
  var diapos = $$('.carrusel__diapo', escenario), actual = 0;
  puntos.innerHTML = diapos.map(function (d, i) { return '<button class="carrusel__punto" type="button" data-ir-diapo="' + i + '" aria-label="Ir a la diapositiva ' + (i + 1) + ' de ' + total + '"><span></span></button>'; }).join('');
  function marcarPuntos() {
    $$('.carrusel__punto', puntos).forEach(function (b, i) {
      var on = i === actual;
      b.classList.toggle('is-activo', on);
      if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      var barra = b.firstChild;
      barra.style.animation = 'none';
      void barra.offsetWidth;
      barra.style.animation = '';
    });
  }
  function irA(n, dir) {
    n = (n + diapos.length) % diapos.length;
    if (n === actual) return;
    var sal = diapos[actual], ent = diapos[n];
    dir = dir || (n > actual ? 1 : -1);
    sal.classList.remove('is-activa'); sal.setAttribute('aria-hidden', 'true'); sal.inert = true;
    ent.classList.add('is-activa'); ent.removeAttribute('aria-hidden'); ent.inert = false;
    if (!sinMovimiento && ent.animate) {
      var op = { duration: 700, easing: 'cubic-bezier(.3, 0, .2, 1)' };
      sal.classList.add('is-saliendo');
      ent.animate([{ transform: 'translateX(' + (dir * 100) + '%)' }, { transform: 'translateX(0)' }], op);
      sal.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-dir * 100) + '%)' }], op).onfinish = function () { sal.classList.remove('is-saliendo'); };
    }
    actual = n;
    marcarPuntos();
  }
  function ponerPausa(v) {
    carrusel.classList.toggle('is-pausado', v);
    pausaBtn.setAttribute('aria-pressed', String(v));
    pausaBtn.setAttribute('aria-label', v ? 'Reproducir el carrusel' : 'Pausar el carrusel');
  }
  if (sinMovimiento) carrusel.classList.add('sin-auto');
  puntos.addEventListener('animationend', function (e) { if (e.animationName === 'carrusel-progreso' && !sinMovimiento) irA(actual + 1, 1); });
  carrusel.addEventListener('mouseenter', function () { carrusel.classList.add('is-detenido'); });
  carrusel.addEventListener('mouseleave', function () { carrusel.classList.remove('is-detenido'); });
  carrusel.addEventListener('focusin', function () { carrusel.classList.add('is-detenido'); });
  carrusel.addEventListener('focusout', function (e) { if (!carrusel.contains(e.relatedTarget)) carrusel.classList.remove('is-detenido'); });
  carrusel.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); irA(actual + 1, 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); irA(actual - 1, -1); }
  });
  var x0 = null;
  escenario.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') x0 = e.clientX; });
  escenario.addEventListener('pointercancel', function () { x0 = null; });
  escenario.addEventListener('pointerup', function (e) {
    if (x0 == null) return;
    var dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) irA(actual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
  });
  marcarPuntos();

  /* ---------- Filtros fijos ---------- */
  var cajaFiltros = $('#filtros-caja');
  function ajustarFiltros() {
    var cab = $('#cabecera').getBoundingClientRect().height;
    var top = Math.min(cab + 16, window.innerHeight - cajaFiltros.offsetHeight - 24);
    cajaFiltros.style.setProperty('--filtros-top', Math.round(top) + 'px');
  }
  if ('ResizeObserver' in window) new ResizeObserver(ajustarFiltros).observe(cajaFiltros);
  window.addEventListener('resize', ajustarFiltros);

  /* ---------- Inicio ---------- */
  renderHome(); renderCatalog(); renderCart(); renderCompare(); route(); revelar();
  requestAnimationFrame(function () { requestAnimationFrame(function () { document.documentElement.classList.add('is-entered'); }); });
})();
