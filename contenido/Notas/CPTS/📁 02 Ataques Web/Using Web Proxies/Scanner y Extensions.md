---
tags:
  - webapp
  - burp
  - zap
  - scanner
---
## Conceptos Clave (TL;DR)

* **Burp Scanner** (solo Pro) y **ZAP Scanner** (gratis) automatizan la detección de vulnerabilidades web: crawling + pruebas activas/pasivas.
* Escaneo **pasivo**: analiza el tráfico que ya pasa por el proxy sin enviar payloads (no intrusivo). Escaneo **activo**: envía payloads para confirmar vulnerabilidades (intrusivo).
* Las **extensiones** amplían la herramienta: en Burp vía **BApp Store** (p.ej. Autorize, Logger++, Active Scan++, JWT); en ZAP vía **Marketplace** (add-ons).
* El scanner acelera el trabajo pero genera falsos positivos; siempre se valida manualmente lo relevante.

## Herramientas Clave

* **Burp Scanner** (Dashboard > New scan) / **ZAP Active & Passive Scan**.
* **BApp Store** (Burp) / **ZAP Marketplace**: Extensiones.

## Metodología Paso a Paso

### Fase 1: Escaneo pasivo
Navegar/crawlear la app con el proxy activo; el escaneo pasivo marca issues sin tocar el objetivo.

### Fase 2: Escaneo activo (en scope)
Lanzar el escaneo activo solo sobre el scope autorizado; envía payloads para confirmar (XSS, SQLi, etc.).

### Fase 3: Extender y validar
Instalar extensiones según necesidad (Autorize para control de acceso, JWT para tokens) y validar manualmente los hallazgos.

## Cheat Sheet de Comandos

```text
# Burp (Pro) Scanner
Dashboard > New scan > Web app scan (URL + scope)
  Scan type: Crawl / Crawl and audit
  Ver issues en Dashboard / Target > Issues

# ZAP Scanner (gratis)
Click derecho en el sitio > Attack > Active Scan   (intrusivo)
Passive Scan: automático sobre todo el tráfico proxied
Spider / Ajax Spider para crawling previo

# Extensiones útiles (Burp BApp Store)
Autorize        -> prueba de IDOR/control de acceso automático
Logger++        -> registro avanzado de peticiones
Active Scan++   -> checks adicionales
JSON Web Tokens -> manipulación de JWT
Param Miner     -> descubre parámetros/cabeceras ocultas
```

## "Gotchas" y Troubleshooting

* **Activo = intrusivo**: El escaneo activo envía payloads y puede alterar datos o tirar la app; lanzarlo solo dentro del scope y avisando al cliente.
* **Falsos positivos**: Priorizar y validar manualmente; no reportar directo lo que diga el scanner.
* **Burp Community sin scanner**: El scanner activo es exclusivo de Burp Pro; en Community usar ZAP para escaneo automatizado.
* **Extensiones y rendimiento**: Algunas (Param Miner, Active Scan++) generan mucho tráfico; usarlas con criterio en producción.
