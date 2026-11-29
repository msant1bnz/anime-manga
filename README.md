# Anime-Manga

App personal (PWA para iPhone) para llevar el registro de animes vistos y mangas leídos.
Portadas, temporadas, horarios de emisión y anuncios desde [AniList](https://anilist.co).

- **App:** https://msant1bnz.github.io/anime-manga/ (Safari › Compartir › Agregar a pantalla de inicio)
- `fuente/` código (`src/`), pruebas (`test/`) y `build.py`, que arma la app y la copia a la raíz.
- `tools/noticias.py` + `.github/workflows/noticias.yml`: robot que cada 4 horas junta titulares de sitios de noticias en `noticias.json`. La app los filtra según tu lista.
