// Lista inicial de Matías (29-11-2026). Rangos de capítulos investigados; "aprox" = estimado, editable en la app.
// p(nombre, tipo, eps, desde, hasta, extra)  tipo: tv | pelicula | especial
const SEED = (function () {
  function p(nombre, tipo, eps, desde, hasta, x) {
    return Object.assign({ nombre: nombre, tipo: tipo, eps: eps, desde: desde, hasta: hasta, visto: true, ep: 0, aprox: false, anunciada: false, nota: '' }, x || {});
  }
  const NO = { visto: false };
  const ANUN = { visto: false, anunciada: true };
  function manga(caps, tomos, fin, estado, leido, x) {
    return Object.assign({ etiqueta: 'Manga', caps: caps, tomos: tomos, enPublicacion: !fin, estado: estado, leido: leido || 0, buscar: '' }, x || {});
  }
  function o(id, titulo, buscar, anime, mng) {
    return { id: id, titulo: titulo, buscar: buscar, cover: '', anime: anime, manga: mng };
  }
  function a(estado, fuente, partes) { return { estado: estado, fuente: fuente, partes: partes, al: 0 }; }

  const CLAVES = {
    naruto: ['Naruto'], shingeki: ['Attack on Titan', 'Shingeki no Kyojin'], jjk: ['Jujutsu Kaisen', 'JJK'], fmab: ['Fullmetal Alchemist'],
    'death-note': ['Death Note'], 'dr-stone': ['Dr. Stone', 'Dr.STONE'], 'tokyo-revengers': ['Tokyo Revengers'], haikyuu: ['Haikyu', 'Haikyuu'],
    evangelion: ['Evangelion'], 'tokyo-ghoul': ['Tokyo Ghoul'], 'tokyo-ghoul-re': ['Tokyo Ghoul:re'], hxh: ['Hunter x Hunter'],
    sao: ['Sword Art Online'], 'blue-lock': ['Blue Lock', 'BLUELOCK'], chainsaw: ['Chainsaw Man'], kaiju8: ['Kaiju No. 8', 'Kaiju No 8', 'Kaiju N 8'],
    'black-clover': ['Black Clover'], assassination: ['Assassination Classroom'], cote: ['Classroom of the Elite'], dbz: ['Dragon Ball Z'],
    dbs: ['Dragon Ball Super'], 'solo-leveling': ['Solo Leveling'], monster: ['Naoki Urasawa'], 'code-geass': ['Code Geass'],
    kaguya: ['Kaguya-sama', 'Love is War'], 'psycho-pass': ['Psycho-Pass', 'Psycho Pass'], dandadan: ['Dandadan', 'Dan Da Dan'],
    ragnarok: ['Record of Ragnarok', 'Shuumatsu no Valkyrie'], gachiakuta: ['Gachiakuta'], berserk: ['Berserk']
  };
  const L = [
    o('naruto', 'Naruto', 'Naruto',
      a('terminado', 'manga', [p('Naruto', 'tv', 220, 1, 238), p('Naruto Shippuden', 'tv', 500, 239, 700)]),
      manga(700, 72, true, 'no')),
    o('shingeki', 'Shingeki no Kyojin', 'Shingeki no Kyojin',
      a('terminado', 'manga', [
        p('Temporada 1', 'tv', 25, 1, 33), p('Temporada 2', 'tv', 12, 34, 50),
        p('Temporada 3 · parte 1', 'tv', 12, 51, 70), p('Temporada 3 · parte 2', 'tv', 10, 71, 90),
        p('Temporada final · parte 1', 'tv', 16, 91, 116), p('Temporada final · parte 2', 'tv', 12, 117, 130),
        p('Capítulos finales · especial 1', 'especial', 1, 131, 134), p('Capítulos finales · especial 2', 'especial', 1, 135, 139)]),
      manga(139, 34, true, 'no')),
    o('jjk', 'Jujutsu Kaisen', 'Jujutsu Kaisen',
      a('aldia', 'manga', [
        p('Temporada 1', 'tv', 24, 1, 63), p('Jujutsu Kaisen 0', 'pelicula', 1, null, null, { nota: 'manga tomo 0' }),
        p('Temporada 2', 'tv', 23, 64, 137), p('Temporada 3 · El juego del sacrificio, parte 1', 'tv', 12, 138, 181),
        p('Temporada 4 · El juego del sacrificio, parte 2', 'tv', null, 182, null, ANUN)]),
      manga(271, 30, true, 'pausa', 181)),
    o('fmab', 'Fullmetal Alchemist: Brotherhood', 'Fullmetal Alchemist: Brotherhood',
      a('terminado', 'manga', [p('Fullmetal Alchemist: Brotherhood', 'tv', 64, 1, 108)]),
      manga(108, 27, true, 'no', 0, { buscar: 'Hagane no Renkinjutsushi' })),
    o('death-note', 'Death Note', 'Death Note',
      a('terminado', 'manga', [p('Death Note', 'tv', 37, 1, 108)]),
      manga(108, 12, true, 'no')),
    o('dr-stone', 'Dr. Stone', 'Dr. Stone',
      a('terminado', 'manga', [
        p('Temporada 1', 'tv', 24, 1, 60), p('Stone Wars', 'tv', 11, 60, 84), p('Ryusui', 'especial', 1, 84, 89),
        p('New World', 'tv', 22, 90, 142), p('Science Future', 'tv', 37, 143, 232, { aprox: true })]),
      manga(232, 27, true, 'no')),
    o('tokyo-revengers', 'Tokyo Revengers', 'Tokyo Revengers',
      a('aldia', 'manga', [
        p('Temporada 1', 'tv', 24, 1, 77), p('Choque de Navidad', 'tv', 13, 78, 121), p('Arco Tenjiku', 'tv', 13, 122, 185),
        p('Temporada final', 'tv', null, 186, null, ANUN)]),
      manga(278, 31, true, 'no')),
    o('haikyuu', 'Haikyuu!!', 'Haikyuu!!',
      a('terminado', 'manga', [
        p('Temporada 1', 'tv', 25, 1, 71, { aprox: true }), p('Temporada 2', 'tv', 25, 72, 152, { aprox: true }),
        p('Temporada 3', 'tv', 10, 153, 190, { aprox: true }), p('Temporada 4', 'tv', 25, 191, 292),
        p('La batalla del basurero', 'pelicula', 1, 293, 325, NO),
        p('Haikyuu!! Final (2 películas)', 'pelicula', null, 326, 402, ANUN)]),
      manga(402, 45, true, 'no')),
    o('evangelion', 'Neon Genesis Evangelion', 'Neon Genesis Evangelion',
      a('terminado', 'original', [
        p('Serie (1995)', 'tv', 26, null, null),
        p('Death and Rebirth (1997)', 'pelicula', 1, null, null, NO), p('The End of Evangelion (1997)', 'pelicula', 1, null, null, NO),
        p('Rebuild 1.0: You Are (Not) Alone', 'pelicula', 1, null, null, NO), p('Rebuild 2.0: You Can (Not) Advance', 'pelicula', 1, null, null, NO),
        p('Rebuild 3.0: You Can (Not) Redo', 'pelicula', 1, null, null, NO), p('Rebuild 3.0+1.0: Thrice Upon a Time', 'pelicula', 1, null, null, NO)]),
      null),
    o('tokyo-ghoul', 'Tokyo Ghoul', 'Tokyo Ghoul',
      a('terminado', 'manga', [p('Temporada 1', 'tv', 12, 1, 66, { aprox: true }), p('Tokyo Ghoul √A', 'tv', 12, 67, 143, { aprox: true, nota: 'se aparta del manga' })]),
      manga(143, 14, true, 'terminado', 143)),
    o('tokyo-ghoul-re', 'Tokyo Ghoul:re', 'Tokyo Ghoul:re',
      a('terminado', 'manga', [p(':re · temporada 1', 'tv', 12, 1, 83, { aprox: true }), p(':re · temporada 2', 'tv', 12, 84, 179, { aprox: true })]),
      manga(179, 16, true, 'terminado', 179)),
    o('hxh', 'Hunter x Hunter', 'Hunter x Hunter (2011)',
      a('terminado', 'manga', [p('Hunter x Hunter (2011)', 'tv', 148, 1, 339)]),
      manga(null, 38, false, 'no', 0, { buscar: 'Hunter x Hunter' })),
    o('sao', 'Sword Art Online', 'Sword Art Online',
      a('pausa', 'novela', [p('Temporada 1', 'tv', 25, null, null), p('Temporada 2', 'tv', 24, null, null),
        p('Alicization', 'tv', 24, null, null, NO), p('Alicization · War of Underworld', 'tv', 23, null, null, NO)]),
      null),
    o('blue-lock', 'Blue Lock', 'Blue Lock',
      a('aldia', 'manga', [p('Temporada 1', 'tv', 24, 1, 94), p('Temporada 2', 'tv', 14, 95, 150), p('Temporada 3 · Neo Egoist League', 'tv', null, 151, null, ANUN)]),
      manga(null, null, false, 'no')),
    o('chainsaw', 'Chainsaw Man', 'Chainsaw Man',
      a('aldia', 'manga', [p('Temporada 1', 'tv', 12, 1, 38), p('Película: arco de Reze', 'pelicula', 1, 39, 52), p('Temporada 2', 'tv', null, 53, null, ANUN)]),
      manga(232, null, true, 'no')),
    o('kaiju8', 'Kaiju N.º 8', 'Kaijuu 8-gou',
      a('aldia', 'manga', [p('Temporada 1', 'tv', 12, 1, 38), p('Temporada 2', 'tv', 11, 39, 83)]),
      manga(129, 16, true, 'no')),
    o('black-clover', 'Black Clover', 'Black Clover',
      a('viendo', 'manga', [p('Black Clover', 'tv', 170, 1, 272, { visto: false, ep: 150 }),
        p('La espada del Rey Mago', 'pelicula', 1, null, null, { visto: false, nota: 'historia original' }),
        p('Temporada 2 (2026)', 'tv', null, 273, null, { visto: false, nota: 'en emisión desde oct. 2026' })]),
      manga(392, 38, true, 'no')),
    o('assassination', 'Assassination Classroom', 'Ansatsu Kyoushitsu',
      a('terminado', 'manga', [p('Temporada 1', 'tv', 22, 1, 88, { aprox: true }), p('Temporada 2', 'tv', 25, 89, 180, { aprox: true })]),
      manga(180, 21, true, 'no')),
    o('cote', 'Classroom of the Elite', 'Youkoso Jitsuryoku Shijou Shugi no Kyoushitsu e',
      a('aldia', 'novela', [p('Temporada 1', 'tv', 12, null, null), p('Temporada 2', 'tv', 13, null, null), p('Temporada 3', 'tv', 13, null, null)]),
      null),
    o('dbz', 'Dragon Ball Z', 'Dragon Ball Z',
      a('terminado', 'manga', [p('Dragon Ball Z', 'tv', 291, 195, 519), p('Dragon Ball Z Kai', 'tv', 167, 195, 519)]),
      manga(519, 42, true, 'no', 0, { buscar: 'Dragon Ball' })),
    o('dbs', 'Dragon Ball Super', 'Dragon Ball Super',
      a('viendo', 'manga', [p('Dragon Ball Super (2015)', 'tv', 131, null, null, { nota: 'va en paralelo al manga' }),
        p('Dragon Ball Super: Beerus (2026)', 'tv', null, null, null, { visto: false, ep: 1, nota: 'remake, en emisión', buscar: 'Dragon Ball Super: Beerus' }),
        p('Dragon Ball Super: Patrulla Galáctica', 'tv', null, null, null, ANUN)]),
      manga(null, null, false, 'no')),
    o('solo-leveling', 'Solo Leveling', 'Ore dake Level Up na Ken',
      a('aldia', 'manga', [p('Temporada 1', 'tv', 12, 1, 45, { aprox: true }), p('Temporada 2', 'tv', 13, 46, 110)]),
      manga(179, null, true, 'no', 0, { etiqueta: 'Manhwa', buscar: 'Na Honjaman Level Up' })),
    o('monster', 'Monster', 'Monster',
      a('pausa', 'manga', [p('Monster', 'tv', 74, 1, 162, { visto: false, ep: 0, nota: 'no recuerdas el episodio' })]),
      manga(162, 18, true, 'no')),
    o('code-geass', 'Code Geass', 'Code Geass: Hangyaku no Lelouch',
      a('terminado', 'original', [p('Code Geass', 'tv', 25, null, null), p('Code Geass R2', 'tv', 25, null, null)]),
      null),
    o('kaguya', 'Kaguya-sama: Love is War', 'Kaguya-sama wa Kokurasetai',
      a('terminado', 'manga', [p('Temporada 1', 'tv', 12, 1, 50, { aprox: true }), p('Temporada 2', 'tv', 12, 51, 94, { aprox: true }),
        p('Ultra Romantic', 'tv', 13, 95, 138), p('El primer beso que nunca termina', 'pelicula', 1, 142, 151)]),
      manga(281, 28, true, 'no')),
    o('psycho-pass', 'Psycho-Pass', 'Psycho-Pass',
      a('terminado', 'original', [p('Temporada 1', 'tv', 22, null, null), p('Temporada 2', 'tv', 11, null, null),
        p('Psycho-Pass: la película (2015)', 'pelicula', 1, null, null, NO), p('Sinners of the System (3 películas)', 'pelicula', 3, null, null, NO),
        p('Temporada 3', 'tv', 8, null, null, NO), p('First Inspector', 'pelicula', 1, null, null, NO), p('Providence (2023)', 'pelicula', 1, null, null, NO)]),
      manga(null, null, true, 'pendiente', 0, { nota: 'adapta la temporada 1' })),
    o('dandadan', 'Dandadan', 'Dandadan',
      a('aldia', 'manga', [p('Temporada 1', 'tv', 12, 1, 33), p('Temporada 2', 'tv', 12, 34, 71), p('Temporada 3', 'tv', null, 72, null, ANUN)]),
      manga(null, null, false, 'no')),
    o('ragnarok', 'Record of Ragnarok', 'Shuumatsu no Valkyrie',
      a('pausa', 'manga', [p('Temporada 1', 'tv', 12, 1, 19), p('Temporada 2', 'tv', 15, 20, 54, NO), p('Temporada 3', 'tv', null, 55, 86, { visto: false, aprox: true })]),
      manga(null, null, false, 'no')),
    o('gachiakuta', 'Gachiakuta', 'Gachiakuta',
      a('aldia', 'manga', [p('Temporada 1', 'tv', 24, 1, 87), p('Temporada 2', 'tv', null, 88, null, ANUN)]),
      manga(null, null, false, 'no')),
    o('berserk', 'Berserk', 'Berserk', null,
      manga(null, null, false, 'pausa', 3, { nota: 'tomo 1, «Los guardianes del deseo (1)»' }))
  ];
  L.forEach(function (x) { x.claves = CLAVES[x.id] || []; if (x.id === 'monster') x.soloClaves = true; });
  return L;
})();
if (typeof module !== 'undefined') module.exports = { SEED };
