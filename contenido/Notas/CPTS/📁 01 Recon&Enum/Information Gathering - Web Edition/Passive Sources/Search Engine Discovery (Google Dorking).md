---
tags:
  - webapp
  - webrecon
  - osint
---
## Conceptos Clave (TL;DR)

* **Search Engine Discovery** (Google Dorking / Google Hacking) usa operadores avanzados de buscadores para localizar información expuesta indexada: archivos sensibles, paneles de login, errores y subdominios.
* Es reconocimiento **pasivo**: la información ya está indexada; no se interactúa con el objetivo al consultarla.
* Operadores clave: `site:`, `inurl:`, `intitle:`, `intext:`, `filetype:`, y exclusión con `-`.
* La **Google Hacking Database (GHDB)** de Exploit-DB recopila dorks listos para encontrar fugas comunes.

## Herramientas Clave

* **Google / Bing / DuckDuckGo**: Con operadores avanzados.
* **GHDB (exploit-db.com/google-hacking-database)**: Catálogo de dorks.

## Metodología Paso a Paso

### Fase 1: Delimitar al dominio
Usar `site:example.com` como base para restringir todos los resultados a la organización objetivo.

### Fase 2: Buscar activos y fugas
Combinar operadores para localizar subdominios, archivos (`filetype:pdf`), paneles (`inurl:admin`) e información sensible.

### Fase 3: Revisar GHDB
Aplicar dorks conocidos de la GHDB para fugas típicas (configs, logs, dumps).

## Cheat Sheet de Comandos

```text
# Restringir al dominio y descubrir subdominios indexados
site:example.com
site:*.example.com -www

# Archivos por tipo
site:example.com filetype:pdf
site:example.com filetype:xlsx OR filetype:docx OR filetype:txt

# Paneles y rutas sensibles
site:example.com inurl:admin
site:example.com inurl:login
intitle:"index of" site:example.com      # listados de directorios

# Fugas de información
site:example.com intext:"password"
site:example.com ext:sql OR ext:env OR ext:bak

# Fuera del dominio: menciones y credenciales en pastes
"example.com" site:pastebin.com
```

## "Gotchas" y Troubleshooting

* **Pasivo pero potente**: No tocas al objetivo, pero puedes encontrar backups, `.env`, logs o credenciales ya indexados.
* **Combinar operadores**: El valor real está en encadenar `site:` + `filetype:` + `intext:` para acotar.
* **Caché**: Aunque el sitio ya borró un archivo, puede seguir en la caché del buscador o en Web Archives.
* **GHDB actualizada**: Revisar la Google Hacking Database para dorks nuevos específicos de tecnologías detectadas en el fingerprinting.
