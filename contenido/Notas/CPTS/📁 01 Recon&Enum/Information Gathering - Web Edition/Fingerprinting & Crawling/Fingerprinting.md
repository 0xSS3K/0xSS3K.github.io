---
tags:
  - webapp
  - webrecon
---
## Conceptos Clave (TL;DR)

* El **fingerprinting** identifica las tecnologías del servidor web: software del servidor (Apache/Nginx/IIS), lenguaje (PHP/ASP.NET), framework, CMS, WAF y versiones.
* Conocer la pila tecnológica orienta toda la fase siguiente: qué CVEs probar, qué rutas/archivos buscar y qué vectores de ataque aplican.
* Se combina reconocimiento pasivo (cabeceras, cookies, HTML) con herramientas automatizadas que correlacionan huellas conocidas.
* Las cabeceras HTTP (`Server`, `X-Powered-By`, `Set-Cookie`) y los mensajes de error son las fuentes más directas.

## Herramientas Clave

* **whatweb / Wappalyzer**: Detección de tecnologías por huellas.
* **wafw00f**: Identificación de WAF.
* **curl -I**: Inspección rápida de cabeceras.
* **nikto**: Escáner que también reporta software/versión.

## Metodología Paso a Paso

### Fase 1: Inspección de cabeceras
Revisar las cabeceras de respuesta y cookies para identificar servidor, lenguaje y framework.

### Fase 2: Huellas automatizadas
Pasar whatweb/Wappalyzer para correlacionar HTML, JS y rutas con tecnologías y versiones conocidas.

### Fase 3: Detección de WAF
Comprobar con wafw00f si hay un WAF que condicione los ataques posteriores.

## Cheat Sheet de Comandos

```bash
# Cabeceras HTTP (Server, X-Powered-By, Set-Cookie)
curl -I https://example.com

# Fingerprinting de tecnologías
whatweb https://example.com
whatweb -v https://example.com     # verboso, con versiones

# Detección de WAF
wafw00f https://example.com

# Escaneo con reporte de software/versiones
nikto -h https://example.com
```

## "Gotchas" y Troubleshooting

* **Cabeceras ocultas**: Servidores endurecidos eliminan `Server`/`X-Powered-By`; recurrir a huellas de HTML/JS, orden de cabeceras y comportamiento de errores.
* **Cookies reveladoras**: `PHPSESSID` → PHP, `JSESSIONID` → Java, `ASP.NET_SessionId` → .NET, `laravel_session` → Laravel.
* **WAF cambia el plan**: Si wafw00f detecta un WAF, planear ofuscación/evasión antes de lanzar payloads ruidosos.
