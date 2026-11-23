---
tags:
  - sqlmap
  - webapp
---
## Conceptos Clave (TL;DR)

* SQLMap informa en tiempo real del progreso con niveles de log (`[INFO]`, `[WARNING]`, `[ERROR]`, `[CRITICAL]`, `[PAYLOAD]`); interpretar esta salida acelera el diagnóstico.
* Al confirmar una inyección, resume el **tipo**, **título** y **payload** de cada técnica funcional, además del DBMS y versión detectados.
* Muchos "fallos" no son falta de vulnerabilidad sino problemas de petición (cookies caducadas, CSRF token, redirecciones, WAF); hay flags específicas para cada caso.
* Subir la verbosidad (`-v 3` o superior) muestra los payloads exactos enviados, útil para entender por qué una técnica falla.

## Herramientas Clave

* **sqlmap -v**: Control de verbosidad (0-6).
* **Burp**: Para comparar la petición que envía SQLMap con una válida.

## Metodología Paso a Paso

### Fase 1: Leer el log
Identificar en qué fase falla: detección del parámetro, confirmación de la técnica o enumeración. El nivel del mensaje indica la gravedad.

### Fase 2: Diagnosticar causa de error
Distinguir entre "no inyectable" y "petición mal formada". Errores de conexión, 403 (WAF) o redirecciones requieren ajustes, no abandonar.

### Fase 3: Aplicar correcciones
Añadir cookies/headers válidos, manejar tokens CSRF, seguir redirecciones o reducir el ritmo para evitar bloqueos.

## Cheat Sheet de Comandos

```bash
# Aumentar verbosidad para ver payloads enviados
sqlmap -u "http://target/?id=1" -v 3

# Proveer cookies de sesión válidas
sqlmap -u "http://target/?id=1" --cookie="PHPSESSID=abcd1234"

# Manejar token anti-CSRF que cambia en cada request
sqlmap -u "http://target/login" --data="user=x&pass=y&token=z" \
       --csrf-token="token" --csrf-url="http://target/login"

# Seguir redirecciones automáticamente
sqlmap -u "http://target/?id=1" --batch   # pregunta; --batch acepta seguir

# Forzar que ignore códigos de error / 500
sqlmap -u "http://target/?id=1" --ignore-code=500

# Reducir ritmo y aleatorizar para evitar bloqueos
sqlmap -u "http://target/?id=1" --delay=1 --random-agent --time-sec=5
```

## "Gotchas" y Troubleshooting

* **"all tested parameters do not appear to be injectable"**: Subir `--level`/`--risk`, verificar que el parámetro realmente llega al backend, o marcar el punto con `*`.
* **403 / WAF**: Combinar con `--random-agent` y tamper scripts (ver nota de *Bypassing Web Application Protections*).
* **CSRF token**: Si cada petición requiere un token nuevo, sin `--csrf-token`/`--csrf-url` SQLMap recibirá siempre un rechazo.
* **Timeouts / conexión**: `--delay` y `--time-sec` evitan falsos negativos en time-based cuando la red es lenta.
