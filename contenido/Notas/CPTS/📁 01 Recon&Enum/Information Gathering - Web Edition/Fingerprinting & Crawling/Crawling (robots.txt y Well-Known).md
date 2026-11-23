---
tags:
  - webapp
  - webrecon
  - crawling
---
## Conceptos Clave (TL;DR)

* El **crawling** (spidering) recorre automáticamente los enlaces de un sitio para mapear su estructura: páginas, directorios, parámetros y recursos.
* **robots.txt** lista rutas que el sitio pide a los buscadores no indexar; para un atacante es un índice de zonas "interesantes" (paneles admin, backups, APIs).
* Las **`.well-known/` URIs** (RFC 8615) exponen metadatos estandarizados: `security.txt`, `openid-configuration`, `change-password`, etc., útiles para enumerar endpoints y configuración.
* El crawling pasivo (sin fuzzing) revela mucho de la superficie de ataque antes de hacer ruido con bruteforcing de directorios.

## Herramientas Clave

* **ReconSpider / Scrapy / katana / hakrawler**: Crawlers automatizados.
* **Burp Suite (spider/crawl)**: Mapeo con proxy.
* **curl**: Para `robots.txt` y rutas `.well-known`.

## Metodología Paso a Paso

### Fase 1: Archivos de pistas
Leer `robots.txt` y `sitemap.xml` para descubrir rutas que el propio sitio señala.

### Fase 2: .well-known
Consultar las URIs estándar bajo `/.well-known/` para extraer configuración y endpoints.

### Fase 3: Crawling automatizado
Lanzar un crawler que siga enlaces y extraiga parámetros, formularios, comentarios y recursos (JS) para mapear la app.

## Cheat Sheet de Comandos

```bash
# Archivos de pistas
curl -s https://example.com/robots.txt
curl -s https://example.com/sitemap.xml

# .well-known URIs comunes
curl -s https://example.com/.well-known/security.txt
curl -s https://example.com/.well-known/openid-configuration | jq .
curl -s https://example.com/.well-known/change-password -I

# Crawling automatizado
katana -u https://example.com -jc -o crawl.txt     # incluye JS crawling
hakrawler -url https://example.com -depth 2

# Extraer endpoints/comentarios del JS
curl -s https://example.com/app.js | grep -oE '/[a-zA-Z0-9_/-]+'
```

## "Gotchas" y Troubleshooting

* **robots.txt = mapa del tesoro**: Lo que piden "no indexar" suele ser justo lo sensible (`/admin`, `/backup`, `/api`); revisarlo siempre primero.
* **JavaScript**: Gran parte de los endpoints modernos sólo aparecen en el JS; usar crawlers que parseen JS (`-jc`/`katana`).
* **Comentarios HTML**: El crawling descubre comentarios con credenciales, rutas internas o TODOs reveladores.
* **Profundidad y scope**: Limitar el crawler al dominio objetivo para no salirse del alcance ni perderse en enlaces externos.
