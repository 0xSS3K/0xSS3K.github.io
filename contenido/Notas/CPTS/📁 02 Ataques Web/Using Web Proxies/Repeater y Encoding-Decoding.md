---
tags:
  - webapp
  - burp
  - zap
  - proxy
---
## Conceptos Clave (TL;DR)

* **Repeater** permite reenviar y modificar manualmente la misma petición tantas veces como se quiera, observando la respuesta: la herramienta clave para probar inyecciones y lógica iterativamente.
* El flujo típico: capturar en Proxy → "Send to Repeater" → editar parámetros → reenviar → analizar respuesta.
* **Encoding/Decoding** (Decoder en Burp) convierte datos entre formatos: URL, Base64, HTML entities, hex, y aplica hashes — imprescindible para construir payloads que la app espera codificados.
* Muchos payloads deben ir codificados (URL-encode de caracteres especiales, Base64 en tokens) para no romper la petición o evadir filtros.

## Herramientas Clave

* **Burp Repeater** / **ZAP Request Editor (Manual Request)**.
* **Burp Decoder** / **ZAP Encoder-Decoder**.

## Metodología Paso a Paso

### Fase 1: Enviar a Repeater
Desde Proxy/Target, mandar la petición de interés a Repeater para iterar sin volver a capturarla.

### Fase 2: Iterar payloads
Modificar un parámetro cada vez y observar la respuesta (longitud, código, contenido) para confirmar vulnerabilidades.

### Fase 3: Codificar lo necesario
Usar Decoder para URL/Base64/hex-encode los payloads que lo requieran antes de enviarlos.

## Cheat Sheet de Comandos

```text
# Burp Repeater
Click derecho en una request > "Send to Repeater" (Ctrl+R)
Editar > Send (Ctrl+Space) > analizar Response
  Comparar respuestas: "Send to Comparer"

# Burp Decoder — operaciones comunes
URL encode/decode
Base64 encode/decode
HTML encode/decode
ASCII Hex
Hash (MD5/SHA)
"Smart decode" -> intenta detectar el formato automáticamente

# Ejemplos de encoding manual
' OR 1=1-- -   -> URL: %27%20OR%201%3D1--%20-
admin:admin    -> Base64: YWRtaW46YWRtaW4=
```

## "Gotchas" y Troubleshooting

* **URL-encode obligatorio**: Caracteres como `&`, `=`, `+`, espacio o `#` rompen la petición si no se codifican; muchos "payloads que no funcionan" son por esto.
* **Repeater > navegador**: Para SQLi/command injection, Repeater evita re-navegar y permite ver la respuesta cruda (útil para datos ocultos en el HTML).
* **Double encoding**: Algunos filtros se evaden con doble URL-encoding (`%2527`); Decoder ayuda a construirlo.
* **Comparer**: Para blind/boolean, comparar dos respuestas resalta diferencias mínimas (longitud/contenido) difíciles de ver a simple vista.
