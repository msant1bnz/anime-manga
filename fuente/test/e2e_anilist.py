import json
from playwright.sync_api import sync_playwright
def med(i, fmt, y, rel=None, st='FINISHED', t='ANIME', eps=28, ch=None):
    return {'id': i, 'type': t, 'format': fmt, 'status': st, 'episodes': eps, 'chapters': ch, 'volumes': None, 'countryOfOrigin': 'JP',
            'title': {'romaji': 'Sousou no Frieren' + ('' if i == 1 else ' %d' % i), 'english': 'Frieren' + ('' if i == 1 else ' Season %d' % i)},
            'startDate': {'year': y, 'month': 1, 'day': 1}, 'coverImage': {'large': ''}, 'relations': {'edges': rel or []}}
M1 = med(1, 'TV', 2023, [{'relationType': 'SEQUEL', 'node': med(2, 'TV', 2026)}, {'relationType': 'ADAPTATION', 'node': med(9, 'MANGA', 2020, t='MANGA', eps=None, ch=None, st='RELEASING')}])
M1['relations']['edges'][1]['relationType'] = 'SOURCE'
M2 = med(2, 'TV', 2026, [{'relationType': 'PREQUEL', 'node': med(1, 'TV', 2023)}], st='RELEASING', eps=None)
calls = []
def handle(route):
    b = json.loads(route.request.post_data); q = b['query']; calls.append(q[:20])
    if 'Page' in q:
        d = {'a': {'media': [M1]}, 'm': {'media': [med(9, 'MANGA', 2020, t='MANGA', eps=None, st='RELEASING')]}}
    elif '$id' in q:
        d = {'Media': M1 if b['variables']['id'] == 1 else M2}
    else:
        d = {'Media': None}
    route.fulfill(status=200, content_type='application/json', body=json.dumps({'data': d}))
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.route('https://graphql.anilist.co/**', handle)
    pg.add_init_script('window.__SIN_RED__=true')
    pg.goto('file:///home/claude/anime-manga/fuente/dist/prueba/index.html'); pg.wait_for_timeout(300)
    pg.click('.tabbar button[data-v=add]'); pg.wait_for_timeout(400)
    pg.fill('#bq', 'frieren'); pg.click('form[data-form] button[type=submit]'); pg.wait_for_timeout(500)
    pg.screenshot(path='/home/claude/animanga/shots/13-resultados.png')
    pg.click('button[data-act=elegirAL][data-t=a]'); pg.wait_for_timeout(1800)
    pg.screenshot(path='/home/claude/animanga/shots/14-hoja-agregar.png')
    pg.click('button[data-act=confirmarAnime]'); pg.wait_for_timeout(900)
    pg.screenshot(path='/home/claude/animanga/shots/15-ficha-nueva.png', full_page=True)
    o = pg.evaluate("JSON.parse(localStorage.getItem('animanga.v1')).obras.slice(-1)[0]")
    print(json.dumps({'titulo': o['titulo'], 'partes': [(x['nombre'], x['visto'], x['al'], x['nota']) for x in o['anime']['partes']], 'manga': o['manga'] and o['manga']['al']}, ensure_ascii=False))
    print('calls', calls, 'errs', errs)
    b.close()
