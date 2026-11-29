const L = require('../src/logic.js'); const { SEED } = require('../src/seed.js');
let ok = 0, fail = 0; function eq(a, b, m) { const A = JSON.stringify(a), B = JSON.stringify(b); if (A === B) ok++; else { fail++; console.log('FALLA', m, A, '!=', B); } }
const db = L.dbInicial(SEED);
eq(db.obras.length, 30, 'obras');
const ids = new Set(db.obras.map(o => o.id)); eq(ids.size, 30, 'ids unicos');
const jjk = db.obras.find(o => o.id === 'jjk');
eq(L.animeHasta(jjk), 181, 'jjk hasta');
eq(L.mangaStats(jjk), { total: 271, leido: 181, hasta: 181, sinAnimar: 90, animadosNoLeidos: 0, porLeer: 90, pct: 181 / 271 }, 'jjk stats');
eq(L.segmentosManga(jjk).map(s => s.nombre), ['T1', 'T2', 'T3'], 'jjk segs');
eq(L.subtitulo(jjk), 'Anime · 3 temporadas + 1 película · Manga cap. 181/271', 'jjk sub');
const bc = db.obras.find(o => o.id === 'black-clover');
eq(L.subtitulo(bc), 'Ep. 150 de 170', 'bc sub');
eq(L.enCurso(bc), true, 'bc encurso');
const hq = db.obras.find(o => o.id === 'haikyuu'); eq(L.aviso(hq), 'Te falta 1 película', 'hq aviso');
const ev = db.obras.find(o => o.id === 'evangelion'); eq(L.aviso(ev), 'Te faltan 6 películas', 'eva aviso'); eq(L.animeHasta(ev), null, 'eva hasta');
const ber = db.obras.find(o => o.id === 'berserk'); eq(L.subtitulo(ber), 'Manga cap. 3', 'berserk sub'); eq(L.estadoPrincipal(ber), 'En pausa', 'berserk estado');
eq(L.filtrar(db.obras, 'viendo', '').map(o => o.id), ['black-clover', 'dbs'], 'filtro viendo');
eq(L.filtrar(db.obras, 'pausa', '').map(o => o.id), ['berserk', 'jjk', 'monster', 'ragnarok', 'sao'], 'filtro pausa');
eq(L.filtrar(db.obras, 'todo', 'shingeki').length, 1, 'buscar');
eq(L.filtrar(db.obras, 'todo', 'kaiju').map(o => o.id), ['kaiju8'], 'buscar kaiju');
const c = L.csv(db); eq(c.charCodeAt(0), 0xfeff, 'csv bom'); eq(c.split('\r\n')[0].split(';').length, 12, 'csv cols');
eq(L.migrar({ obras: 'x' }), null, 'migrar malo');
const m2 = L.migrar(JSON.parse(JSON.stringify(db))); eq(m2.obras.length, 30, 'migrar ok');
// AniList parsing
const mk = (id, format, y, rel, status) => ({ id, type: 'ANIME', format, status: status || 'FINISHED', episodes: 12, title: { romaji: 'X' + id }, startDate: { year: y }, coverImage: { large: 'https://s4.anilist.co/x' + id + '.jpg' }, relations: { edges: rel || [] } });
const a = mk(1, 'TV', 2020, [{ relationType: 'SEQUEL', node: { id: 2, type: 'ANIME', format: 'TV' } }, { relationType: 'SOURCE', node: { id: 9, type: 'MANGA', format: 'MANGA', chapters: 100, status: 'FINISHED', countryOfOrigin: 'KR', title: { romaji: 'M' } } }]);
const b = mk(2, 'TV', 2022, [{ relationType: 'PREQUEL', node: { id: 1, type: 'ANIME', format: 'TV' } }, { relationType: 'SEQUEL', node: { id: 3, type: 'ANIME', format: 'MOVIE' } }]);
const cc = mk(3, 'MOVIE', 2023, [], 'NOT_YET_RELEASED');
eq(L.idsVecinos(a), [2], 'vecinos'); eq(L.idsVecinos(b), [1, 3], 'vecinos b');
const partes = L.partesDesdeCadena([cc, a, b]); eq(partes.map(p => [p.al, p.tipo, p.anunciada]), [[1, 'tv', false], [2, 'tv', false], [3, 'pelicula', true]], 'cadena');
const mi = L.mangaFuente(a); eq([mi.al, mi.caps, mi.pais], [9, 100, 'KR'], 'manga fuente');
const ob = L.obraDesdeAnime(L.infoAL(a), partes, mi, 'aldia', [true, true, true]);
eq([ob.anime.partes.map(p => p.visto), ob.manga.etiqueta, ob.anime.fuente], [[true, true, false], 'Manhwa', 'manga'], 'obra desde anime');
eq(L.partesNuevas(ob, [a, b, cc, mk(4, 'TV', 2026)]).map(p => p.al), [4], 'partes nuevas');
const mg = L.nuevoManga(); eq(L.aplicarInfoManga(mg, { al: 5, caps: 50, tomos: 5, estado: 'RELEASING' }), true, 'aplicar'); eq([mg.caps, mg.enPublicacion], [50, true], 'aplicar vals');
eq(L.iniciales('Jujutsu Kaisen'), 'JK', 'iniciales'); eq(L.iniciales('Monster'), 'MO', 'iniciales 1');
// emisión y anuncios
{
  const d2 = L.dbInicial(SEED); const bc2 = d2.obras.find(o => o.id === 'black-clover');
  const now = 1795990000;
  const m1 = { id: 97940, format: 'TV', status: 'FINISHED', episodes: 170, startDate: { year: 2017, month: 10 }, title: { romaji: 'Black Clover' } };
  const m2 = { id: 500, format: 'TV', status: 'RELEASING', episodes: null, startDate: { year: 2026, month: 10 }, title: { romaji: 'Black Clover 2' }, nextAiringEpisode: { episode: 9, airingAt: now + 3600 * 30 }, airingSchedule: { nodes: [{ episode: 9, airingAt: now + 3600 * 30 }, { episode: 10, airingAt: now + 3600 * 198 }] } };
  const m3 = { id: 501, format: 'MOVIE', status: 'NOT_YET_RELEASED', episodes: 1, startDate: { year: 2027, month: 7 }, title: { english: 'Black Clover Movie 2' } };
  const ev = L.mapearCadena(bc2, [m3, m2, m1], 1);
  eq(bc2.anime.partes.map(p => [p.al, p.anunciada]), [[97940, false], [0, false], [500, false], [501, true]], 'mapeo cadena');
  eq(ev, ['Se anunció: Black Clover Movie 2'], 'eventos');
  eq(bc2.anime.emision.map(e => [e.nombre, e.ep]), [['Temporada 2 (2026)', 9]], 'emision');
  eq(L.proximoEp(bc2.anime.emision[0], now + 3600 * 31), { ep: 10, at: now + 3600 * 198 }, 'proximo salta');
  eq(L.proximos(d2, now).length, 1, 'proximos');
  eq(L.anunciados(d2).filter(a => a.obra.id === 'black-clover').map(a => [a.nombre, L.fechaParcial(a.fecha)]), [['Black Clover Movie 2', 'jul. 2027']], 'anunciados');
  eq(L.faltaTexto(now + 3600 * 30, now), 'en 1 d 6 h', 'falta'); eq(L.faltaTexto(now + 125, now), 'en 2 min', 'falta min');
  // segunda pasada: termina la emisión
  m2.status = 'FINISHED'; m2.episodes = 12; delete m2.nextAiringEpisode;
  eq(L.mapearCadena(bc2, [m1, m2, m3], 2), ['Terminó de emitirse Temporada 2 (2026)'], 'termino');
  const jj = d2.obras.find(o => o.id === 'jjk');
  L.mapearCadena(jj, [{ id: 7, format: 'TV', status: 'NOT_YET_RELEASED', startDate: { year: 2027 }, title: { romaji: 'JJK 4' } }], 1);
  eq(jj.anime.partes.filter(p => p.anunciada).map(p => p.al), [7], 'jjk anunciada mapeada');
  eq(jj.anime.partes.length, 5, 'jjk sin duplicar');
  // titulares
  const items = [{ t: "Jujutsu Kaisen Season 4 Reveals Premiere Date", d: '2026-11-28T10:00:00Z' }, { t: 'Monster Hunter Wilds update', d: '2026-11-27' }, { t: "Naoki Urasawa's Monster gets new Blu-ray", d: '2026-11-26' }, { t: 'Haikyu!! FINAL movie trailer', d: '2026-11-25' }, { t: 'Kaiju No. 8 game', d: '2026-11-24' }, { t: 'Dr.STONE exhibition', d: '2026-11-23' }];
  const tl = L.titularesLista(d2, items);
  eq(tl.map(x => x.obras.map(o => o.id)), [['jjk'], ['monster'], ['haikyuu'], ['kaiju8'], ['dr-stone']], 'titulares');
}
// extras
{
  const d3 = L.dbInicial(SEED); const sk = d3.obras.find(o => o.id === 'shingeki');
  eq(Array.isArray(sk.extras), true, 'extras migrado');
  const main = { id: 16498, relations: { edges: [
    { relationType: 'SIDE_STORY', node: { id: 1, type: 'ANIME', format: 'OVA', episodes: 2, title: { english: 'No Regrets' }, startDate: { year: 2014 }, status: 'FINISHED' } },
    { relationType: 'SUMMARY', node: { id: 2, type: 'ANIME', format: 'MOVIE', title: { romaji: 'Recap' }, startDate: { year: 2015 } } },
    { relationType: 'SEQUEL', node: { id: 3, type: 'ANIME', format: 'TV', title: { romaji: 'S2' } } },
    { relationType: 'SPIN_OFF', node: { id: 4, type: 'MANGA', format: 'MANGA', chapters: 20, title: { romaji: 'Lost Girls' }, startDate: { year: 2015 } } },
    { relationType: 'SIDE_STORY', node: { id: 5, type: 'MANGA', format: 'NOVEL', title: { romaji: 'Novela' } } }] } };
  const ex = L.extrasDesde([main], []);
  eq(ex.map(x => [x.al, x.tipo]), [[1, 'anime'], [4, 'manga']], 'extras filtrados');
  eq(L.unirExtras(sk, ex).length, 2, 'unir'); sk.extras[0].visto = true;
  eq(L.unirExtras(sk, L.extrasDesde([main], [])).length, 0, 'unir sin duplicar'); eq(sk.extras[0].visto, true, 'conserva visto');
  eq(L.resumenExtras(sk), { texto: '1 extra de anime · 1 historia del manga', vistos: 1, total: 2 }, 'resumen extras');
  eq(L.filtrar(d3.obras, 'manga', '', 'extras').map(o => o.id), ['shingeki'], 'filtro extras');
  eq(L.detalleExtra(sk.extras[0]), 'OVA · 2014 · 2 ep.', 'detalle');
}
console.log(ok + ' ok, ' + fail + ' fallas'); process.exit(fail ? 1 : 0);
