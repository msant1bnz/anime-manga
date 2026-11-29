// Interfaz de Anime-Manga
const KEY = 'animanga.v1';
const ICON = {
  bib: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h4v14H4zM10 5h4v14h-4zM16 6l3.5-.8 3 13.6-3.5.8z"/></svg>',
  add: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>',
  cfg: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="color:var(--muted);flex:none"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  back: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  news: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h13v14H6a2 2 0 0 1-2-2z"/><path d="M17 9h3v8a2 2 0 0 1-2 2"/><path d="M7 9h7M7 12.5h7M7 16h4"/></svg>',
  clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  ok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  chev: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="color:var(--dim);flex:none"><path d="M9 5l7 7-7 7"/></svg>'
};

let db = cargar();
const ui = { tab: 'bib', lado: 'anime', vista: 'anime', verOcultos: false, filtro: 'todo', q: '', ficha: null, sheet: null, bq: '', res: null, buscando: false, err: '', enr: null, bajandoNoticias: false };
const NOTICIAS_URL = 'https://raw.githubusercontent.com/msant1bnz/anime-manga/main/noticias.json';
const KEY_NOT = 'animanga.noticias';
let noticias = cargarNoticias();
function cargarNoticias() { try { return JSON.parse(localStorage.getItem(KEY_NOT)) || null; } catch (e) { return null; } }
function ahoraSeg() { return Math.floor(Date.now() / 1000); }
const FMT_LARGO = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', weekday: 'long', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const FMT_CORTO = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const FMT_DIA = new Intl.DateTimeFormat('es-CL', { timeZone: 'America/Santiago', weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
function horaLarga(at) { const t = FMT_LARGO.format(new Date(at * 1000)); return t.charAt(0).toUpperCase() + t.slice(1); }
function horaCorta(at) { return FMT_CORTO.format(new Date(at * 1000)); }
function horaDia(at) { return FMT_DIA.format(new Date(at * 1000)); }
function falta(at) { return '<span data-at="' + at + '">' + esc(faltaTexto(at, ahoraSeg())) + '</span>'; }
let confirmar = null;

function cargar() {
  try { const s = localStorage.getItem(KEY); if (s) { const d = migrar(JSON.parse(s)); if (d) return d; } } catch (e) {}
  return dbInicial(SEED);
}
function guardar() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { toast('No se pudo guardar en el teléfono'); } }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function obra(id) { return db.obras.filter(function (o) { return o.id === id; })[0]; }
function fmt(n) { return n == null ? '?' : String(n); }

// ---------- tema ----------
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
function aplicarTema() {
  const dark = db.tema === 'oscuro' || (db.tema === 'auto' && (!mq || mq.matches));
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = dark ? '#000000' : '#F2F2F7';
}
if (mq && mq.addEventListener) mq.addEventListener('change', aplicarTema);

// ---------- piezas ----------
function cover(o, cls) {
  const ini = esc(iniciales(o.titulo));
  const img = o.cover ? '<img src="' + esc(o.cover) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">' : '';
  return '<div class="cover ' + (cls || '') + '" aria-hidden="true">' + ini + img + '</div>';
}
function coverUrl(url, titulo, cls) { return cover({ cover: url, titulo: titulo }, cls); }

function filaObra(o) {
  if (ui.lado === 'extras') {
    const r = resumenExtras(o);
    return '<button class="li" data-act="abrir" data-id="' + esc(o.id) + '">' + cover(o) +
      '<span class="grow"><span class="t">' + esc(o.titulo) + '</span><span class="sub">' + esc(r.texto) + '</span></span>' +
      '<span class="tag num">' + r.vistos + '/' + r.total + ' vistos</span></button>';
  }
  if (ui.lado === 'manga') {
    const mg = o.manga, avm = avisoManga(o);
    const barm = mg.caps && mg.leido > 0 && mg.estado !== 'terminado' ? '<div class="bar"><i style="width:' + Math.round(100 * Math.min(1, mg.leido / mg.caps)) + '%"></i></div>' : '';
    return '<button class="li" data-act="abrir" data-id="' + esc(o.id) + '">' + cover(o) +
      '<span class="grow"><span class="t">' + esc(o.titulo) + '</span><span class="sub">' + esc(subtitulo(o, 'manga')) + '</span>' +
      (avm ? '<span class="warn">' + esc(avm) + '</span>' : '') + barm + '</span>' +
      '<span class="tag">' + esc(estadoPrincipal(o, 'manga')) + '</span></button>';
  }
  const r = o.anime ? animeResumen(o) : null, av = aviso(o);
  const em = o.anime ? (o.anime.emision || []).map(function (e) { const n = proximoEp(e, ahoraSeg()); return n ? { e: e, n: n } : null; }).filter(Boolean)[0] : null;
  let bar = '';
  if (r && r.enCurso.length && r.enCurso[0].eps) bar = '<div class="bar"><i style="width:' + Math.round(100 * r.enCurso[0].ep / r.enCurso[0].eps) + '%"></i></div>';
  return '<button class="li" data-act="abrir" data-id="' + esc(o.id) + '">' + cover(o) +
    '<span class="grow"><span class="t">' + esc(o.titulo) + '</span><span class="sub">' + esc(subtitulo(o, 'anime')) + '</span>' +
    (em ? '<span class="warn" style="display:flex;gap:4px;align-items:center">' + ICON.clock + 'Ep. ' + em.n.ep + ' · ' + esc(horaCorta(em.n.at)) + '</span>' : av ? '<span class="warn">' + esc(av) + '</span>' : '') + bar + '</span>' +
    '<span class="tag">' + esc(estadoPrincipal(o, 'anime')) + '</span></button>';
}

function listaHTML() {
  const filas = filtrar(db.obras, ui.filtro, ui.q, ui.lado);
  let h = '';
  if (ui.filtro === 'todo' && !ui.q && ui.lado !== 'extras') {
    const v = filas.filter(function (o) { return enCurso(o, ui.lado); });
    if (v.length) h += '<p class="eyebrow">' + (ui.lado === 'manga' ? 'Leyendo' : 'Viendo') + '</p><div class="list">' + v.map(filaObra).join('') + '</div>';
  }
  const lab = filtrosDe(ui.lado).filter(function (f) { return f[0] === ui.filtro; })[0][1];
  h += '<p class="eyebrow">' + esc(ui.q ? 'Resultados' : (ui.filtro === 'todo' ? 'Todo · A–Z' : lab)) + '</p>';
  h += filas.length ? '<div class="list">' + filas.map(filaObra).join('') + '</div>' : '<div class="empty">' + (ui.lado === 'extras' && !ui.q ? 'Todavía no hay extras. Se cargan solos desde AniList en la revisión diaria (o en Ajustes › Revisar todo en AniList).' : 'No hay nada aquí todavía.') + '</div>';
  return h;
}

function pantallaBib() {
  const enr = ui.enr ? '<div class="card" style="flex-direction:row;align-items:center"><div class="spin"></div><span class="small muted">Cargando portadas desde AniList · ' + ui.enr.i + ' de ' + ui.enr.n + '</span></div>' : '';
  const n = ui.lado === 'extras' ? db.obras.filter(function (o) { return extrasDe(o).length; }).length : db.obras.filter(function (o) { return tieneLado(o, ui.lado); }).length;
  return '<div class="row"><h1>Biblioteca</h1><span class="muted num" style="font-size:15px">' + n + (ui.lado === 'manga' ? ' mangas' : ui.lado === 'extras' ? ' con extras' : ' animes') + '</span></div>' +
    '<div class="seg" role="group" aria-label="Ver anime, manga o extras">' + [['anime', 'Anime'], ['manga', 'Manga'], ['extras', 'Extras']].map(function (x) {
      return '<button data-act="lado" data-v="' + x[0] + '" class="' + (ui.lado === x[0] ? 'on' : '') + '" aria-pressed="' + (ui.lado === x[0]) + '">' + x[1] + '</button>';
    }).join('') + '</div>' +
    '<label class="search">' + ICON.search + '<input id="q" type="search" data-in="q" value="' + esc(ui.q) + '" placeholder="Buscar en tu biblioteca" aria-label="Buscar en tu biblioteca" autocomplete="off"></label>' +
    '<div class="chips" role="group" aria-label="Filtrar por estado">' + filtrosDe(ui.lado).map(function (f) {
      return '<button class="chip' + (ui.filtro === f[0] ? ' on' : '') + '" data-act="filtro" data-v="' + f[0] + '" aria-pressed="' + (ui.filtro === f[0]) + '">' + f[1] + '</button>';
    }).join('') + '</div>' + enr + '<div id="lista" style="display:flex;flex-direction:column;gap:8px">' + listaHTML() + '</div>';
}

function barraManga(o) {
  const st = mangaStats(o); if (!st || !st.total || st.hasta == null) return '';
  const segs = segmentosManga(o);
  let pos = 0, segH = '', leg = '';
  segs.forEach(function (s) {
    if (s.ini > pos + 0.001) { segH += '<i style="width:' + ((s.ini - pos) * 100).toFixed(2) + '%"></i>'; leg += '<span style="width:' + ((s.ini - pos) * 100).toFixed(2) + '%"></span>'; }
    const w = (Math.max(s.fin, pos) - Math.max(s.ini, pos)) * 100;
    if (w > 0) {
      segH += '<i style="width:' + w.toFixed(2) + '%;background:' + (s.visto ? 'var(--accent)' : 'var(--accent-soft)') + '"></i>';
      leg += '<span style="width:' + w.toFixed(2) + '%">' + (w > 7 ? esc(s.nombre) : '') + '</span>';
    }
    pos = Math.max(pos, s.fin);
  });
  if (pos < 1) leg += '<span style="flex:1;text-align:right">sin animar</span>';
  const lp = Math.min(100, 100 * st.leido / st.total);
  const mark = st.leido > 0 ? '<div class="ml" style="left:' + Math.min(85, Math.max(15, lp)).toFixed(1) + '%">Leíste hasta ' + st.leido + '</div><div class="mark" style="left:' + lp.toFixed(1) + '%"></div>' : '';
  return '<div class="mbar">' + mark + '<div class="segs">' + segH + '</div><div class="legend">' + leg + '</div></div>';
}

function resumenCard(o) {
  const st = mangaStats(o); if (!o.anime || !st || st.hasta == null) return '';
  let h = '<section class="card"><p class="eyebrow" style="padding:0">Anime vs ' + esc((o.manga.etiqueta || 'manga').toLowerCase()) + '</p>';
  h += '<div style="font-size:20px;font-weight:600;line-height:1.25">El anime llega hasta el cap. <span class="num">' + st.hasta + '</span>' + (st.total ? ' de <span class="num">' + st.total + '</span>' : '') + '</div>';
  h += barraManga(o);
  h += '<div class="grid3">' +
    '<div class="stat"><b>' + (st.sinAnimar == null ? '?' : st.sinAnimar) + '</b><span>caps. sin animar</span></div>' +
    '<div class="stat"><b>' + st.animadosNoLeidos + '</b><span>caps. animados que no has leído</span></div>' +
    '<div class="stat"><b>' + (st.porLeer == null ? '?' : st.porLeer) + '</b><span>caps. por leer en total</span></div></div>';
  if (o.anime.partes.some(function (p) { return p.aprox && !p.anunciada; })) h += '<div class="small muted">Los rangos con ~ son aproximados. Tócalos para corregirlos.</div>';
  return h + '</section>';
}

function filaParte(o, p, i) {
  const det = [];
  if (p.tipo !== 'tv') det.push(TIPOS[p.tipo]);
  if (p.eps && p.tipo !== 'pelicula') det.push(p.eps + ' ep.');
  if (p.desde != null || p.hasta != null) det.push((p.aprox ? '~' : '') + 'caps. ' + fmt(p.desde) + '–' + (p.hasta == null ? '…' : p.hasta));
  if (p.nota) det.push(p.nota);
  let der;
  if (p.anunciada) der = '<span class="small muted">Anunciada</span>';
  else {
    const prog = !p.visto && p.ep > 0 ? '<span class="small acc num">Ep. ' + p.ep + (p.eps ? '/' + p.eps : '') + '</span>' : '';
    der = prog + '<button class="check' + (p.visto ? ' on' : '') + '" data-act="toggleParte" data-i="' + i + '" aria-pressed="' + !!p.visto + '" aria-label="' + (p.visto ? 'Vista: ' : 'Marcar como vista: ') + esc(p.nombre) + '">' + (p.visto ? ICON.ok : '') + '</button>';
  }
  return '<div class="li" style="padding-top:8px;padding-bottom:8px"><button data-act="editParte" data-i="' + i + '" style="flex:1;min-width:0;border:0;background:transparent;text-align:left;padding:4px 0;display:flex;flex-direction:column;gap:2px">' +
    '<span class="t n" style="white-space:normal;font-size:17px' + (p.anunciada ? ';color:var(--muted)' : '') + '">' + esc(p.nombre) + '</span>' +
    (det.length ? '<span class="sub num">' + esc(det.join(' · ')) + '</span>' : '') + '</button>' + der + '</div>';
}

function pantallaFicha() {
  const o = obra(ui.ficha); if (!o) return '<div class="empty">Esta ficha ya no existe.</div>';
  const tags = [];
  if (o.anime) tags.push(FUENTES[o.anime.fuente] === 'Manga' ? 'Anime' : 'Anime · ' + FUENTES[o.anime.fuente].toLowerCase());
  if (o.manga) tags.push((o.manga.etiqueta || 'Manga') + (o.manga.enPublicacion ? ' · en publicación' : (o.manga.caps ? ' · finalizado' : '')));
  let h = '<button class="back" data-act="volver">' + ICON.back + 'Biblioteca</button>' +
    '<div style="display:flex;gap:16px;align-items:flex-end">' + cover(o, 'big') +
    '<div style="display:flex;flex-direction:column;gap:8px;min-width:0"><h1 style="font-size:28px">' + esc(o.titulo) + '</h1>' +
    '<div style="display:flex;gap:6px;flex-wrap:wrap">' + tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div></div></div>';
  const vistas = [];
  if (o.anime) vistas.push(['anime', 'Anime']);
  if (o.manga) vistas.push(['manga', o.manga.etiqueta || 'Manga']);
  vistas.push(['extras', 'Extras']);
  if (vistas.length > 1) h += '<div class="seg" role="group" aria-label="Ver anime, manga o extras">' + vistas.map(function (x) {
    return '<button data-act="vista" data-v="' + x[0] + '" class="' + (ui.vista === x[0] ? 'on' : '') + '" aria-pressed="' + (ui.vista === x[0]) + '">' + esc(x[1]) + '</button>';
  }).join('') + '</div>';
  if (ui.vista === 'extras') return h + extrasFicha(o) + noticiasFicha(o) + botonesFicha();
  const verAnime = ui.vista === 'anime';
  if (verAnime) h += emisionCard(o); else h += resumenCard(o);

  if (!verAnime) {} else if (o.anime) {
    const r = animeResumen(o);
    const ps = partesReales(o), pel = ps.filter(function (p) { return p.tipo === 'pelicula'; }).length;
    const eps = ps.filter(function (p) { return p.tipo !== 'pelicula'; }).reduce(function (a, p) { return a + (p.eps || 0); }, 0);
    const cuenta = !ps.length ? 'sin partes' : [eps ? eps + ' ep.' : '', pel ? pel + (pel > 1 ? ' películas' : ' película') : ''].filter(Boolean).join(' y ') || ps.length + ' partes';
    h += '<section style="display:flex;flex-direction:column;gap:8px"><div class="row" style="padding:0 4px"><p class="eyebrow" style="padding:0">Anime · ' + esc(cuenta) + '</p>' +
      '<button class="tag" data-act="estadoAnime" aria-label="Cambiar estado del anime">' + esc(ESTADOS_ANIME[o.anime.estado]) + '</button></div>' +
      (o.anime.partes.length ? '<div class="list">' + o.anime.partes.map(function (p, i) { return filaParte(o, p, i); }).join('') + '</div>' : '') +
      '<button class="btn ghost" data-act="nuevaParte">Agregar temporada o película</button></section>';
  } else h += '<button class="btn tint" data-act="agregarAnime">Agregar anime a esta ficha</button>';

  if (verAnime) {} else if (o.manga) {
    const mg = o.manga, st = mangaStats(o), et = mg.etiqueta || 'Manga';
    const cab = et + (mg.caps ? ' · ' + mg.caps + ' caps.' : '') + (mg.tomos ? ' · ' + mg.tomos + ' tomos' : '');
    h += '<section style="display:flex;flex-direction:column;gap:8px"><div class="row" style="padding:0 4px"><p class="eyebrow" style="padding:0">' + esc(cab) + '</p>' +
      '<button class="tag" data-act="estadoManga" aria-label="Cambiar estado del ' + esc(et.toLowerCase()) + '">' + esc(ESTADOS_MANGA[mg.estado]) + '</button></div>' +
      '<div class="card"><div class="row"><div><div class="small muted">Vas en el</div><div style="font-size:28px;font-weight:700" class="num">Cap. ' + (mg.leido || 0) + '</div></div>' +
      '<div class="stepper"><button data-act="cap" data-v="-1" aria-label="Restar un capítulo">−</button><button data-act="cap" data-v="1" aria-label="Sumar un capítulo">+</button></div></div>' +
      (mg.caps ? '<div class="bar" style="height:6px"><i style="width:' + (st.pct * 100).toFixed(1) + '%"></i></div>' : '') +
      '<label class="f">Escribir capítulo<input class="field num" type="number" inputmode="numeric" min="0" data-ch="leido" value="' + (mg.leido || 0) + '"></label>';
    if (st.hasta != null && mg.leido < st.hasta) h += '<button class="btn" data-act="leerHasta" style="color:var(--accent-text)">Marcar hasta donde llega el anime (cap. ' + st.hasta + ')</button>';
    else if (st.hasta != null && st.total && mg.leido >= st.hasta && mg.leido < st.total) h += '<div class="small muted">Vas al día con el anime. Lo que sigue (caps. ' + (st.hasta + 1) + '–' + st.total + ') aún no está animado.</div>';
    if (mg.nota) h += '<div class="small muted">' + esc(mg.nota) + '</div>';
    h += '<button class="btn ghost" data-act="editManga" style="min-height:36px">Editar datos del ' + esc(et.toLowerCase()) + '</button></div></section>';
  } else h += '<button class="btn tint" data-act="agregarManga">Agregar manga a esta ficha</button>';

  h += noticiasFicha(o);
  return h + botonesFicha();
}
function botonesFicha() {
  return '<div style="display:flex;flex-direction:column;gap:4px;margin-top:8px"><button class="btn tint" data-act="editObra">Cambiar nombre o portada</button>' +
    '<button class="btn danger" data-act="borrarObra">Eliminar de la biblioteca</button></div>';
}
function filaExtra(x) {
  return '<div class="li" style="padding-top:8px;padding-bottom:8px"><button data-act="menuExtra" data-al="' + x.al + '" style="flex:1;min-width:0;border:0;background:transparent;text-align:left;padding:4px 0;display:flex;flex-direction:column;gap:2px">' +
    '<span class="t n" style="white-space:normal;font-size:17px' + (x.oculto ? ';color:var(--muted)' : '') + '">' + esc(x.nombre) + '</span><span class="sub">' + esc(detalleExtra(x)) + '</span></button>' +
    (x.oculto ? '' : '<button class="check' + (x.visto ? ' on' : '') + '" data-act="toggleExtra" data-al="' + x.al + '" aria-pressed="' + !!x.visto + '" aria-label="' + (x.visto ? 'Visto: ' : 'Marcar como visto: ') + esc(x.nombre) + '">' + (x.visto ? ICON.ok : '') + '</button>') + '</div>';
}
function extrasFicha(o) {
  const an = extrasDe(o, 'anime'), mg = extrasDe(o, 'manga'), oc = extrasDe(o, null, true);
  let h = '';
  if (!an.length && !mg.length) h += '<div class="empty">' + ((o.anime && o.anime.extrasIni) || (o.manga && o.manga.extrasOk) ? 'AniList no tiene OVAs ni historias extra enlazadas a esta obra.' : 'Los extras se cargan solos desde AniList en la revisión diaria.') + '</div>';
  if (an.length) h += '<section style="display:flex;flex-direction:column;gap:8px"><p class="eyebrow">Anime · OVAs, especiales y películas extra</p><div class="list">' + an.map(filaExtra).join('') + '</div></section>';
  if (mg.length) h += '<section style="display:flex;flex-direction:column;gap:8px"><p class="eyebrow">Manga · historias extra</p><div class="list">' + mg.map(filaExtra).join('') + '</div></section>';
  if (oc.length) {
    h += '<button class="btn ghost" data-act="verOcultos">' + (ui.verOcultos ? 'Esconder ocultos' : 'Ver ocultos (' + oc.length + ')') + '</button>';
    if (ui.verOcultos) h += '<div class="list">' + oc.map(filaExtra).join('') + '</div>';
  }
  if (an.length || mg.length) h += '<div class="small muted" style="padding:0 4px">Toca el nombre de un extra para ocultarlo si no te interesa.</div>';
  return h;
}

function emisionCard(o) {
  if (!o.anime) return '';
  const ahora = ahoraSeg();
  const em = (o.anime.emision || []).map(function (e) { const n = proximoEp(e, ahora); return n ? { e: e, n: n } : null; }).filter(Boolean);
  const an = (o.anime.anuncios || []);
  if (!em.length && !an.length) return '';
  let h = '<section class="card">';
  em.forEach(function (x) {
    const sig = [x.n].concat((x.e.prox || []).filter(function (p) { return p.at > x.n.at; })).slice(0, 4);
    h += '<p class="eyebrow" style="padding:0">En emisión · ' + esc(x.e.nombre) + '</p>' +
      '<div style="display:flex;flex-direction:column;gap:2px"><div style="font-size:20px;font-weight:600">Ep. ' + x.n.ep + (x.e.eps ? ' de ' + x.e.eps : '') + '</div>' +
      '<div>' + esc(horaLarga(x.n.at)) + '</div><div class="acc num">' + falta(x.n.at) + '</div></div>';
    if (sig.length > 1) h += '<div class="list" style="background:var(--card2)">' + sig.slice(1).map(function (p) {
      return '<div class="li" style="min-height:40px;padding:8px 14px"><span class="grow"><span class="t n" style="font-size:15px">Ep. ' + p.ep + '</span></span><span class="small muted num">' + esc(horaDia(p.at)) + '</span></div>';
    }).join('') + '</div>';
  });
  if (em.length) h += '<div class="small muted">Hora de Chile del estreno en Japón. En Crunchyroll suele aparecer poco después.</div>';
  if (an.length) h += '<p class="eyebrow" style="padding:0">Anunciado</p>' + an.map(function (a) {
    return '<div class="row"><span>' + esc(a.nombre) + ' <span class="small muted">' + esc(TIPOS[a.tipo] || '') + '</span></span><span class="small muted" style="text-align:right">' + esc(fechaParcial(a.fecha)) + '</span></div>';
  }).join('');
  return h + '</section>';
}
function filaTitular(x, conObra) {
  const i = x.i || x;
  return '<a class="li" href="' + esc(i.u) + '" target="_blank" rel="noopener noreferrer" style="text-decoration:none">' +
    (conObra && x.obras ? cover(x.obras[0]) : '') +
    '<span class="grow"><span class="t n" style="white-space:normal;font-size:16px;line-height:1.3">' + esc(i.t) + '</span>' +
    '<span class="sub">' + esc([conObra && x.obras ? x.obras.map(function (o) { return o.titulo; }).join(', ') : '', i.f, haceTexto(i.d)].filter(Boolean).join(' · ')) + '</span></span></a>';
}
function noticiasFicha(o) {
  const items = noticias ? titularesDe(o, noticias.items).slice(0, 6) : [];
  const evs = (db.eventos || []).filter(function (e) { return e.id === o.id; }).slice(0, 4);
  if (!items.length && !evs.length) return '';
  let h = '<section style="display:flex;flex-direction:column;gap:8px"><p class="eyebrow">Noticias</p><div class="list">';
  h += evs.map(function (e) { return '<div class="li"><span class="grow"><span class="t n" style="white-space:normal;font-size:16px">' + esc(e.texto) + '</span><span class="sub">AniList · ' + esc(haceTexto(new Date(e.ts).toISOString())) + '</span></span></div>'; }).join('');
  h += items.map(function (i) { return filaTitular(i, false); }).join('');
  return h + '</div></section>';
}
function pantallaNoticias() {
  const ahora = ahoraSeg(), prox = proximos(db, ahora), anun = anunciados(db), evs = (db.eventos || []).slice(0, 12);
  const tl = noticias ? titularesLista(db, noticias.items).slice(0, 60) : [];
  let h = '<div class="row"><h1>Noticias</h1><button class="btn sm" data-act="actualizarNoticias"' + (ui.enr || ui.bajandoNoticias ? ' disabled' : '') + '>Actualizar</button></div>';
  if (ui.enr) h += '<div class="card" style="flex-direction:row;align-items:center"><div class="spin"></div><span class="small muted">Revisando AniList · ' + ui.enr.i + ' de ' + ui.enr.n + '</span></div>';
  h += '<p class="eyebrow">Próximos capítulos</p>';
  h += prox.length ? '<div class="list">' + prox.map(function (x) {
    return '<button class="li" data-act="abrir" data-id="' + esc(x.obra.id) + '">' + cover(x.obra) + '<span class="grow"><span class="t">' + esc(x.obra.titulo) + '</span>' +
      '<span class="sub">' + esc((x.e.nombre !== x.obra.titulo ? x.e.nombre + ' · ' : '') + 'Ep. ' + x.ep) + '</span><span class="sub">' + esc(horaLarga(x.at)) + '</span></span>' +
      '<span class="tag num">' + falta(x.at) + '</span></button>';
  }).join('') + '</div>' : '<div class="empty">' + (db.revisadoAL ? 'Ninguno de tus animes tiene capítulos programados.' : 'Toca «Actualizar» para revisar en AniList qué está en emisión.') + '</div>';
  if (anun.length) h += '<p class="eyebrow">Anunciados</p><div class="list">' + anun.map(function (a) {
    return '<button class="li" data-act="abrir" data-id="' + esc(a.obra.id) + '">' + cover(a.obra) + '<span class="grow"><span class="t">' + esc(a.obra.titulo) + '</span><span class="sub">' + esc(a.nombre + (a.tipo === 'pelicula' ? ' (película)' : '')) + '</span></span><span class="small muted" style="text-align:right;max-width:90px">' + esc(fechaParcial(a.fecha)) + '</span></button>';
  }).join('') + '</div>';
  if (evs.length) h += '<p class="eyebrow">Novedades en AniList</p><div class="list">' + evs.map(function (e) {
    const o = obra(e.id);
    return '<button class="li" data-act="abrir" data-id="' + esc(e.id) + '"' + (o ? '' : ' disabled') + '>' + (o ? cover(o) : '') + '<span class="grow"><span class="t n" style="white-space:normal;font-size:16px">' + esc(e.texto) + '</span><span class="sub">' + esc((o ? o.titulo + ' · ' : '') + haceTexto(new Date(e.ts).toISOString())) + '</span></span></button>';
  }).join('') + '</div>';
  h += '<p class="eyebrow">Titulares</p>';
  if (ui.bajandoNoticias && !noticias) h += '<div class="card" style="flex-direction:row;align-items:center"><div class="spin"></div><span class="small muted">Bajando titulares…</span></div>';
  else if (!noticias) h += '<div class="empty">Todavía no hay titulares. Se bajan solos cuando la app tiene internet.</div>';
  else if (!tl.length) h += '<div class="empty">No hay titulares recientes sobre los animes de tu lista.</div>';
  else h += '<div class="list">' + tl.map(function (x) { return filaTitular(x, true); }).join('') + '</div>';
  if (noticias) h += '<div class="small muted" style="padding:0 4px">Titulares de ' + esc((noticias.fuentes || []).filter(function (f) { return f.ok; }).map(function (f) { return f.nombre; }).join(', ') || 'sitios de noticias') + ', filtrados por tu lista. Actualizado ' + esc(haceTexto(noticias.actualizado)) + '.</div>';
  return h;
}
function filaAL(i, t, k) {
  const ya = buscarExistente(i);
  return '<button class="li" data-act="elegirAL" data-t="' + t + '" data-k="' + k + '">' + coverUrl(i.cover, i.titulo, 'mid') +
    '<span class="grow"><span class="t" style="white-space:normal">' + esc(i.titulo) + '</span><span class="sub">' + esc(formatoLegible(i)) + '</span>' +
    (ya ? '<span class="warn">Ya está en tu biblioteca</span>' : '') + '</span>' + ICON.chev + '</button>';
}
function pantallaAgregar() {
  let h = '<h1>Agregar</h1><form class="search" data-form="buscar" role="search">' + ICON.search +
    '<input id="bq" type="search" enterkeyhint="search" value="' + esc(ui.bq) + '" placeholder="Buscar en AniList" aria-label="Buscar en AniList" autocomplete="off">' +
    '<button class="btn sm primary" type="submit">Buscar</button></form>';
  if (ui.buscando) h += '<div class="card" style="flex-direction:row;align-items:center"><div class="spin"></div><span class="muted">Buscando…</span></div>';
  else if (ui.err) h += '<div class="card"><b>No se pudo buscar</b><span class="small muted">' + esc(ui.err) + '</span></div>';
  else if (ui.res) {
    if (!ui.res.a.length && !ui.res.m.length) h += '<div class="empty">No encontré nada con ese nombre. Prueba con el nombre en japonés (romaji) o en inglés.</div>';
    if (ui.res.a.length) h += '<p class="eyebrow">Anime</p><div class="list">' + ui.res.a.map(function (i, k) { return filaAL(i, 'a', k); }).join('') + '</div>';
    if (ui.res.m.length) h += '<p class="eyebrow">Manga</p><div class="list">' + ui.res.m.map(function (i, k) { return filaAL(i, 'm', k); }).join('') + '</div>';
    h += '<div class="small muted" style="padding:0 4px">Si eliges el anime, también se agrega su manga a la misma ficha.</div>';
  } else h += '<div class="empty">Busca un anime o un manga por su nombre. La portada, los episodios y los capítulos se completan solos.</div>';
  h += '<div class="card"><span class="small muted">¿Sin internet o no aparece en la búsqueda?</span><button class="btn" data-act="manual">Agregar a mano</button></div>';
  return h;
}

function pantallaAjustes() {
  const sin = db.obras.filter(function (o) { return !o.cover; }).length;
  return '<h1>Ajustes</h1><p class="eyebrow">Apariencia</p><div class="seg" role="group" aria-label="Apariencia">' +
    [['auto', 'Automático'], ['oscuro', 'Oscuro'], ['dia', 'Día']].map(function (t) { return '<button data-act="tema" data-v="' + t[0] + '" class="' + (db.tema === t[0] ? 'on' : '') + '" aria-pressed="' + (db.tema === t[0]) + '">' + t[1] + '</button>'; }).join('') +
    '</div><div class="small muted" style="padding:0 4px">«Automático» sigue el modo del iPhone.</div>' +
    '<p class="eyebrow">AniList</p><div class="list"><button class="li" data-act="enriquecer"' + (ui.enr ? ' disabled' : '') + '><span class="grow"><span class="t n acc">' + (ui.enr ? 'Actualizando… ' + ui.enr.i + ' de ' + ui.enr.n : 'Revisar todo en AniList') + '</span>' +
    '<span class="sub">' + (sin ? sin + ' fichas sin portada' : 'Todas las fichas tienen portada') + ' · horarios, anuncios, temporadas nuevas y mangas en publicación. Se hace sola una vez al día.</span></span>' + (ui.enr ? '<div class="spin"></div>' : '') + '</button></div>' +
    '<p class="eyebrow">Respaldo</p><div class="list">' +
    '<button class="li" data-act="exportar"><span class="grow"><span class="t n acc">Exportar respaldo (JSON)</span></span></button>' +
    '<label class="li" style="cursor:pointer"><span class="grow"><span class="t n acc">Importar respaldo</span><span class="sub">Reemplaza la lista actual</span></span><input type="file" accept="application/json,.json" data-ch="importar" style="position:absolute;opacity:0;width:1px;height:1px"></label>' +
    '<button class="li" data-act="csv"><span class="grow"><span class="t n acc">Exportar a Excel (CSV)</span></span></button></div>' +
    '<p class="eyebrow">Lista</p><div class="list"><button class="li" data-act="reset"><span class="grow"><span class="t n" style="color:var(--red)">Volver a la lista inicial</span></span></button></div>' +
    '<p class="eyebrow">Acerca de</p><div class="list"><div class="li"><span class="grow"><span class="t n">Versión</span></span><span class="muted num">' + esc(window.APP_VERSION || '—') + '</span></div>' +
    '<div class="li"><span class="grow"><span class="t n">Publicada</span></span><span class="muted num">' + esc(window.APP_FECHA || '—') + '</span></div></div>' +
    '<div class="small muted" style="padding:0 4px">Si la versión no cambia después de una actualización, cierra la app por completo y vuelve a abrirla con internet.</div>' +
    '<div class="small muted" style="padding:0 4px;text-align:center">Anime-Manga · Portadas y datos de AniList</div>';
}

// ---------- hojas ----------
function opts(lista, actual, act) {
  return '<div class="opts">' + Object.keys(lista).map(function (k) {
    return '<button data-act="' + act + '" data-v="' + k + '" class="' + (actual === k ? 'on' : '') + '" aria-pressed="' + (actual === k) + '">' + esc(lista[k]) + '</button>';
  }).join('') + '</div>';
}
function hoja() {
  const s = ui.sheet; if (!s) return '';
  const o = obra(ui.ficha);
  let h = '';
  if (s.k === 'estadoAnime') h = '<h2>Estado del anime</h2>' + opts(ESTADOS_ANIME, o.anime.estado, 'setEstadoAnime');
  else if (s.k === 'estadoManga') h = '<h2>Estado del ' + esc((o.manga.etiqueta || 'manga').toLowerCase()) + '</h2>' + opts(ESTADOS_MANGA, o.manga.estado, 'setEstadoManga');
  else if (s.k === 'parte') {
    const p = s.p;
    h = '<h2>' + (s.i == null ? 'Agregar parte' : 'Editar parte') + '</h2>' +
      '<label class="f">Nombre<input id="f-nombre" class="field" value="' + esc(p.nombre) + '"></label>' +
      '<div class="opts" role="group" aria-label="Tipo">' + Object.keys(TIPOS).map(function (t) { return '<button data-act="sTipo" data-v="' + t + '" class="' + (p.tipo === t ? 'on' : '') + '">' + TIPOS[t] + '</button>'; }).join('') + '</div>' +
      '<div class="f2"><label class="f">Episodios<input id="f-eps" class="field num" type="number" inputmode="numeric" min="0" value="' + (p.eps == null ? '' : p.eps) + '" placeholder="?"></label>' +
      '<label class="f">Vas en el episodio<input id="f-ep" class="field num" type="number" inputmode="numeric" min="0" value="' + (p.ep || 0) + '"></label></div>' +
      (o.anime.fuente === 'manga' ? '<div class="f2"><label class="f">Manga desde cap.<input id="f-desde" class="field num" type="number" inputmode="numeric" min="0" value="' + (p.desde == null ? '' : p.desde) + '" placeholder="—"></label>' +
        '<label class="f">Hasta cap.<input id="f-hasta" class="field num" type="number" inputmode="numeric" min="0" value="' + (p.hasta == null ? '' : p.hasta) + '" placeholder="—"></label></div>' : '') +
      '<label class="f">Nota<input id="f-nota" class="field" value="' + esc(p.nota) + '" placeholder="Opcional"></label>' +
      '<div class="card" style="padding:4px 14px;gap:0"><label class="sw">Vista completa<input id="f-visto" type="checkbox"' + (p.visto ? ' checked' : '') + '></label>' +
      '<label class="sw">Anunciada (aún no sale)<input id="f-anun" type="checkbox"' + (p.anunciada ? ' checked' : '') + '></label>' +
      (o.anime.fuente === 'manga' ? '<label class="sw">Rango aproximado<input id="f-aprox" type="checkbox"' + (p.aprox ? ' checked' : '') + '></label>' : '') + '</div>' +
      '<button class="btn primary" data-act="guardarParte">Guardar</button>' +
      (s.i != null ? '<div class="f2"><button class="btn" data-act="moverParte" data-v="-1">Subir</button><button class="btn" data-act="moverParte" data-v="1">Bajar</button></div><button class="btn danger" data-act="borrarParte">Eliminar esta parte</button>' : '');
  } else if (s.k === 'manga') {
    const mg = o.manga;
    h = '<h2>Datos del ' + esc((mg.etiqueta || 'manga').toLowerCase()) + '</h2>' +
      '<div class="opts" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + ['Manga', 'Manhwa'].map(function (e) { return '<button data-act="sEtiqueta" data-v="' + e + '" class="' + (s.et === e ? 'on' : '') + '">' + e + '</button>'; }).join('') + '</div>' +
      '<div class="f2"><label class="f">Capítulos en total<input id="f-caps" class="field num" type="number" inputmode="numeric" min="0" value="' + (mg.caps == null ? '' : mg.caps) + '" placeholder="?"></label>' +
      '<label class="f">Tomos<input id="f-tomos" class="field num" type="number" inputmode="numeric" min="0" value="' + (mg.tomos == null ? '' : mg.tomos) + '" placeholder="?"></label></div>' +
      '<label class="f">Nota<input id="f-mnota" class="field" value="' + esc(mg.nota) + '" placeholder="Opcional"></label>' +
      '<div class="card" style="padding:4px 14px;gap:0"><label class="sw">Sigue en publicación<input id="f-pub" type="checkbox"' + (mg.enPublicacion ? ' checked' : '') + '></label></div>' +
      '<button class="btn primary" data-act="guardarManga">Guardar</button><button class="btn danger" data-act="quitarManga">Quitar el manga de esta ficha</button>';
  } else if (s.k === 'obra') {
    h = '<h2>Nombre y portada</h2><label class="f">Nombre<input id="f-titulo" class="field" value="' + esc(o.titulo) + '"></label>' +
      '<label class="f">Buscar en AniList como<input id="f-buscar" class="field" value="' + esc(o.buscar) + '"></label>' +
      '<button class="btn" data-act="buscarPortada">Buscar portada</button>';
    if (s.cargando) h += '<div class="row" style="justify-content:center"><div class="spin"></div></div>';
    if (s.err) h += '<div class="small muted">' + esc(s.err) + '</div>';
    if (s.res) h += s.res.length ? '<div class="list">' + s.res.map(function (i, k) {
      return '<button class="li" data-act="ponerPortada" data-k="' + k + '">' + coverUrl(i.cover, i.titulo, 'mid') + '<span class="grow"><span class="t" style="white-space:normal">' + esc(i.titulo) + '</span><span class="sub">' + esc(formatoLegible(i)) + '</span></span></button>';
    }).join('') + '</div>' : '<div class="small muted">Sin resultados.</div>';
    h += '<button class="btn primary" data-act="guardarObra">Guardar</button>' + (o.cover ? '<button class="btn danger" data-act="quitarPortada">Quitar portada</button>' : '');
  } else if (s.k === 'addAnime') {
    if (s.cargando) h = '<div class="row" style="justify-content:center;padding:24px"><div class="spin"></div><span class="muted">Revisando temporadas en AniList…</span></div>';
    else {
      const i = s.info, ya = buscarExistente(i);
      h = '<div style="display:flex;gap:12px;align-items:center">' + coverUrl(i.cover, i.titulo, 'mid') + '<div><h2>' + esc(i.titulo) + '</h2><div class="small muted">' + esc(s.partes.length + (s.partes.length === 1 ? ' parte' : ' partes') + (s.manga ? ' · ' + (s.manga.pais === 'KR' ? 'manhwa' : 'manga') + (s.manga.caps ? ' de ' + s.manga.caps + ' caps.' : '') : '')) + '</div></div></div>' +
        (ya ? '<div class="card" style="padding:12px 14px"><span class="small">Ya tienes <b>' + esc(ya.titulo) + '</b> en tu biblioteca.</span><button class="btn sm" data-act="abrir" data-id="' + esc(ya.id) + '">Abrir esa ficha</button></div>' : '') +
        '<p class="eyebrow" style="padding:0">Estado del anime</p>' + opts(ESTADOS_ANIME, s.estado, 'sEstado') +
        '<p class="eyebrow" style="padding:0">Partes que ya viste</p><div class="list">' + s.partes.map(function (p, k) {
          return '<div class="li"><span class="grow"><span class="t n" style="white-space:normal">' + esc(p.nombre) + '</span><span class="sub">' + esc([TIPOS[p.tipo], p.eps ? p.eps + ' ep.' : '', p.anunciada ? 'anunciada' : p.nota].filter(Boolean).join(' · ')) + '</span></span>' +
            (p.anunciada ? '' : '<button class="check' + (s.vistos[k] ? ' on' : '') + '" data-act="sVisto" data-k="' + k + '" aria-pressed="' + !!s.vistos[k] + '" aria-label="Vista: ' + esc(p.nombre) + '">' + (s.vistos[k] ? ICON.ok : '') + '</button>') + '</div>';
        }).join('') + '</div>' +
        (s.manga ? '<p class="eyebrow" style="padding:0">' + (s.manga.pais === 'KR' ? 'Manhwa' : 'Manga') + '</p>' + opts({ no: 'No leído', viendo: 'Leyendo', pendiente: 'Pendiente', terminado: 'Terminado' }, s.mEstado, 'sMEstado') +
          (s.mEstado === 'viendo' ? '<label class="f">Vas en el capítulo<input id="f-mleido" class="field num" type="number" inputmode="numeric" min="0" value="' + (s.mLeido || 0) + '"></label>' : '') : '') +
        '<button class="btn primary" data-act="confirmarAnime">Agregar a la biblioteca</button>';
    }
  } else if (s.k === 'addManga') {
    const i = s.info, libres = ordenar(db.obras.filter(function (x) { return !x.manga; }));
    h = '<div style="display:flex;gap:12px;align-items:center">' + coverUrl(i.cover, i.titulo, 'mid') + '<div><h2>' + esc(i.titulo) + '</h2><div class="small muted">' + esc(formatoLegible(i)) + '</div></div></div>' +
      '<p class="eyebrow" style="padding:0">Estado</p>' + opts({ viendo: 'Leyendo', pendiente: 'Pendiente', terminado: 'Terminado', pausa: 'En pausa', abandonado: 'Abandonado', no: 'No leído' }, s.estado, 'sMEstado') +
      '<label class="f">Vas en el capítulo<input id="f-mleido" class="field num" type="number" inputmode="numeric" min="0" value="' + (s.leido || 0) + '"></label>' +
      '<label class="f">Guardar en<select id="f-unir" class="field"><option value="">Una ficha nueva</option>' + libres.map(function (x) { return '<option value="' + esc(x.id) + '"' + (s.unir === x.id ? ' selected' : '') + '>Junto a: ' + esc(x.titulo) + '</option>'; }).join('') + '</select></label>' +
      '<button class="btn primary" data-act="confirmarManga">Agregar a la biblioteca</button>';
  } else if (s.k === 'manual') {
    h = '<h2>Agregar a mano</h2><label class="f">Nombre<input id="f-mtitulo" class="field" value="' + esc(s.titulo || ui.bq || '') + '"></label>' +
      '<p class="eyebrow" style="padding:0">¿Qué quieres registrar?</p>' + opts({ anime: 'Anime', manga: 'Manga', ambos: 'Los dos' }, s.tipo, 'sTipoManual') +
      '<button class="btn primary" data-act="crearManual">Crear ficha</button>';
  } else if (s.k === 'extra') {
    const x = (o.extras || []).filter(function (e) { return e.al === s.al; })[0];
    h = '<h2>' + esc(x.nombre) + '</h2><div class="muted">' + esc(detalleExtra(x)) + '</div>' +
      (x.oculto ? '<button class="btn primary" data-act="ocultarExtra" data-v="0">Mostrar de nuevo</button>' :
        '<button class="btn primary" data-act="toggleExtra" data-al="' + x.al + '">' + (x.visto ? 'Marcar como no visto' : 'Marcar como visto') + '</button>' +
        '<button class="btn" data-act="ocultarExtra" data-v="1">Ocultar (no me interesa)</button>') +
      '<a class="btn ghost" href="https://anilist.co/' + (x.tipo === 'manga' ? 'manga' : 'anime') + '/' + x.al + '" target="_blank" rel="noopener noreferrer">Ver en AniList</a>';
  } else if (s.k === 'confirm') {
    h = '<h2>' + esc(s.titulo) + '</h2>' + (s.texto ? '<div class="muted">' + esc(s.texto) + '</div>' : '') +
      '<button class="btn ' + (s.peligro ? '' : 'primary') + '" data-act="confirmOk" style="' + (s.peligro ? 'color:var(--red);font-weight:600' : '') + '">' + esc(s.ok) + '</button>';
  }
  h += '<button class="btn ghost" data-act="cerrar">' + (s.k === 'estadoAnime' || s.k === 'estadoManga' ? 'Cerrar' : 'Cancelar') + '</button>';
  return '<div class="scrim' + (s.still ? ' still' : '') + '" data-act="cerrar"></div><div class="sheet' + (s.still ? ' still' : '') + '" role="dialog" aria-modal="true"><div class="grab"></div>' + h + '</div>';
}

// ---------- render ----------
function clave() { return ui.tab + '|' + (ui.tab === 'bib' ? ui.ficha || '' : ''); }
function renderSiVisible(tabs) { if (tabs.indexOf(ui.tab) >= 0 || (ui.tab === 'bib' && ui.ficha)) renderSuave(); }
let claveAnterior = null;
function tabbar() {
  return '<nav class="tabbar" aria-label="Secciones">' + [['bib', 'Biblioteca', ICON.bib], ['news', 'Noticias', ICON.news], ['add', 'Agregar', ICON.add], ['cfg', 'Ajustes', ICON.cfg]].map(function (t) {
    return '<button data-act="tab" data-v="' + t[0] + '" class="' + (ui.tab === t[0] ? 'on' : '') + '" aria-current="' + (ui.tab === t[0] ? 'page' : 'false') + '">' + t[2] + t[1] + '</button>';
  }).join('') + '</nav>';
}
function render(anim) {
  const app = document.getElementById('app');
  const k = clave(), cambio = k !== claveAnterior;
  let body = ui.tab === 'bib' ? (ui.ficha ? pantallaFicha() : pantallaBib()) : ui.tab === 'news' ? pantallaNoticias() : ui.tab === 'add' ? pantallaAgregar() : pantallaAjustes();
  const y = window.scrollY;
  app.innerHTML = '<main class="screen ' + (cambio && anim ? 'anim-' + anim : '') + '">' + body + '</main>' + tabbar();
  if (cambio) window.scrollTo(0, ui.tab === 'bib' && !ui.ficha && ui.yBib ? ui.yBib : 0); else window.scrollTo(0, y);
  claveAnterior = k;
  renderHoja();
}
// re-render que no interrumpe si estás escribiendo o con una hoja abierta
function renderSuave() {
  const a = document.activeElement;
  if (ui.sheet || (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName))) { const l = document.getElementById('lista'); if (l) l.innerHTML = listaHTML(); return; }
  render();
}
function renderHoja() {
  const c = document.getElementById('hoja');
  c.innerHTML = hoja();
  if (ui.sheet) ui.sheet.still = true;
}
function nav(fn, dir) {
  if (ui.tab === 'bib' && !ui.ficha) ui.yBib = window.scrollY;
  const antes = clave(); fn(); const despues = clave();
  if (antes === despues) { render(); return; }
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.startViewTransition && !reduce) {
    document.documentElement.dataset.nav = dir;
    const t = document.startViewTransition(function () { render(); });
    t.finished.finally(function () { delete document.documentElement.dataset.nav; });
  } else render(dir);
}
function abrirHoja(s) { ui.sheet = s; renderHoja(); }
function cerrarHoja(despues) {
  const sh = document.querySelector('.sheet'), sc = document.querySelector('.scrim');
  if (!sh) { ui.sheet = null; if (despues) despues(); return; }
  sh.classList.add('closing'); if (sc) sc.classList.add('closing');
  setTimeout(function () { ui.sheet = null; renderHoja(); if (despues) despues(); }, 200);
}
let toastT = null;
function toast(t) {
  let el = document.querySelector('.toast');
  if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = t; clearTimeout(toastT);
  toastT = setTimeout(function () { el.remove(); }, 2600);
}
function pedirConfirmacion(titulo, texto, ok, peligro, fn) { confirmar = fn; abrirHoja({ k: 'confirm', titulo: titulo, texto: texto, ok: ok, peligro: peligro }); }

// ---------- AniList ----------
function esperar(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
let ultimaConsulta = 0;
async function gql(query, vars, intento) {
  const espera = ultimaConsulta + (window.__RITMO__ || 1100) - Date.now();
  if (espera > 0) await esperar(espera);
  ultimaConsulta = Date.now();
  let res;
  try {
    res = await fetch(AL_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query: query, variables: vars }) });
  } catch (e) { throw new Error('Sin conexión a internet.'); }
  if (res.status === 429 && !intento) {
    const s = parseInt(res.headers.get('Retry-After') || '60', 10);
    await esperar(Math.min(65, s + 1) * 1000);
    return gql(query, vars, 1);
  }
  let j = null; try { j = await res.json(); } catch (e) {}
  if (!res.ok || !j || !j.data) {
    if (res.status === 404 && j && j.data) return j.data;
    throw new Error(res.status === 429 ? 'AniList pidió esperar un momento. Intenta en un minuto.' : 'AniList no respondió (' + res.status + ').');
  }
  return j.data;
}
function buscarExistente(i) {
  return db.obras.filter(function (o) {
    if (i.tipo === 'MANGA') return o.manga && o.manga.al === i.al;
    return o.anime && (o.anime.al === i.al || o.anime.partes.some(function (p) { return p.al === i.al; }));
  })[0] || null;
}
async function cadena(id) {
  const vistos = {}, cola = [id], medias = [];
  while (cola.length && medias.length < 14) {
    const x = cola.shift(); if (vistos[x]) continue; vistos[x] = 1;
    const d = await gql(Q_MEDIA, { id: x });
    if (!d || !d.Media) continue;
    medias.push(d.Media);
    idsVecinos(d.Media).forEach(function (n) { if (!vistos[n]) cola.push(n); });

  }
  return medias;
}
async function buscarAL() {
  const q = ui.bq.trim(); if (!q) return;
  ui.buscando = true; ui.err = ''; ui.res = null; render();
  try {
    const d = await gql(Q_BUSCAR, { s: q });
    ui.res = { a: d.a.media.map(infoAL), m: d.m.media.map(infoAL) };
  } catch (e) { ui.err = e.message; }
  ui.buscando = false; if (ui.tab === 'add') render();
}
async function elegirAnime(info) {
  abrirHoja({ k: 'addAnime', cargando: true });
  try {
    const medias = await cadena(info.al);
    const partes = partesDesdeCadena(medias);
    let manga = null;
    for (let i = 0; i < medias.length && !manga; i++) manga = mangaFuente(medias[i]);
    const raiz = medias.slice().sort(function (a, b) { return (a.startDate.year || 9999) - (b.startDate.year || 9999); }).filter(function (m) { return m.format !== 'MOVIE'; })[0] || medias[0];
    if (!ui.sheet || ui.sheet.k !== 'addAnime') return;
    ui.sheet = { k: 'addAnime', info: raiz ? infoAL(raiz) : info, partes: partes, manga: manga, estado: 'terminado', vistos: partes.map(function (p) { return !p.anunciada && !p.nota; }), mEstado: 'no', mLeido: 0, still: true };
  } catch (e) {
    cerrarHoja(); toast(e.message); return;
  }
  renderHoja();
}

const DIA = 20 * 3600 * 1000;
async function enriquecer(silencioso, forzar) {
  if (ui.enr) return;
  const ahora = Date.now();
  const lista = db.obras.filter(function (o) {
    if (forzar) return true;
    if (!o.cover) return true;
    if (o.anime && (!o.anime.al || !o.anime.revisado || ahora - o.anime.revisado > DIA)) return true;
    if (o.manga && (!o.manga.al || !o.manga.extrasOk || (o.manga.enPublicacion && (!o.manga.revisado || ahora - o.manga.revisado > DIA)))) return true;
    return false;
  });
  if (!lista.length) { if (!silencioso) toast('Todo está al día'); return; }
  ui.enr = { i: 0, n: lista.length }; renderSiVisible(['bib', 'news', 'cfg']);
  let fallo = '';
  for (let k = 0; k < lista.length; k++) {
    const o = lista[k]; ui.enr.i = k + 1;
    if (!obra(o.id)) continue;
    try {
      if (o.anime) {
        if (!o.anime.al) {
          const d = await gql(Q_UNO, { s: o.buscar || o.titulo, t: 'ANIME' });
          if (d.Media) { o.anime.al = d.Media.id; if (!o.cover && d.Media.coverImage) o.cover = d.Media.coverImage.large || ''; o.alNombres = [d.Media.title.romaji, d.Media.title.english].filter(Boolean); }
        }
        if (o.anime.al) {
          const medias = await cadena(o.anime.al);
          for (let j = 0; j < o.anime.partes.length; j++) {
            const p = o.anime.partes[j];
            if (p.buscar && !p.al) {
              const d = await gql(Q_UNO, { s: p.buscar, t: 'ANIME' });
              if (d.Media) { p.al = d.Media.id; const m = await gql(Q_MEDIA, { id: p.al }); if (m.Media) medias.push(m.Media); }
            } else if (p.buscar && p.al && !medias.some(function (m) { return m.id === p.al; })) {
              const m = await gql(Q_MEDIA, { id: p.al }); if (m.Media) medias.push(m.Media);
            }
          }
          agregarEventos(db, o, mapearCadena(o, medias, Date.now()));
          const nuevosEx = unirExtras(o, extrasDesde(medias, o.anime.partes.map(function (p) { return p.al; }).filter(Boolean)));
          if (o.anime.extrasIni) agregarEventos(db, o, nuevosEx.map(function (x) { return 'Nuevo extra: ' + x.nombre + ' (' + (ETQ_EXTRA[x.formato] || x.formato) + ')'; }));
          o.anime.extrasIni = true;
        }
      }
      if (o.manga) {
        let d = o.manga.al ? await gql(Q_MEDIA, { id: o.manga.al }) : await gql(Q_UNO, { s: o.manga.buscar || o.buscar || o.titulo, t: 'MANGA' });
        if (d.Media && !d.Media.relations) d = await gql(Q_MEDIA, { id: d.Media.id });
        if (d.Media) {
          const nuevosMx = unirExtras(o, extrasDesde([d.Media], []));
          if (o.manga.extrasOk) agregarEventos(db, o, nuevosMx.map(function (x) { return 'Nueva historia extra: ' + x.nombre; }));
          o.manga.extrasOk = true;
          aplicarInfoManga(o.manga, infoAL(d.Media));
          if (o.manga.termino) { delete o.manga.termino; agregarEventos(db, o, ['El ' + (o.manga.etiqueta || 'manga').toLowerCase() + ' terminó' + (o.manga.caps ? ' con ' + o.manga.caps + ' capítulos' : '')]); }
          if (!o.cover && d.Media.coverImage) o.cover = d.Media.coverImage.large || '';
        }
        o.manga.revisado = Date.now();
      }
      guardar(); renderSiVisible(['bib', 'news', 'cfg']);
    } catch (e) { fallo = e.message; break; }
  }
  if (!fallo) db.revisadoAL = Date.now();
  ui.enr = null; guardar(); renderSiVisible(['bib', 'news', 'cfg']);
  if (!silencioso) toast(fallo || 'Biblioteca actualizada');
}
// Revisión rápida: solo los animes en emisión cuyo capítulo ya salió
async function refrescarEmisiones() {
  const ahora = ahoraSeg(), tareas = [];
  db.obras.forEach(function (o) { if (o.anime) (o.anime.emision || []).forEach(function (e) { if (e.at <= ahora) tareas.push({ o: o, al: e.al }); }); });
  for (let k = 0; k < tareas.length; k++) {
    try { const d = await gql(Q_MEDIA, { id: tareas[k].al }); if (d.Media) { const o = tareas[k].o, emOtras = (o.anime.emision || []).filter(function (e) { return e.al !== d.Media.id; }), anOtras = o.anime.anuncios || []; agregarEventos(db, o, mapearCadena(o, [d.Media], o.anime.revisado)); o.anime.emision = emOtras; o.anime.anuncios = anOtras; refrescarEmision(o, d.Media); } } catch (e) { break; }
  }
  if (tareas.length) { guardar(); renderSiVisible(['bib', 'news']); }
}
async function bajarNoticias(forzar) {
  if (ui.bajandoNoticias) return;
  if (!forzar && noticias && noticias.bajado && Date.now() - noticias.bajado < 3 * 3600 * 1000) return;
  ui.bajandoNoticias = true; renderSiVisible(['news']);
  try {
    const r = await fetch(NOTICIAS_URL + '?t=' + Date.now(), { cache: 'no-store' });
    if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.items)) { j.bajado = Date.now(); noticias = j; try { localStorage.setItem(KEY_NOT, JSON.stringify(j)); } catch (e) {} } }
    else if (forzar) toast('Todavía no hay titulares en GitHub');
  } catch (e) { if (forzar) toast('Sin conexión a internet'); }
  ui.bajandoNoticias = false; renderSiVisible(['news', 'bib']);
}

// ---------- acciones ----------
function hoyISO() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
async function descargar(nombre, tipo, texto) {
  const blob = new Blob([texto], { type: tipo });
  try {
    const f = new File([blob], nombre, { type: tipo });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: nombre }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; document.body.appendChild(a); a.click();
  setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
function valor(id) { const el = document.getElementById(id); return el ? el.value : ''; }
function marcado(id) { const el = document.getElementById(id); return !!(el && el.checked); }

const ACT = {
  tab: function (v) {
    if (v === 'bib' && ui.tab === 'bib' && ui.ficha) { ACT.volver(); return; }
    nav(function () { ui.tab = v; }, 'fade');
  },
  filtro: function (v) { ui.filtro = v; render(); },
  lado: function (v) { if (ui.lado === v) return; ui.lado = v; if (!filtrosDe(v).some(function (f) { return f[0] === ui.filtro; })) ui.filtro = 'todo'; render(); },
  vista: function (v) { ui.vista = v; render(); },
  toggleExtra: function (v, el) { const o = obra(ui.ficha), al = +el.dataset.al, x = o.extras.filter(function (e) { return e.al === al; })[0]; x.visto = !x.visto; guardar(); render(); if (ui.sheet) cerrarHoja(); },
  menuExtra: function (v, el) { abrirHoja({ k: 'extra', al: +el.dataset.al }); },
  ocultarExtra: function (v) { const o = obra(ui.ficha), x = o.extras.filter(function (e) { return e.al === ui.sheet.al; })[0]; x.oculto = v === '1'; guardar(); render(); cerrarHoja(); },
  verOcultos: function () { ui.verOcultos = !ui.verOcultos; render(); },
  abrir: function (v, el) { const id = el.dataset.id; const go = function () { nav(function () { ui.vista = vistaPara(obra(id), ui.tab === 'bib' ? ui.lado : 'anime'); ui.tab = 'bib'; ui.ficha = id; }, 'push'); }; if (ui.sheet) cerrarHoja(go); else go(); },
  volver: function () { nav(function () { ui.ficha = null; }, 'pop'); },
  cerrar: function () { cerrarHoja(); },
  toggleParte: function (v, el) {
    const o = obra(ui.ficha), p = o.anime.partes[+el.dataset.i];
    p.visto = !p.visto; if (p.visto) p.ep = 0;
    if (p.visto && o.anime.estado === 'pendiente') o.anime.estado = 'viendo';
    guardar(); render();
  },
  estadoAnime: function () { abrirHoja({ k: 'estadoAnime' }); },
  estadoManga: function () { abrirHoja({ k: 'estadoManga' }); },
  setEstadoAnime: function (v) { obra(ui.ficha).anime.estado = v; guardar(); render(); cerrarHoja(); },
  setEstadoManga: function (v) { obra(ui.ficha).manga.estado = v; guardar(); render(); cerrarHoja(); },
  editParte: function (v, el) { const o = obra(ui.ficha), i = +el.dataset.i; abrirHoja({ k: 'parte', i: i, p: Object.assign({}, o.anime.partes[i]) }); },
  nuevaParte: function () { const o = obra(ui.ficha); abrirHoja({ k: 'parte', i: null, p: nuevaParte({ nombre: 'Temporada ' + (o.anime.partes.filter(function (p) { return p.tipo === 'tv'; }).length + 1) }) }); },
  sTipo: function (v) { leerParte(); ui.sheet.p.tipo = v; renderHoja(); },
  guardarParte: function () {
    leerParte();
    const o = obra(ui.ficha), s = ui.sheet, p = s.p;
    if (!p.nombre.trim()) { toast('Escribe un nombre'); return; }
    if (p.desde != null && p.hasta != null && p.hasta < p.desde) { toast('El capítulo final no puede ser menor que el inicial'); return; }
    if (p.visto) p.ep = 0;
    if (s.i == null) o.anime.partes.push(p); else o.anime.partes[s.i] = p;
    guardar(); render(); cerrarHoja();
  },
  moverParte: function (v) {
    const o = obra(ui.ficha), i = ui.sheet.i, j = i + (+v), ps = o.anime.partes;
    if (j < 0 || j >= ps.length) return;
    leerParte(); const t = ps[j]; ps[j] = ui.sheet.p; ps[i] = t; ui.sheet.i = j; guardar(); render();
  },
  borrarParte: function () {
    const o = obra(ui.ficha), i = ui.sheet.i, n = o.anime.partes[i].nombre;
    cerrarHoja(function () { pedirConfirmacion('¿Eliminar «' + n + '»?', 'Se borra esta parte de la ficha.', 'Eliminar', true, function () { o.anime.partes.splice(i, 1); guardar(); render(); }); });
  },
  cap: function (v) { const mg = obra(ui.ficha).manga; mg.leido = Math.max(0, (mg.leido || 0) + (+v)); if (mg.caps) mg.leido = Math.min(mg.caps, mg.leido); autoEstadoManga(mg); guardar(); render(); },
  leerHasta: function () { const o = obra(ui.ficha); o.manga.leido = animeHasta(o); autoEstadoManga(o.manga); guardar(); render(); toast('Manga marcado hasta el cap. ' + o.manga.leido); },
  editManga: function () { abrirHoja({ k: 'manga', et: obra(ui.ficha).manga.etiqueta || 'Manga' }); },
  sEtiqueta: function (v) { ui.sheet.et = v; renderHoja(); },
  guardarManga: function () {
    const mg = obra(ui.ficha).manga, caps = num(valor('f-caps'));
    if (caps !== mg.caps) mg.capsManual = true;
    mg.caps = caps; mg.tomos = num(valor('f-tomos')); mg.nota = valor('f-mnota').trim(); mg.enPublicacion = marcado('f-pub'); mg.etiqueta = ui.sheet.et;
    guardar(); render(); cerrarHoja();
  },
  quitarManga: function () { const o = obra(ui.ficha); cerrarHoja(function () { pedirConfirmacion('¿Quitar el manga?', 'Se pierde el avance de lectura de ' + o.titulo + '.', 'Quitar', true, function () { o.manga = null; guardar(); render(); }); }); },
  agregarManga: function () { const o = obra(ui.ficha); o.manga = nuevoManga(); o.manga.buscar = o.buscar; ui.vista = 'manga'; guardar(); render(); abrirHoja({ k: 'manga', et: 'Manga' }); },
  agregarAnime: function () { const o = obra(ui.ficha); o.anime = nuevoAnime(); ui.vista = 'anime'; guardar(); render(); ACT.nuevaParte(); },
  editObra: function () { abrirHoja({ k: 'obra' }); },
  buscarPortada: async function () {
    const s = ui.sheet, q = valor('f-buscar').trim() || valor('f-titulo').trim(); s.tituloTmp = valor('f-titulo'); s.buscarTmp = q;
    s.cargando = true; s.err = ''; s.res = null; renderHoja(); restaurarObraForm();
    try { const d = await gql(Q_BUSCAR, { s: q }); s.res = d.a.media.concat(d.m.media).map(infoAL); } catch (e) { s.err = e.message; }
    s.cargando = false; if (ui.sheet === s) { renderHoja(); restaurarObraForm(); }
  },
  ponerPortada: function (v, el) {
    const o = obra(ui.ficha), i = ui.sheet.res[+el.dataset.k];
    o.cover = i.cover;
    if (i.tipo === 'ANIME' && o.anime && !o.anime.partes.some(function (p) { return p.al; })) o.anime.al = i.al;
    if (i.tipo === 'MANGA' && o.manga) { o.manga.al = i.al; aplicarInfoManga(o.manga, i); }
    guardar(); render(); toast('Portada actualizada');
  },
  quitarPortada: function () { obra(ui.ficha).cover = ''; guardar(); render(); cerrarHoja(); },
  guardarObra: function () { const o = obra(ui.ficha), t = valor('f-titulo').trim(); if (!t) { toast('Escribe un nombre'); return; } o.titulo = t; o.buscar = valor('f-buscar').trim() || t; guardar(); render(); cerrarHoja(); },
  borrarObra: function () {
    const o = obra(ui.ficha);
    pedirConfirmacion('¿Eliminar ' + o.titulo + '?', 'Se borra la ficha con todo tu avance.', 'Eliminar', true, function () {
      setTimeout(function () {
        pedirConfirmacion('¿Seguro?', 'Esto no se puede deshacer, salvo que tengas un respaldo.', 'Sí, eliminar ' + o.titulo, true, function () {
          db.obras = db.obras.filter(function (x) { return x.id !== o.id; }); guardar(); nav(function () { ui.ficha = null; }, 'pop'); toast('Ficha eliminada');
        });
      }, 230);
    });
  },
  confirmOk: function () { const f = confirmar; confirmar = null; cerrarHoja(f); },
  elegirAL: function (v, el) {
    const i = ui.res[el.dataset.t][+el.dataset.k];
    if (el.dataset.t === 'a') elegirAnime(i);
    else { const ya = buscarExistente(i); abrirHoja({ k: 'addManga', info: i, estado: 'viendo', leido: 0, unir: ya ? '' : (db.obras.filter(function (o) { return !o.manga && norm(o.titulo) === norm(i.titulo); })[0] || {}).id || '' }); }
  },
  sEstado: function (v) { ui.sheet.estado = v; if (v === 'pendiente') ui.sheet.vistos = ui.sheet.vistos.map(function () { return false; }); if (v === 'terminado' || v === 'aldia') ui.sheet.vistos = ui.sheet.partes.map(function (p) { return !p.anunciada && !p.nota; }); renderHoja(); },
  sVisto: function (v, el) { const k = +el.dataset.k; ui.sheet.vistos[k] = !ui.sheet.vistos[k]; renderHoja(); },
  sMEstado: function (v) { const l = document.getElementById('f-mleido'); if (l) { ui.sheet.mLeido = num(l.value) || 0; ui.sheet.leido = ui.sheet.mLeido; } const u = document.getElementById('f-unir'); if (u) ui.sheet.unir = u.value; if (ui.sheet.k === 'addAnime') ui.sheet.mEstado = v; else ui.sheet.estado = v; renderHoja(); },
  confirmarAnime: function () {
    const s = ui.sheet, l = document.getElementById('f-mleido');
    const o = obraDesdeAnime(s.info, s.partes, s.manga, s.estado, s.vistos);
    if (o.manga) { o.manga.estado = s.mEstado; o.manga.leido = s.mEstado === 'terminado' ? (o.manga.caps || 0) : (l ? num(l.value) || 0 : 0); }
    db.obras.push(o); guardar(); toast('Agregado a tu biblioteca');
    cerrarHoja(function () { nav(function () { ui.tab = 'bib'; ui.ficha = o.id; ui.vista = vistaPara(o, ui.lado); }, 'push'); });
  },
  confirmarManga: function () {
    const s = ui.sheet, leido = num(valor('f-mleido')) || 0, unir = valor('f-unir');
    let id;
    if (unir) {
      const o = obra(unir); o.manga = obraDesdeManga(s.info, s.estado, leido).manga; if (!o.cover) o.cover = s.info.cover; id = o.id;
      if (o.anime) o.anime.fuente = 'manga';
    } else { const o = obraDesdeManga(s.info, s.estado, leido); db.obras.push(o); id = o.id; }
    guardar(); toast('Agregado a tu biblioteca');
    cerrarHoja(function () { nav(function () { ui.tab = 'bib'; ui.ficha = id; ui.vista = vistaPara(obra(id), 'manga'); }, 'push'); });
  },
  manual: function () { abrirHoja({ k: 'manual', tipo: 'anime', titulo: ui.bq }); },
  sTipoManual: function (v) { ui.sheet.titulo = valor('f-mtitulo'); ui.sheet.tipo = v; renderHoja(); },
  crearManual: function () {
    const t = valor('f-mtitulo').trim(); if (!t) { toast('Escribe un nombre'); return; }
    const o = nuevaObra(t), tp = ui.sheet.tipo;
    if (tp !== 'manga') { o.anime = nuevoAnime(); o.anime.partes.push(nuevaParte({ nombre: 'Temporada 1' })); }
    if (tp !== 'anime') { o.manga = nuevoManga(); o.manga.estado = 'pendiente'; }
    db.obras.push(o); guardar();
    cerrarHoja(function () { nav(function () { ui.tab = 'bib'; ui.ficha = o.id; ui.vista = vistaPara(o, ui.lado); }, 'push'); });
  },
  tema: function (v) { db.tema = v; guardar(); aplicarTema(); render(); },
  enriquecer: function () { enriquecer(false, true); },
  actualizarNoticias: function () { bajarNoticias(true); enriquecer(false, false); },
  exportar: function () { descargar('anime-manga-respaldo-' + hoyISO() + '.json', 'application/json', JSON.stringify(db, null, 1)); },
  csv: function () { descargar('anime-manga-' + hoyISO() + '.csv', 'text/csv;charset=utf-8', csv(db)); },
  reset: function () {
    pedirConfirmacion('¿Volver a la lista inicial?', 'Se reemplazan tus ' + db.obras.length + ' fichas por la lista con la que partió la app.', 'Continuar', true, function () {
      setTimeout(function () {
        pedirConfirmacion('¿Seguro?', 'Perderás todo lo que cambiaste o agregaste. Exporta un respaldo antes si lo quieres guardar.', 'Sí, volver a la lista inicial', true, function () {
          const t = db.tema; db = dbInicial(SEED); db.tema = t; guardar(); render(); toast('Lista inicial restaurada');
        });
      }, 230);
    });
  }
};
ACT.buscar = buscarAL;
function vistaPara(o, pref) {
  if (!o) return pref;
  if (pref === 'extras') return 'extras';
  if (pref === 'manga' && o.manga) return 'manga';
  if (pref === 'anime' && o.anime) return 'anime';
  return o.anime ? 'anime' : 'manga';
}
function autoEstadoManga(mg) {
  if (mg.caps && mg.leido >= mg.caps && !mg.enPublicacion) mg.estado = 'terminado';
  else if (mg.leido > 0 && (mg.estado === 'no' || mg.estado === 'pendiente')) mg.estado = 'viendo';
}
function leerParte() {
  const p = ui.sheet.p; if (!document.getElementById('f-nombre')) return;
  p.nombre = valor('f-nombre').trim(); p.eps = num(valor('f-eps')); p.ep = Math.max(0, num(valor('f-ep')) || 0);
  if (document.getElementById('f-desde')) { p.desde = num(valor('f-desde')); p.hasta = num(valor('f-hasta')); p.aprox = marcado('f-aprox'); }
  p.nota = valor('f-nota').trim(); p.visto = marcado('f-visto'); p.anunciada = marcado('f-anun');
}
function restaurarObraForm() {
  const s = ui.sheet; if (!s || s.k !== 'obra') return;
  const t = document.getElementById('f-titulo'), b = document.getElementById('f-buscar');
  if (t && s.tituloTmp != null) t.value = s.tituloTmp; if (b && s.buscarTmp != null) b.value = s.buscarTmp;
}

// ---------- eventos ----------
document.addEventListener('click', function (e) {
  const el = e.target.closest('[data-act]'); if (!el) return;
  if (el.tagName === 'LABEL') return;
  const f = ACT[el.dataset.act]; if (!f) return;
  e.preventDefault();
  f(el.dataset.v, el);
});
document.addEventListener('submit', function (e) {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  ui.bq = (document.getElementById('bq') || {}).value || '';
  const i = document.getElementById('bq'); if (i) i.blur();
  buscarAL();
});
document.addEventListener('input', function (e) {
  const el = e.target;
  if (el.dataset.in === 'q') { ui.q = el.value; const l = document.getElementById('lista'); if (l) l.innerHTML = listaHTML(); }
  if (el.id === 'bq') ui.bq = el.value;
});
document.addEventListener('change', function (e) {
  const el = e.target, k = el.dataset.ch; if (!k) return;
  if (k === 'leido') {
    const mg = obra(ui.ficha).manga; let n = Math.max(0, num(el.value) || 0); if (mg.caps) n = Math.min(mg.caps, n);
    mg.leido = n; autoEstadoManga(mg); guardar(); render();
  } else if (k === 'importar') {
    const f = el.files && el.files[0]; if (!f) return;
    const r = new FileReader();
    r.onload = function () {
      let d = null; try { d = migrar(JSON.parse(r.result)); } catch (x) {}
      el.value = '';
      if (!d) { toast('Ese archivo no es un respaldo de Anime-Manga'); return; }
      pedirConfirmacion('¿Importar respaldo?', 'Se reemplazan tus ' + db.obras.length + ' fichas por las ' + d.obras.length + ' del respaldo.', 'Importar', false, function () {
        db = d; guardar(); aplicarTema(); render(); toast('Respaldo importado');
      });
    };
    r.readAsText(f);
  }
});
// respuesta al tocar
const SEL_PRESS = '.btn,.iconbtn,.chip,.li,.tabbar button,.check,.opts button,.stepper button,.tag,.back,.seg button';
let pressEl = null, px = 0, py = 0;
document.addEventListener('pointerdown', function (e) {
  const el = e.target.closest(SEL_PRESS); if (!el) return;
  if (el.classList.contains('li') && e.target.closest('.check,button:not(.li)') && e.target.closest('.check,button:not(.li)') !== el) return;
  pressEl = el; px = e.clientX; py = e.clientY; el.classList.add('pressed');
}, { passive: true });
function soltar() { if (pressEl) { pressEl.classList.remove('pressed'); pressEl = null; } }
document.addEventListener('pointerup', soltar, { passive: true });
document.addEventListener('pointercancel', soltar, { passive: true });
document.addEventListener('pointermove', function (e) { if (pressEl && (Math.abs(e.clientX - px) > 10 || Math.abs(e.clientY - py) > 10)) soltar(); }, { passive: true });

// ---------- inicio ----------
aplicarTema();
render();
setInterval(function () {
  const a = ahoraSeg();
  document.querySelectorAll('[data-at]').forEach(function (el) { el.textContent = faltaTexto(+el.dataset.at, a); });
}, 30000);
if (/^https?:/.test(location.protocol) && !window.__SIN_RED__) {
  setTimeout(function () {
    bajarNoticias(false);
    const pend = db.obras.some(function (o) { return !o.cover || (o.anime && !o.anime.revisado); }) || Date.now() - (db.revisadoAL || 0) > DIA;
    if (pend) enriquecer(true, false); else refrescarEmisiones();
  }, 1200);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { refrescarEmisiones(); bajarNoticias(false); } });
}
