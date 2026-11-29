#!/usr/bin/env python3
"""Robot de noticias de Anime-Manga.
Descarga titulares de varios sitios (RSS/Atom) y los guarda en noticias.json.
La app los filtra en el teléfono según los animes de tu lista."""
import json, os, re, sys, html, datetime, urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FUENTES = [
    ('Anime News Network', 'https://www.animenewsnetwork.com/news/rss.xml?ann-edition=us'),
    ('MyAnimeList', 'https://myanimelist.net/rss/news.xml'),
    ('Somoskudasai', 'https://somoskudasai.com/feed/'),
    ('Ramen Para Dos', 'https://ramenparados.com/feed/'),
    ('Anime Corner', 'https://animecorner.me/feed/'),
]
DIAS = 30
MAXIMO = 900
SALIDA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'noticias.json')
UA = 'Mozilla/5.0 (compatible; AnimeMangaBot/1.0; +https://github.com/msant1bnz/anime-manga)'

def limpiar(t):
    t = html.unescape(re.sub(r'<[^>]+>', ' ', t or ''))
    return re.sub(r'\s+', ' ', t).strip()

def fecha_iso(t):
    t = (t or '').strip()
    if not t: return ''
    try:
        d = parsedate_to_datetime(t)
    except Exception:
        try:
            d = datetime.datetime.fromisoformat(t.replace('Z', '+00:00'))
        except Exception:
            return ''
    if d.tzinfo is None: d = d.replace(tzinfo=datetime.timezone.utc)
    return d.astimezone(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')

def local(tag): return tag.rsplit('}', 1)[-1]

def parsear(xml_bytes, fuente):
    raiz = ET.fromstring(xml_bytes)
    out = []
    for el in raiz.iter():
        nombre = local(el.tag)
        if nombre not in ('item', 'entry'): continue
        d = {}
        for h in el:
            n = local(h.tag)
            if n == 'title': d['t'] = limpiar(h.text)
            elif n == 'link':
                href = h.get('href') or (h.text or '').strip()
                if href and (not d.get('u') or h.get('rel') in (None, 'alternate')): d['u'] = href
            elif n in ('pubDate', 'published', 'updated', 'date') and not d.get('d'):
                d['d'] = fecha_iso(h.text)
        if d.get('t') and d.get('u', '').startswith('http'):
            d['f'] = fuente
            out.append(d)
    return out

def bajar(url):
    req = urllib.request.Request(url, headers={'User-Agent': UA, 'Accept': 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read()

def main():
    previos = []
    if os.path.exists(SALIDA):
        try: previos = json.load(open(SALIDA, encoding='utf-8')).get('items', [])
        except Exception: previos = []
    nuevos, estado = [], []
    for nombre, url in FUENTES:
        try:
            items = parsear(bajar(url), nombre)
            nuevos += items
            estado.append({'nombre': nombre, 'ok': True, 'n': len(items)})
        except Exception as e:
            estado.append({'nombre': nombre, 'ok': False, 'error': str(e)[:120]})
    ahora = datetime.datetime.now(datetime.timezone.utc)
    limite = (ahora - datetime.timedelta(days=DIAS)).strftime('%Y-%m-%dT%H:%M:%SZ')
    por_url = {}
    for i in previos + nuevos:
        if not i.get('d'): i['d'] = ahora.strftime('%Y-%m-%dT%H:%M:%SZ')
        if i['d'] >= limite: por_url[i['u']] = {**por_url.get(i['u'], {}), **i}
    items = sorted(por_url.values(), key=lambda i: i['d'], reverse=True)[:MAXIMO]
    json.dump({'actualizado': ahora.strftime('%Y-%m-%dT%H:%M:%SZ'), 'fuentes': estado, 'items': items},
              open(SALIDA, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('items', len(items), estado)
    if not any(f['ok'] for f in estado): sys.exit(1)

if __name__ == '__main__':
    main()
