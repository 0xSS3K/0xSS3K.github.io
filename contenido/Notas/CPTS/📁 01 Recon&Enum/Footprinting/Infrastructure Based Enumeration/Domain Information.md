---
tags:
  - enum
  - recon
  - osint
  - dns
---
## Conceptos Clave (TL;DR)

* La información de dominio es **reconocimiento pasivo**: se recopila sin interactuar directamente con los sistemas del objetivo, evitando detección.
* Objetivo: mapear la presencia en Internet — dominios, subdominios, tecnologías, servidores DNS/MX y proveedores externos (cloud, CDN).
* Fuentes: el sitio web público, código fuente/JS, certificados SSL (SAN), registros DNS, Certificate Transparency y motores de búsqueda.
* Delimita el **scope**: hay que separar activos propios de la organización de servicios de terceros fuera del alcance de la prueba.

## Herramientas Clave

* **Navegador + código fuente**: Enlaces, comentarios, rutas de API, nombres de host embebidos.
* **certificate transparency (crt.sh)**: Subdominios a partir de certificados emitidos.
* **DNS (dig/nslookup/host)**: Registros A, MX, NS, TXT.
* **Wappalyzer / BuiltWith**: Tecnologías del sitio.

## Metodología Paso a Paso

### Fase 1: Analizar el sitio público
Revisar el HTML, el JavaScript y los recursos enlazados para descubrir subdominios, APIs, proveedores externos y tecnologías.

### Fase 2: DNS y certificados
Consultar registros DNS y Certificate Transparency para enumerar subdominios y correlacionar infraestructura.

### Fase 3: Clasificar hallazgos
Separar hosts propios vs terceros, y anotar qué tecnologías/proveedores están en uso para orientar fases posteriores.

## Cheat Sheet de Comandos

```bash
# Registros DNS básicos
dig google.com A
dig google.com MX
dig google.com NS
dig google.com TXT          # SPF/DKIM revelan proveedores de correo/servicios

# Subdominios desde Certificate Transparency (crt.sh)
curl -s "https://crt.sh/?q=example.com&output=json" | jq -r '.[].name_value' | sort -u

# Tecnologías del sitio
whatweb https://example.com

# Extraer hosts/enlaces del JS (ejemplo)
curl -s https://example.com | grep -oE 'https?://[a-zA-Z0-9./?=_-]+' | sort -u
```

## "Gotchas" y Troubleshooting

* **Scope**: Un subdominio alojado en un tercero (p.ej. un SaaS) puede estar fuera del alcance legal del pentest; confirmar antes de tocar.
* **Registros TXT**: SPF/DKIM/DMARC revelan proveedores de correo y a veces rangos IP e infraestructura interna.
* **Pasivo = sigiloso**: Esta fase no toca los sistemas objetivo (salvo su web pública); el valor está en construir el mapa antes de generar ruido.
