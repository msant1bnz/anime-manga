// Lógica pura de Anime-Manga (sin DOM). Se prueba con node.
const ESTADOS_ANIME = { terminado: 'Terminado', aldia: 'Al día', viendo: 'Viendo', pendiente: 'Pendiente', pausa: 'En pausa', abandonado: 'Abandonado' };
const ESTADOS_MANGA = { no: 'No leído', terminado: 'Terminado', aldia: 'Al día', viendo: 'Leyendo', pendiente: 'Pendiente', pausa: 'En pausa', abandonado: 'Abandonado' };
const FUENTES = { manga: 'Manga', novela: 'Novela ligera', original: 'Historia original' };
const TIPOS = { tv: 'Serie', pelicula: 'Película', especial: 'Especial' };
const FILTROS = [['todo', 'Todo'], ['viendo', 'Viendo'], ['pausa', 'En pausa'], ['pendiente', 'Pendiente'], ['terminado', 'Terminado'], ['abandonado', 'Abandonado']];

function uid() { return 'o' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function num(v) { const n = parseInt(v, 10); return isFinite(n) ? n : null; }
function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
function iniciales(t) {
  const w = String(t || '?').replace(/[^A-Za-z0-9 ]/g, ' ').split(/\s+/).filter(Boolean);
  return ((w[0] || '?')[0] + (w[1] ? w[1][0] : (w[0] || '').slice(1, 2))).toUpperCase();
}

function nuevaParte(x) {
  return Object.assign({ nombre: 'Temporada', tipo: 'tv', eps: null, desde: null, hasta: null, visto: false, ep: 0, aprox: false, anunciada: false, nota: '', al: 0, buscar: '' }, x || {});
}
function nuevaObra(titulo) { return { id: uid(), titulo: titulo || 'Sin título', buscar: titulo || '', cover: '', claves: [], extras: [], anime: null, manga: null }; }
function nuevoAnime() { return { estado: 'pendiente', fuente: 'manga', partes: [], al: 0 }; }
function nuevoManga() { return { etiqueta: 'Manga', caps: null, tomos: null, enPublicacion: false, estado: 'no', leido: 0, buscar: '', al: 0, nota: '' }; }

// ---------- cálculos ----------
function partesReales(obra) { return obra.anime ? obra.anime.partes.filter(function (p) { return !p.anunciada; }) : []; }
function epsVistosParte(p) { return p.visto ? (p.eps || 0) : Math.min(p.ep || 0, p.eps || Infinity); }

function animeResumen(obra) {
  const ps = partesReales(obra);
  let epsV = 0, epsT = 0, conocido = true;
  ps.forEach(function (p) { epsV += epsVistosParte(p); if (p.eps) epsT += p.eps; else conocido = false; });
  const enCurso = ps.filter(function (p) { return !p.visto && p.ep > 0; });
  const pendientes = ps.filter(function (p) { return !p.visto && !(p.ep > 0); });
  return { partes: ps.length, vistas: ps.filter(function (p) { return p.visto; }).length, epsVistos: epsV, epsTotal: epsT, totalConocido: conocido, enCurso: enCurso, pendientes: pendientes,
    anunciadas: obra.anime ? obra.anime.partes.filter(function (p) { return p.anunciada; }).length : 0 };
}

// Hasta qué capítulo del manga llega el anime (solo partes emitidas con rango)
function animeHasta(obra) {
  if (!obra.anime || obra.anime.fuente !== 'manga') return null;
  let m = null;
  partesReales(obra).forEach(function (p) { if (p.hasta != null && (m == null || p.hasta > m)) m = p.hasta; });
  return m;
}
function hastaVisto(obra) {
  if (!obra.anime) return null;
  let m = null;
  partesReales(obra).forEach(function (p) {
    if (p.hasta == null) return;
    if (p.visto) { if (m == null || p.hasta > m) m = p.hasta; }
  });
  return m;
}

function mangaStats(obra) {
  const mg = obra.manga; if (!mg) return null;
  const total = mg.caps || null, leido = mg.leido || 0, hasta = animeHasta(obra);
  return {
    total: total, leido: leido, hasta: hasta,
    sinAnimar: total != null && hasta != null ? Math.max(0, total - hasta) : null,
    animadosNoLeidos: hasta != null ? Math.max(0, hasta - leido) : null,
    porLeer: total != null ? Math.max(0, total - leido) : null,
    pct: total ? Math.min(1, leido / total) : 0
  };
}

// Segmentos para la barra del manga: [{desde, hasta, visto, nombre}] en % del total
function segmentosManga(obra) {
  const total = obra.manga && obra.manga.caps; if (!total || !obra.anime) return [];
  return partesReales(obra).filter(function (p) { return p.desde != null && p.hasta != null; })
    .map(function (p) {
      const d = Math.max(1, p.desde), h = Math.min(total, p.hasta);
      return { nombre: corto(p.nombre), ini: (d - 1) / total, fin: h / total, visto: p.visto };
    }).filter(function (s) { return s.fin > s.ini; })
    .sort(function (a, b) { return a.ini - b.ini; });
}
function corto(n) {
  const m = /^temporada\s+(\d+)/i.exec(n); if (m) return 'T' + m[1];
  return n.length > 10 ? n.slice(0, 9) + '…' : n;
}

// Estado que se usa para filtrar: el más "activo" entre anime y manga
function estadosObra(obra, lado) {
  const s = [];
  if (obra.anime && lado !== 'manga') s.push(obra.anime.estado);
  if (obra.manga && lado !== 'anime' && (obra.manga.estado !== 'no' || lado === 'manga')) s.push(obra.manga.estado);
  return s;
}
function tieneLado(obra, lado) { return !lado || (lado === 'anime' ? !!obra.anime : !!obra.manga); }
function pasaFiltro(obra, f, lado) {
  if (!tieneLado(obra, lado)) return false;
  if (lado === 'manga' && f === 'todo') return obra.manga.estado !== 'no';
  if (f === 'todo') return true;
  const s = estadosObra(obra, lado);
  if (f === 'terminado') return s.indexOf('terminado') >= 0 || s.indexOf('aldia') >= 0;
  return s.indexOf(f) >= 0;
}
function enCurso(obra, lado) { return tieneLado(obra, lado) && estadosObra(obra, lado).indexOf('viendo') >= 0; }

function ordenar(obras) {
  return obras.slice().sort(function (a, b) { return norm(a.titulo).localeCompare(norm(b.titulo)); });
}
function filtrar(obras, f, q, lado) {
  const nq = norm(q);
  return ordenar(obras).filter(function (o) { return (lado === 'extras' ? pasaFiltroExtras(o, f) : pasaFiltro(o, f, lado)) && (!nq || norm(o.titulo + ' ' + o.buscar).indexOf(nq) >= 0); });
}
function contar(obras, f, lado) { return obras.filter(function (o) { return pasaFiltro(o, f, lado); }).length; }
function filtrosDe(lado) {
  if (lado === 'extras') return FILTROS_EXTRAS;
  if (lado !== 'manga') return FILTROS;
  return FILTROS.map(function (f) { return f[0] === 'viendo' ? ['viendo', 'Leyendo'] : f; }).concat([['no', 'No leído']]);
}

// Texto de la fila en la biblioteca
function subtitulo(obra, lado) {
  const t = [];
  if (lado === 'manga') {
    const mg = obra.manga; if (!mg) return '';
    const et = mg.etiqueta || 'Manga', tot = mg.caps ? mg.caps + ' caps.' : (mg.enPublicacion ? 'en publicación' : '');
    if (mg.estado === 'terminado') return et + ' completo' + (mg.caps ? ' · ' + mg.caps + ' caps.' : '');
    if (mg.leido > 0) return 'Cap. ' + mg.leido + (mg.caps ? ' de ' + mg.caps : '');
    return [et, tot].filter(Boolean).join(' · ');
  }
  if (obra.anime) {
    const r = animeResumen(obra), ps = partesReales(obra);
    if (r.enCurso.length) {
      const p = r.enCurso[0];
      t.push('Ep. ' + p.ep + (p.eps ? ' de ' + p.eps : '') + (ps.length > 1 && p.nombre !== obra.titulo ? ' · ' + p.nombre : ''));
    } else if (obra.anime.estado === 'pendiente') t.push('Anime pendiente');
    else if (ps.length) {
      const vistas = ps.filter(function (p) { return p.visto; });
      t.push('Anime · ' + (vistas.length && vistas.length < ps.length ? vistas.length + ' de ' + ps.length + ' partes vistas' : describirPartes(ps)));
    } else t.push('Anime');
  }
  if (obra.manga && lado !== 'anime') {
    const mg = obra.manga, et = mg.etiqueta || 'Manga';
    if (mg.estado === 'terminado') t.push(et + ' completo');
    else if (mg.leido > 0) t.push(et + ' cap. ' + mg.leido + (mg.caps ? '/' + mg.caps : ''));
    else if (mg.estado === 'pendiente') t.push(et + ' pendiente');
  }
  return t.join(' · ');
}
function describirPartes(ps) {
  const tv = ps.filter(function (p) { return p.tipo === 'tv'; }), pel = ps.filter(function (p) { return p.tipo === 'pelicula'; }).length, out = [];
  if (tv.length > 1) out.push(tv.length + ' temporadas'); else if (tv.length === 1) out.push(tv[0].eps ? tv[0].eps + ' ep.' : 'serie');
  if (pel) out.push(pel + (pel > 1 ? ' películas' : ' película'));
  return out.join(' + ') || ps.length + ' partes';
}
function avisoManga(obra) {
  const st = mangaStats(obra); if (!st || st.hasta == null || obra.manga.estado === 'no') return '';
  const n = st.hasta - st.leido;
  return n > 0 ? 'Hay ' + n + ' caps. ya animados que no has leído' : '';
}
function aviso(obra) {
  if (!obra.anime) return '';
  const r = animeResumen(obra);
  const pend = r.pendientes.filter(function (p) { return p.tipo !== 'especial'; });
  if (!pend.length || obra.anime.estado === 'pendiente' || obra.anime.estado === 'abandonado') return '';
  if (obra.anime.estado === 'pausa' && r.vistas === 0) return '';
  const pel = pend.filter(function (p) { return p.tipo === 'pelicula'; }).length, tv = pend.length - pel;
  const partes = [];
  if (tv) partes.push(tv === 1 ? '1 temporada' : tv + ' temporadas');
  if (pel) partes.push(pel === 1 ? '1 película' : pel + ' películas');
  return (pend.length > 1 ? 'Te faltan ' : 'Te falta ') + partes.join(' y ');
}
function estadoPrincipal(obra, lado) {
  if (lado === 'manga') return obra.manga ? ESTADOS_MANGA[obra.manga.estado] || '' : '';
  if (obra.anime) return ESTADOS_ANIME[obra.anime.estado] || '';
  if (obra.manga) return ESTADOS_MANGA[obra.manga.estado] || '';
  return '';
}

// ---------- respaldo ----------
function migrar(db) {
  if (!db || typeof db !== 'object') return null;
  if (!Array.isArray(db.obras)) return null;
  db.v = 1;
  if (['auto', 'oscuro', 'dia'].indexOf(db.tema) < 0) db.tema = 'auto';
  if (!Array.isArray(db.eventos)) db.eventos = [];
  if (!db.revisadoAL) db.revisadoAL = 0;
  db.obras.forEach(function (o) {
    if (!o.id) o.id = uid();
    if (o.anime) { o.anime.partes = (o.anime.partes || []).map(nuevaParte); if (!ESTADOS_ANIME[o.anime.estado]) o.anime.estado = 'pendiente'; if (!FUENTES[o.anime.fuente]) o.anime.fuente = 'manga'; }
    if (o.manga) { o.manga = Object.assign(nuevoManga(), o.manga); if (!ESTADOS_MANGA[o.manga.estado]) o.manga.estado = 'no'; }
    if (o.cover && !/^https:\/\//.test(o.cover)) o.cover = '';
    if (!Array.isArray(o.claves)) o.claves = [];
    if (!Array.isArray(o.extras)) { o.extras = []; if (o.anime) o.anime.revisado = 0; if (o.manga) o.manga.extrasOk = false; }
    if (o.anime) { if (!Array.isArray(o.anime.emision)) o.anime.emision = []; if (!Array.isArray(o.anime.anuncios)) o.anime.anuncios = []; }
  });
  return db;
}
function dbInicial(seed) { return migrar({ v: 1, tema: 'auto', obras: JSON.parse(JSON.stringify(seed)) }); }

function csv(db) {
  const rows = [['Obra', 'Parte', 'Tipo', 'Episodios', 'Vista', 'Ep. actual', 'Caps. manga desde', 'Caps. manga hasta', 'Estado anime', 'Manga: estado', 'Manga: leído', 'Manga: total']];
  ordenar(db.obras).forEach(function (o) {
    const mg = o.manga;
    const mcols = mg ? [ESTADOS_MANGA[mg.estado], mg.leido || 0, mg.caps || ''] : ['', '', ''];
    if (o.anime && o.anime.partes.length) o.anime.partes.forEach(function (p) {
      rows.push([o.titulo, p.nombre, TIPOS[p.tipo] || p.tipo, p.eps || '', p.anunciada ? 'Anunciada' : (p.visto ? 'Sí' : 'No'), p.ep || '', p.desde == null ? '' : p.desde, p.hasta == null ? '' : p.hasta, ESTADOS_ANIME[o.anime.estado]].concat(mcols));
    });
    else rows.push([o.titulo, '', '', '', '', '', '', '', ''].concat(mcols));
  });
  return '﻿' + rows.map(function (r) {
    return r.map(function (c) { c = String(c); return /[;"\n]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c; }).join(';');
  }).join('\r\n');
}

// ---------- AniList ----------
const AL_URL = 'https://graphql.anilist.co';
const Q_BUSCAR = 'query($s:String){a:Page(perPage:6){media(search:$s,type:ANIME,sort:SEARCH_MATCH){...f}} m:Page(perPage:4){media(search:$s,type:MANGA,sort:SEARCH_MATCH){...f}}} fragment f on Media{id type format status episodes chapters volumes countryOfOrigin title{romaji english} startDate{year} coverImage{large}}';
const Q_UNO = 'query($s:String,$t:MediaType){Media(search:$s,type:$t,sort:SEARCH_MATCH){id type format status episodes chapters volumes countryOfOrigin title{romaji english} startDate{year} coverImage{large}}}';
const Q_ID = 'query($id:Int){Media(id:$id){id type format status episodes chapters volumes countryOfOrigin title{romaji english} startDate{year} coverImage{large}}}';
const Q_MEDIA = 'query($id:Int){Media(id:$id){id type format status episodes chapters volumes countryOfOrigin title{romaji english} startDate{year month day} coverImage{large} nextAiringEpisode{airingAt episode} airingSchedule(notYetAired:true,perPage:4){nodes{airingAt episode}} relations{edges{relationType node{id type format status episodes chapters volumes countryOfOrigin title{romaji english} startDate{year month day} coverImage{large}}}}}}';

function tituloAL(m) { return (m.title && (m.title.english || m.title.romaji)) || 'Sin título'; }
function infoAL(m) {
  return { al: m.id, tipo: m.type, formato: m.format || '', titulo: tituloAL(m), romaji: (m.title && m.title.romaji) || '', eps: m.episodes || null, caps: m.chapters || null, tomos: m.volumes || null,
    estado: m.status || '', pais: m.countryOfOrigin || '', anio: m.startDate && m.startDate.year || null, cover: (m.coverImage && m.coverImage.large) || '' };
}
function tipoDesdeFormato(f) { return f === 'MOVIE' ? 'pelicula' : (f === 'SPECIAL' || f === 'OVA') ? 'especial' : 'tv'; }
function formatoLegible(i) {
  const f = { TV: 'Serie', TV_SHORT: 'Serie corta', ONA: 'Serie web', MOVIE: 'Película', SPECIAL: 'Especial', OVA: 'OVA', MANGA: 'Manga', ONE_SHOT: 'One-shot', NOVEL: 'Novela' }[i.formato] || (i.tipo === 'MANGA' ? 'Manga' : 'Anime');
  return f + (i.anio ? ' · ' + i.anio : '') + (i.eps ? ' · ' + i.eps + ' ep.' : '') + (i.caps ? ' · ' + i.caps + ' caps.' : '') + (i.estado === 'RELEASING' ? ' · en emisión' : i.estado === 'NOT_YET_RELEASED' ? ' · próximamente' : '');
}
function fechaNum(m) { const d = m.startDate || {}; return (d.year || 9999) * 10000 + (d.month || 12) * 100 + (d.day || 28); }
const FORMATOS_CADENA = ['TV', 'TV_SHORT', 'ONA', 'MOVIE'];
// Recorre precuelas/secuelas a partir de un mapa id->media (con relaciones) ya descargado.
function idsVecinos(m) {
  return ((m.relations && m.relations.edges) || []).filter(function (e) {
    return (e.relationType === 'SEQUEL' || e.relationType === 'PREQUEL') && e.node.type === 'ANIME' && FORMATOS_CADENA.indexOf(e.node.format) >= 0;
  }).map(function (e) { return e.node.id; });
}
function mangaFuente(m) {
  const e = ((m.relations && m.relations.edges) || []).filter(function (e) { return (e.relationType === 'SOURCE' || e.relationType === 'ADAPTATION') && e.node.type === 'MANGA'; })[0];
  return e ? infoAL(e.node) : null;
}
function partesDesdeCadena(medias) {
  return medias.filter(function (m) { return FORMATOS_CADENA.indexOf(m.format) >= 0; })
    .sort(function (a, b) { return fechaNum(a) - fechaNum(b); })
    .map(function (m) {
      return nuevaParte({ nombre: tituloAL(m), tipo: tipoDesdeFormato(m.format), eps: m.episodes || null, al: m.id, anunciada: m.status === 'NOT_YET_RELEASED',
        nota: m.status === 'RELEASING' ? 'en emisión' : '' });
    });
}
function obraDesdeAnime(info, partes, mangaInfo, estado, vistos) {
  const o = nuevaObra(info.titulo);
  o.buscar = info.romaji || info.titulo; o.cover = info.cover;
  o.anime = { estado: estado || 'pendiente', fuente: mangaInfo ? 'manga' : 'original', partes: partes.map(function (p, i) { p.visto = !!(vistos && vistos[i]) && !p.anunciada; return p; }), al: info.al };
  if (mangaInfo) o.manga = Object.assign(nuevoManga(), { caps: mangaInfo.caps, tomos: mangaInfo.tomos, enPublicacion: mangaInfo.estado === 'RELEASING' || mangaInfo.estado === 'HIATUS', al: mangaInfo.al, buscar: mangaInfo.romaji,
    etiqueta: mangaInfo.pais === 'KR' ? 'Manhwa' : 'Manga' });
  return o;
}
function obraDesdeManga(info, estado, leido) {
  const o = nuevaObra(info.titulo);
  o.buscar = info.romaji || info.titulo; o.cover = info.cover;
  o.manga = Object.assign(nuevoManga(), { etiqueta: info.pais === 'KR' ? 'Manhwa' : 'Manga', caps: info.caps, tomos: info.tomos, enPublicacion: info.estado === 'RELEASING' || info.estado === 'HIATUS', al: info.al, buscar: info.romaji, estado: estado || 'pendiente', leido: leido || 0 });
  return o;
}
// Partes nuevas que aparecieron en AniList para una obra cuyas partes tienen id
function partesNuevas(obra, medias) {
  if (!obra.anime) return [];
  const ids = obra.anime.partes.map(function (p) { return p.al; }).filter(Boolean);
  if (!ids.length) return [];
  return partesDesdeCadena(medias).filter(function (p) { return ids.indexOf(p.al) < 0; });
}
function aplicarInfoManga(mg, info) {
  if (!mg || !info) return false;
  let cambio = false;
  if (!mg.al) { mg.al = info.al; cambio = true; }
  if (info.caps && info.caps !== mg.caps && !mg.capsManual) { mg.caps = info.caps; cambio = true; }
  if (info.tomos && !mg.tomos) { mg.tomos = info.tomos; cambio = true; }
  const pub = info.estado === 'RELEASING' || info.estado === 'HIATUS';
  if (info.estado && pub !== mg.enPublicacion) { if (mg.enPublicacion && info.estado === 'FINISHED') mg.termino = true; mg.enPublicacion = pub; cambio = true; }
  return cambio;
}

// ---------- emisión, anuncios y novedades (AniList) ----------
function mapearCadena(obra, medias, ahora) {
  const an = obra.anime, ev = [];
  if (!an) return ev;
  const cad = medias.filter(function (m) { return FORMATOS_CADENA.indexOf(m.format) >= 0; }).sort(function (a, b) { return fechaNum(a) - fechaNum(b); });
  cad.forEach(function (m) {
    const tipo = tipoDesdeFormato(m.format);
    let p = an.partes.filter(function (x) { return x.al === m.id; })[0];
    if (!p) {
      const libres = an.partes.filter(function (x) { return !x.al && x.tipo === tipo; });
      if (m.status === 'FINISHED') p = libres.filter(function (x) { return x.eps && m.episodes && x.eps === m.episodes; })[0];
      else p = libres.filter(function (x) { return x.anunciada || /emisi/.test(x.nota); })[0] || libres.filter(function (x) { return x.eps == null; })[0];
      if (p) p.al = m.id;
    }
    if (!p) {
      if (m.status !== 'RELEASING' && m.status !== 'NOT_YET_RELEASED') return;
      p = nuevaParte({ nombre: tituloAL(m), tipo: tipo, eps: m.episodes || null, al: m.id, anunciada: m.status === 'NOT_YET_RELEASED', nota: m.status === 'RELEASING' ? 'en emisión' : '' });
      an.partes.push(p);
      ev.push((m.status === 'RELEASING' ? 'Está en emisión: ' : 'Se anunció: ') + p.nombre);
      return;
    }
    if (p.anunciada && m.status && m.status !== 'NOT_YET_RELEASED') { p.anunciada = false; ev.push('Se estrenó ' + p.nombre); }
    if (m.status === 'RELEASING') { if (!/emisi/.test(p.nota)) p.nota = 'en emisión'; if (m.episodes) p.eps = m.episodes; }
    else if (m.status === 'FINISHED' && /emisi/.test(p.nota)) { p.nota = ''; if (m.episodes) p.eps = m.episodes; ev.push('Terminó de emitirse ' + p.nombre); }
    else if (p.eps == null && m.episodes) p.eps = m.episodes;
  });
  function nombreDe(id, m) { const p = an.partes.filter(function (x) { return x.al === id; })[0]; return p ? p.nombre : tituloAL(m); }
  an.emision = cad.filter(function (m) { return m.status === 'RELEASING' && m.nextAiringEpisode; }).map(function (m) {
    return { al: m.id, nombre: nombreDe(m.id, m), ep: m.nextAiringEpisode.episode, at: m.nextAiringEpisode.airingAt, eps: m.episodes || null,
      prox: ((m.airingSchedule && m.airingSchedule.nodes) || []).map(function (n) { return { ep: n.episode, at: n.airingAt }; }) };
  });
  an.anuncios = cad.filter(function (m) { return m.status === 'NOT_YET_RELEASED'; }).map(function (m) {
    const d = m.startDate || {};
    return { al: m.id, nombre: nombreDe(m.id, m), tipo: tipoDesdeFormato(m.format), fecha: { y: d.year || null, m: d.month || null, d: d.day || null } };
  });
  an.revisado = ahora || Date.now();
  return ev;
}
// Actualiza la emisión de una parte con un Media recién descargado
function refrescarEmision(obra, m) {
  const an = obra.anime; if (!an) return;
  an.emision = (an.emision || []).filter(function (e) { return e.al !== m.id; });
  if (m.status === 'RELEASING' && m.nextAiringEpisode) {
    const p = an.partes.filter(function (x) { return x.al === m.id; })[0];
    an.emision.push({ al: m.id, nombre: p ? p.nombre : tituloAL(m), ep: m.nextAiringEpisode.episode, at: m.nextAiringEpisode.airingAt, eps: m.episodes || null,
      prox: ((m.airingSchedule && m.airingSchedule.nodes) || []).map(function (n) { return { ep: n.episode, at: n.airingAt }; }) });
  }
}
// Próximo episodio todavía no emitido (si el guardado ya pasó, usa la lista de próximos)
function proximoEp(e, ahoraSeg) {
  const lista = [{ ep: e.ep, at: e.at }].concat(e.prox || []).filter(function (x) { return x.at > ahoraSeg; }).sort(function (a, b) { return a.at - b.at; });
  return lista[0] || null;
}
function proximos(db, ahoraSeg) {
  const out = [];
  db.obras.forEach(function (o) {
    if (!o.anime) return;
    (o.anime.emision || []).forEach(function (e) { const n = proximoEp(e, ahoraSeg); if (n) out.push({ obra: o, e: e, ep: n.ep, at: n.at }); });
  });
  return out.sort(function (a, b) { return a.at - b.at; });
}
function anunciados(db) {
  const out = [];
  db.obras.forEach(function (o) {
    if (!o.anime) return;
    const ids = (o.anime.anuncios || []).map(function (a) { return a.al; });
    (o.anime.anuncios || []).forEach(function (a) { out.push({ obra: o, nombre: a.nombre, tipo: a.tipo, fecha: a.fecha }); });
    o.anime.partes.forEach(function (p) { if (p.anunciada && (!p.al || ids.indexOf(p.al) < 0)) out.push({ obra: o, nombre: p.nombre, tipo: p.tipo, fecha: null }); });
  });
  function k(x) { const f = x.fecha || {}; return (f.y || 9999) * 10000 + (f.m || 13) * 100 + (f.d || 32); }
  return out.sort(function (a, b) { return k(a) - k(b) || norm(a.obra.titulo).localeCompare(norm(b.obra.titulo)); });
}
const MESES = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];
function fechaParcial(f) {
  if (!f || !f.y) return 'Sin fecha confirmada';
  if (!f.m) return String(f.y);
  return (f.d ? f.d + ' ' : '') + MESES[f.m - 1] + ' ' + f.y;
}
function faltaTexto(at, ahoraSeg) {
  let s = at - ahoraSeg;
  if (s <= 0) { const h = Math.floor(-s / 3600); return h < 1 ? 'recién estrenado' : 'estrenado hace ' + (h < 24 ? h + ' h' : Math.floor(h / 24) + ' d'); }
  const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const mi = Math.floor(s / 60);
  if (d > 0) return 'en ' + d + ' d ' + h + ' h';
  if (h > 0) return 'en ' + h + ' h ' + mi + ' min';
  return 'en ' + Math.max(1, mi) + ' min';
}
function agregarEventos(db, obra, textos, ahora) {
  textos.forEach(function (t) { db.eventos.unshift({ ts: ahora || Date.now(), id: obra.id, texto: t }); });
  if (db.eventos.length > 80) db.eventos.length = 80;
}
// Titulares: coincidencia por palabras completas con los nombres de la obra
function clavesObra(o) {
  const c = (o.soloClaves ? [] : [o.titulo]).concat(o.claves || []);
  if (o.alNombres && !o.soloClaves) c.push.apply(c, o.alNombres);
  return c.map(norm).filter(function (x) { return x.length >= 4 || /\d/.test(x) || x === 'jjk'; });
}
function coincide(texto, claves) {
  const t = ' ' + norm(texto) + ' ';
  return claves.some(function (k) { return t.indexOf(' ' + k + ' ') >= 0; });
}
function titularesDe(obra, items) { const c = clavesObra(obra); return (items || []).filter(function (i) { return coincide(i.t, c); }); }
function titularesLista(db, items) {
  const cs = db.obras.map(function (o) { return { o: o, c: clavesObra(o) }; });
  const out = [];
  (items || []).forEach(function (i) {
    const hit = cs.filter(function (x) { return coincide(i.t, x.c); });
    if (hit.length) out.push({ i: i, obras: hit.map(function (x) { return x.o; }) });
  });
  return out.sort(function (a, b) { return String(b.i.d || '').localeCompare(String(a.i.d || '')); });
}
function haceTexto(iso, ahora) {
  const t = Date.parse(iso); if (!isFinite(t)) return '';
  const m = Math.floor(((ahora || Date.now()) - t) / 60000);
  if (m < 60) return 'hace ' + Math.max(1, m) + ' min';
  if (m < 1440) return 'hace ' + Math.floor(m / 60) + ' h';
  const d = Math.floor(m / 1440); return d === 1 ? 'ayer' : 'hace ' + d + ' días';
}


// ---------- extras: OVAs, especiales, películas extra e historias extra del manga ----------
const REL_EXTRA = ['SIDE_STORY', 'SPIN_OFF', 'OTHER'];
const FORMATOS_EXTRA_ANIME = ['OVA', 'SPECIAL', 'ONA', 'MOVIE', 'TV_SHORT', 'TV'];
const FORMATOS_EXTRA_MANGA = ['MANGA', 'ONE_SHOT'];
const ETQ_EXTRA = { OVA: 'OVA', SPECIAL: 'Especial', ONA: 'Web', MOVIE: 'Película', TV_SHORT: 'Serie corta', TV: 'Serie', MANGA: 'Spin-off', ONE_SHOT: 'One-shot' };
function extrasDesde(medias, excluir) {
  const vistos = {}, out = [];
  (excluir || []).forEach(function (id) { vistos[id] = 1; });
  medias.forEach(function (m) { vistos[m.id] = 1; });
  medias.forEach(function (m) {
    ((m.relations && m.relations.edges) || []).forEach(function (e) {
      const n = e.node; if (!n || vistos[n.id] || REL_EXTRA.indexOf(e.relationType) < 0) return;
      const tipo = n.type === 'MANGA' ? 'manga' : 'anime';
      if ((tipo === 'anime' ? FORMATOS_EXTRA_ANIME : FORMATOS_EXTRA_MANGA).indexOf(n.format) < 0) return;
      vistos[n.id] = 1;
      out.push({ al: n.id, tipo: tipo, formato: n.format, nombre: tituloAL(n), eps: n.episodes || null, caps: n.chapters || null,
        anio: (n.startDate && n.startDate.year) || null, estado: n.status || '', visto: false, oculto: false });
    });
  });
  return out;
}
// Agrega los extras nuevos y actualiza datos de los existentes sin perder lo marcado
function unirExtras(obra, nuevos) {
  if (!Array.isArray(obra.extras)) obra.extras = [];
  const agregados = [];
  nuevos.forEach(function (n) {
    const ya = obra.extras.filter(function (x) { return x.al === n.al; })[0];
    if (ya) { ya.nombre = n.nombre; ya.eps = n.eps; ya.caps = n.caps; ya.anio = n.anio; ya.estado = n.estado; ya.formato = n.formato; }
    else { obra.extras.push(n); agregados.push(n); }
  });
  obra.extras.sort(function (a, b) { return (a.anio || 9999) - (b.anio || 9999) || a.nombre.localeCompare(b.nombre); });
  return agregados;
}
function extrasDe(obra, tipo, ocultos) {
  return (obra.extras || []).filter(function (x) { return (!tipo || x.tipo === tipo) && (ocultos ? x.oculto : !x.oculto); });
}
function resumenExtras(obra) {
  const v = extrasDe(obra);
  const an = v.filter(function (x) { return x.tipo === 'anime'; }).length, mg = v.length - an, vis = v.filter(function (x) { return x.visto; }).length;
  const t = [];
  if (an) t.push(an + (an === 1 ? ' extra de anime' : ' extras de anime'));
  if (mg) t.push(mg + (mg === 1 ? ' historia del manga' : ' historias del manga'));
  return { texto: t.join(' · '), vistos: vis, total: v.length };
}
function pasaFiltroExtras(obra, f) {
  const v = extrasDe(obra); if (!v.length) return false;
  if (f === 'anime' || f === 'manga') return v.some(function (x) { return x.tipo === f; });
  if (f === 'sinver') return v.some(function (x) { return !x.visto; });
  return true;
}
const FILTROS_EXTRAS = [['todo', 'Todo'], ['anime', 'Anime'], ['manga', 'Manga'], ['sinver', 'Sin ver']];
function detalleExtra(x) {
  return [ETQ_EXTRA[x.formato] || x.formato, x.anio, x.tipo === 'anime' ? (x.eps && x.formato !== 'MOVIE' ? x.eps + ' ep.' : '') : (x.caps ? x.caps + ' caps.' : ''),
    x.estado === 'NOT_YET_RELEASED' ? 'próximamente' : x.estado === 'RELEASING' ? 'en curso' : ''].filter(Boolean).join(' · ');
}

if (typeof module !== 'undefined') module.exports = {
  ESTADOS_ANIME, ESTADOS_MANGA, FUENTES, TIPOS, FILTROS, uid, num, norm, iniciales, nuevaParte, nuevaObra, nuevoAnime, nuevoManga,
  partesReales, epsVistosParte, animeResumen, animeHasta, hastaVisto, mangaStats, segmentosManga, corto, estadosObra, tieneLado, pasaFiltro, enCurso,
  ordenar, filtrar, contar, filtrosDe, subtitulo, aviso, avisoManga, estadoPrincipal, migrar, dbInicial, csv,
  AL_URL, Q_BUSCAR, Q_UNO, Q_ID, Q_MEDIA, tituloAL, infoAL, tipoDesdeFormato, formatoLegible, idsVecinos, mangaFuente, partesDesdeCadena, obraDesdeAnime, obraDesdeManga, partesNuevas, aplicarInfoManga,
  mapearCadena, refrescarEmision, proximoEp, proximos, anunciados, fechaParcial, faltaTexto, agregarEventos, clavesObra, coincide, titularesDe, titularesLista, haceTexto, MESES,
  extrasDesde, unirExtras, extrasDe, resumenExtras, pasaFiltroExtras, FILTROS_EXTRAS, detalleExtra, ETQ_EXTRA
};
