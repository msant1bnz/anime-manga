#!/usr/bin/env python3
"""Arma Anime-Manga: dist/prueba/index.html (visor de Claude) y dist/github/ (PWA para GitHub Pages)."""
import json, os, re, shutil, time
from PIL import Image, ImageDraw

R = os.path.dirname(os.path.abspath(__file__))
def leer(p): return open(os.path.join(R, p), encoding='utf-8').read()
VERSION = time.strftime('%Y%m%d%H%M')
APP_VERSION = open(os.path.join(R, 'VERSION')).read().strip()
FECHA = time.strftime('%d-%m-%Y %H:%M')

def armar(pwa):
    html = leer('src/template.html')
    css = leer('src/styles.css')
    js = {k: leer('src/%s.js' % k) for k in ('seed', 'logic', 'ui')}
    html = html.replace('/*CSS*/', css)
    html = html.replace('/*FLAGS*/', 'window.APP_VERSION = %s; window.APP_FECHA = %s;' % (json.dumps(APP_VERSION), json.dumps(FECHA)) + ('' if pwa else ' window.__SIN_RED__ = true;'))
    html = html.replace('/*SEED*/', js['seed']).replace('/*LOGIC*/', js['logic']).replace('/*UI*/', js['ui'])
    if pwa:
        html = html.replace('<!--PWA-->', '<link rel="manifest" href="manifest.webmanifest">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">')
        html = html.replace('<!--SW-->', "<script>if('serviceWorker' in navigator){addEventListener('load',function(){navigator.serviceWorker.register('sw.js')})}</script>")
    else:
        html = html.replace('<!--PWA-->', '').replace('<!--SW-->', '')
    return html

def icono(size, path):
    s = size * 4
    im = Image.new('RGB', (s, s), (0, 0, 0))
    d = ImageDraw.Draw(im)
    acc = (191, 90, 242)
    w = s * 0.055
    # página de manga (rectángulo redondeado) inclinada levemente hacia atrás
    x0, y0, x1, y1 = s * 0.27, s * 0.2, s * 0.73, s * 0.8
    d.rounded_rectangle([x0, y0, x1, y1], radius=s * 0.06, outline=acc, width=int(w))
    # líneas de viñetas
    d.line([x0 + w, s * 0.42, x1 - w, s * 0.42], fill=acc, width=int(w * 0.6))
    # triángulo de reproducción (anime)
    cx, cy, r = s * 0.5, s * 0.6, s * 0.12
    d.polygon([(cx - r * 0.75, cy - r), (cx - r * 0.75, cy + r), (cx + r * 1.05, cy)], fill=acc)
    im = im.resize((size, size), Image.LANCZOS)
    im.save(path)

def main():
    prueba = os.path.join(R, 'dist/prueba'); gh = os.path.join(R, 'dist/github')
    for p in (prueba, gh):
        shutil.rmtree(p, ignore_errors=True); os.makedirs(p)
    open(os.path.join(prueba, 'index.html'), 'w', encoding='utf-8').write(armar(False))
    open(os.path.join(gh, 'index.html'), 'w', encoding='utf-8').write(armar(True))
    for n in (180, 192, 512): icono(n, os.path.join(gh, 'icon-%d.png' % n))
    man = {"name": "Anime-Manga", "short_name": "Anime-Manga", "start_url": "./", "scope": "./", "display": "standalone",
           "background_color": "#000000", "theme_color": "#000000", "lang": "es",
           "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
                     {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"}]}
    open(os.path.join(gh, 'manifest.webmanifest'), 'w').write(json.dumps(man, ensure_ascii=False, indent=1))
    sw = """// Anime-Manga service worker v%s
const C = 'animanga-%s', IMG = 'animanga-portadas';
const APP = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(APP)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C && k !== IMG).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname.endsWith('anilist.co') && u.hostname !== 'graphql.anilist.co') {
    // portadas: caché primero, para verlas sin internet
    e.respondWith(caches.open(IMG).then(c => c.match(r).then(h => h || fetch(r).then(res => { if (res.ok || res.type === 'opaque') c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.origin !== location.origin) return;
  // la app: red primero, caché si no hay señal
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(C).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(h => h || caches.match('index.html'))));
});
""" % (VERSION, VERSION)
    open(os.path.join(gh, 'sw.js'), 'w').write(sw)
    raiz = os.path.dirname(R)
    if os.path.exists(os.path.join(raiz, '.git')):
        for f in os.listdir(gh): shutil.copy(os.path.join(gh, f), os.path.join(raiz, f))
    print('ok', VERSION, os.path.getsize(os.path.join(gh, 'index.html')), 'bytes')

if __name__ == '__main__':
    main()
