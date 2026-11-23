---
tags:
  - webapp
  - sqli
---
## Conceptos Clave (TL;DR)

* Una **SQL Injection (SQLi)** ocurre cuando la entrada del usuario se concatena directamente en una consulta SQL sin sanitizar, permitiendo alterar la estructura de la consulta.
* El atacante "rompe" el contexto de la cadena original (normalmente con una comilla `'`) e inyecta su propia lógica SQL, que el motor ejecuta con los privilegios de la aplicación.
* Tipos principales: **In-band** (Union-based, Error-based), **Blind** (Boolean-based, Time-based) y **Out-of-band**.
* Impacto: bypass de autenticación, exfiltración de datos, lectura/escritura de archivos y, en algunos motores, ejecución de comandos (RCE).

## Herramientas Clave

* **Navegador / Burp**: Para inyectar en parámetros GET/POST, cabeceras y cookies.
* **Cliente mysql**: Para replicar y entender la consulta vulnerable.

## Metodología Paso a Paso

### Fase 1: Detección
Introducir caracteres que rompan la sintaxis SQL (`'`, `"`, `;`, `--`) y observar si la aplicación devuelve un error, un comportamiento distinto o ninguna respuesta.

### Fase 2: Identificar el tipo de inyección
Determinar si el resultado es visible (in-band), inferible por diferencias (blind booleano) o por tiempo (time-based), lo que define la técnica de explotación.

### Fase 3: Confirmar y explotar
Construir payloads que subviertan la lógica (`OR 1=1`), comenten el resto de la consulta (`-- -`) o combinen resultados (`UNION SELECT`).

## Cheat Sheet de Comandos

```sql
-- CONSULTA VULNERABLE TÍPICA (en el backend)
SELECT * FROM logins WHERE username='[INPUT]' AND password='[INPUT]';

-- PAYLOAD DE DETECCIÓN (romper sintaxis)
'            -- provoca error de sintaxis si es inyectable
"            -- probar también comilla doble

-- TIPOS DE SQLi
In-band  -> Union-based  : los datos se devuelven en la respuesta vía UNION
In-band  -> Error-based  : los datos se filtran dentro de mensajes de error
Blind    -> Boolean-based: se infiere true/false por cambios en la respuesta
Blind    -> Time-based   : se infiere por retardo (SLEEP)
Out-of-band            : exfiltración por otro canal (DNS/HTTP)
```

## "Gotchas" y Troubleshooting

* **Contexto numérico vs string**: Si la entrada va sin comillas (`WHERE id=[INPUT]`), no se necesita `'` para inyectar; probar ambas variantes.
* **Comilla doble o backtick**: Algunos backends usan `"` o `` ` ``; si `'` no rompe, probar otros delimitadores.
* **Punto de inyección no obvio**: Cookies, cabeceras (`User-Agent`, `X-Forwarded-For`) y parámetros ocultos también pueden ser inyectables.
