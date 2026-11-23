---
tags:
  - webapp
  - coldfusion
  - enum
---
## Conceptos Clave (TL;DR)

* **Adobe ColdFusion** es una plataforma de desarrollo web comercial que ejecuta páginas CFML (`.cfm`, `.cfc`); las versiones antiguas acumulan vulnerabilidades críticas conocidas.
* Suele exponer un panel de administración en `/CFIDE/administrator/` y corre por defecto en los puertos **8500** (interno), **80/443** o un servidor integrado.
* La enumeración busca identificar la versión exacta, ya que determina qué CVEs aplican (LFI, deserialización, RCE preautenticación).
* Archivos y rutas reveladoras: `/CFIDE/`, `/cfdocs/`, cabeceras `Server`, y mensajes de error que filtran rutas y versión.

## Herramientas Clave

* **Nmap**: Detección de puertos (8500) y banner.
* **Navegador / curl**: Acceso al panel `/CFIDE/administrator/` y a rutas conocidas.
* **whatweb / Wappalyzer**: Fingerprinting de la tecnología.

## Metodología Paso a Paso

### Fase 1: Identificación del servicio
Escanear puertos típicos (8500, 80, 443) y revisar banners/cabeceras que delaten ColdFusion.

### Fase 2: Localizar el panel de administración
Comprobar `/CFIDE/administrator/index.cfm`; la página de login suele mostrar la versión de ColdFusion.

### Fase 3: Determinar la versión
Confirmar la versión por el panel, por `/CFIDE/adminapi/` o por mensajes de error, para mapear a CVEs explotables.

## Cheat Sheet de Comandos

```bash
# Escaneo enfocado a ColdFusion
nmap -p 80,443,8500 -sV <TARGET_IP>

# Acceso al panel de administración
curl -s http://<TARGET_IP>:8500/CFIDE/administrator/index.cfm | grep -i version

# Rutas comunes a comprobar
# /CFIDE/administrator/index.cfm   -> panel admin (muestra versión)
# /CFIDE/adminapi/                 -> API de administración
# /cfdocs/                         -> documentación (a veces accesible)
# /CFIDE/componentutils/

# Fingerprint con whatweb
whatweb http://<TARGET_IP>:8500/
```

## "Gotchas" y Troubleshooting

* **Puerto 8500**: Es el indicador más fiable de ColdFusion; no olvidar escanearlo explícitamente, no aparece en escaneos de top-ports por defecto.
* **Versión = CVE**: ColdFusion 8/9/10/11 tienen exploits distintos (LFI `CVE-2010-2861`, deserialización `CVE-2017-3066`). Identificar la versión antes de atacar.
* **Panel accesible**: Un `/CFIDE/administrator/` expuesto a Internet es ya un hallazgo; combinado con credenciales por defecto o LFI del hash, lleva a RCE.
