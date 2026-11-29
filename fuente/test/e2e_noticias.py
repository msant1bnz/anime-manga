import json, threading, http.server, functools, time
from playwright.sync_api import sync_playwright
PORT = 8765
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory='/home/claude/anime-manga/fuente/dist/github')
class Q(http.server.ThreadingHTTPServer): pass
srv = Q(('127.0.0.1', PORT), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
NOW = int(time.time())
def med(i, fmt='TV', st='FINISHED', eps=12, y=2020, rel=None, nxt=None, t='ANIME', title=None):
    m = {'id': i, 'type': t, 'format': fmt, 'status': st, 'episodes': eps, 'chapters': None, 'volumes': None, 'countryOfOrigin': 'JP',
         'title': {'romaji': title or 'T%d' % i, 'english': None}, 'startDate': {'year': y, 'month': 1, 'day': 1}, 'coverImage': {'large': ''},
         'relations': {'edges': rel or []}}
    if nxt: m['nextAiringEpisode'] = {'episode': nxt[0], 'airingAt': nxt[1]}; m['airingSchedule'] = {'nodes': [{'episode': nxt[0] + k, 'airingAt': nxt[1] + k * 604800} for k in range(4)]}
    return m
IDS = {'Black Clover': 97940, 'Jujutsu Kaisen': 113415, 'Dragon Ball Super: Beerus': 600}
MED = {
  97940: med(97940, eps=170, y=2017, title='Black Clover', rel=[{'relationType': 'SEQUEL', 'node': {'id': 500, 'type': 'ANIME', 'format': 'TV'}},
     {'relationType': 'SIDE_STORY', 'node': {'id': 801, 'type': 'ANIME', 'format': 'OVA', 'episodes': 1, 'status': 'FINISHED', 'title': {'romaji': 'Black Clover: Jump Festa 2016 Special'}, 'startDate': {'year': 2016}}},
     {'relationType': 'SUMMARY', 'node': {'id': 802, 'type': 'ANIME', 'format': 'SPECIAL', 'title': {'romaji': 'Recap'}, 'startDate': {'year': 2018}}}]),
  500: med(500, st='RELEASING', eps=None, y=2026, title='Black Clover (2026)', nxt=(9, NOW + 3600 * 20 + 600), rel=[{'relationType': 'PREQUEL', 'node': {'id': 97940, 'type': 'ANIME', 'format': 'TV'}}]),
  113415: med(113415, eps=24, title='Jujutsu Kaisen', rel=[{'relationType': 'SEQUEL', 'node': {'id': 700, 'type': 'ANIME', 'format': 'TV'}}]),
  700: med(700, st='NOT_YET_RELEASED', eps=None, y=2027, title='Jujutsu Kaisen: Shimetsu Kaiyuu Kouhen'),
  600: med(600, st='RELEASING', eps=None, y=2026, title='Dragon Ball Super: Beerus', nxt=(8, NOW + 3600 * 70)),
}
n = {'c': 0}
def anilist(route):
    b = json.loads(route.request.post_data); q = b['query']; v = b['variables']; n['c'] += 1
    if 'search' in q and 'Page' not in q:
        s = v['s']; i = IDS.get(s, 10000 + sum(map(ord, s)) % 5000 + (50000 if v.get('t') == 'MANGA' else 0))
        d = {'Media': med(i, t=v.get('t', 'ANIME'), title=s)}
    elif 'relations' in q:
        d = {'Media': MED.get(v['id'], med(v['id']))}
    else:
        d = {'Media': med(v['id'], t='MANGA', fmt='MANGA')}
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'data': d}))
NOT = {'actualizado': '2026-11-29T20:00:00Z', 'fuentes': [{'nombre': 'Anime News Network', 'ok': True}, {'nombre': 'Somoskudasai', 'ok': True}],
       'items': [{'t': 'Jujutsu Kaisen Season 4 Reveals Premiere Date in Teaser', 'u': 'https://example.com/a', 'f': 'Anime News Network', 'd': '2026-11-29T15:00:00Z'},
                 {'t': 'Black Clover temporada 2 revela nuevo opening', 'u': 'https://example.com/b', 'f': 'Somoskudasai', 'd': '2026-11-28T15:00:00Z'},
                 {'t': 'Monster Hunter Wilds update', 'u': 'https://example.com/c', 'f': 'Anime News Network', 'd': '2026-11-28T10:00:00Z'}]}
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2, color_scheme='dark')
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://graphql.anilist.co/**', anilist)
    pg.route('https://raw.githubusercontent.com/**', lambda r: r.fulfill(status=200, content_type='application/json', body=json.dumps(NOT)))
    pg.add_init_script('window.__RITMO__=5')
    pg.goto('http://127.0.0.1:%d/' % PORT)
    pg.wait_for_timeout(2500); pg.wait_for_function("!document.querySelector('.spin')", timeout=90000); pg.wait_for_timeout(500)
    print('consultas', n['c'])
    pg.screenshot(path='/home/claude/animanga/shots/20-biblioteca-emision.png')
    pg.click('.tabbar button[data-v=news]'); pg.wait_for_timeout(500)
    pg.screenshot(path='/home/claude/animanga/shots/21-noticias.png', full_page=True)
    pg.click('.tabbar button[data-v=bib]'); pg.wait_for_timeout(400)
    pg.click('.li[data-id=black-clover]'); pg.wait_for_timeout(600)
    pg.click('button[data-act=vista][data-v=extras]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/home/claude/animanga/shots/23-ficha-extras.png', full_page=True)
    print('extras visibles', pg.locator('button[data-act=toggleExtra]').count())
    pg.click('button[data-act=toggleExtra]'); pg.wait_for_timeout(200)
    pg.click('button[data-act=vista][data-v=anime]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/home/claude/animanga/shots/22-ficha-bc-emision.png', full_page=True)
    pg.click('button[data-act=volver]'); pg.wait_for_timeout(500)
    pg.click('button[data-act=lado][data-v=extras]'); pg.wait_for_timeout(300)
    pg.screenshot(path='/home/claude/animanga/shots/24-bib-extras.png')
    print('obras con extras', pg.locator('#lista .li').count())
    st = pg.evaluate("JSON.parse(localStorage.getItem('animanga.v1'))")
    bc = [o for o in st['obras'] if o['id'] == 'black-clover'][0]; jk = [o for o in st['obras'] if o['id'] == 'jjk'][0]; dbs = [o for o in st['obras'] if o['id'] == 'dbs'][0]
    print('bc partes', [(x['nombre'], x['al'], x['nota']) for x in bc['anime']['partes']])
    print('jjk anunciadas', [(x['nombre'], x['al']) for x in jk['anime']['partes'] if x['anunciada']], 'anuncios', jk['anime']['anuncios'])
    print('dbs emision', [(e['nombre'], e['ep']) for e in dbs['anime']['emision']])
    print('eventos', st['eventos'][:5])
    b.close()
srv.shutdown(); print('errs', errs)
