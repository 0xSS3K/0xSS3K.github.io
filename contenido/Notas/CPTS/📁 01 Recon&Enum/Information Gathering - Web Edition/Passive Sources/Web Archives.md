---
tags:
  - webapp
  - webrecon
  - osint
---
## Conceptos Clave (TL;DR)

* Los **Web Archives** (principalmente la Wayback Machine de archive.org) guardan copias históricas de sitios web a lo largo del tiempo.
* Permiten descubrir contenido **eliminado o cambiado**: endpoints antiguos, parámetros, archivos, subdominios y tecnologías que ya no están en la versión actual.
* Es reconocimiento pasivo y a veces revela vulnerabilidades heredadas o rutas sensibles que se "ocultaron" pero siguen activas en el servidor.
* La API de la Wayback Machine (CDX) permite extraer masivamente todas las URLs archivadas de un dominio.

## Herramientas Clave

* **Wayback Machine (web.archive.org)**: Navegación de snapshots.
* **waybackurls / gau**: Extracción masiva de URLs históricas.
* **curl + CDX API**: Consulta programática del índice.

## Metodología Paso a Paso

### Fase 1: Extraer URLs históricas
Volcar todas las URLs que el archivo tiene registradas para el dominio objetivo.

### Fase 2: Filtrar lo interesante
Buscar entre las URLs antiguas parámetros, extensiones sensibles (`.php`, `.bak`, `.config`), rutas admin y subdominios.

### Fase 3: Comprobar vigencia
Probar si esas rutas/endpoints antiguos siguen vivos en el servidor actual (vulnerabilidades heredadas).

## Cheat Sheet de Comandos

```bash
# Todas las URLs archivadas de un dominio
waybackurls example.com > wayback.txt
gau example.com > gau.txt

# Vía CDX API (curl)
curl -s "http://web.archive.org/cdx/search/cdx?url=example.com/*&output=text&fl=original&collapse=urlkey" > urls.txt

# Filtrar extensiones/parametros interesantes
grep -E "\.(php|asp|aspx|jsp|bak|old|zip|config|env)" urls.txt
grep "=" urls.txt | sort -u          # URLs con parámetros (candidatos a fuzzing)

# Ver un snapshot concreto
# https://web.archive.org/web/2018*/example.com
```

## "Gotchas" y Troubleshooting

* **Contenido "borrado" pero vivo**: Una ruta que desapareció del sitio actual puede seguir respondiendo en el servidor; probarla siempre.
* **Parámetros antiguos**: Las URLs históricas con `?param=` son candidatos excelentes para SQLi/XSS/IDOR que ya no son visibles en la navegación actual.
* **Tecnologías previas**: Snapshots viejos revelan el stack anterior (y sus CVEs), a veces aún presente parcialmente.
* **Volumen**: `waybackurls`/`gau` pueden devolver miles de URLs; filtrar por extensión y parámetros para priorizar.
