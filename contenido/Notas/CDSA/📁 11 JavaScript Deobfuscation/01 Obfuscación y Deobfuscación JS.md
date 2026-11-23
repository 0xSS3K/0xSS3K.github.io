---
tags:
  - javascript
  - obfuscation
  - deobfuscation
---
## Conceptos Clave (TL;DR)

- **Obfuscación**: hacer el código ilegible para humanos sin cambiar su función. Común en JavaScript porque se ejecuta en texto claro en el cliente.
- Usos: proteger propiedad intelectual, capa de seguridad (no recomendada en cliente) y, sobre todo, evadir IDS/IPS en scripts maliciosos.
- Localizar JS: HTML (`<script>` inline o `src="secret.js"` externo). Ver código fuente con `Ctrl+U`.

## Técnicas de obfuscación

| Técnica | Descripción | Señal |
|---|---|---|
| Minify | Todo en una línea (`.min.js`) | Una sola línea larga |
| Packing | Diccionario de palabras/símbolos reconstruido en runtime | Función `function(p,a,c,k,e,d)` (6 args); strings aún visibles |
| obfuscator.io | String Array + Base64; oculta los strings | Variables `_0x...`, arrays base64 |
| JSFuck | Solo `[]()!+` | Código enorme, muy lento |
| JJEncode / AAEncode | Caracteres raros | Compilación muy lenta |

## Metodología Paso a Paso (deobfuscar)

1. **Beautify / Pretty Print**: formatear el minified. Firefox debugger (`Ctrl+Shift+Z`) -> botón `{ }`; o Prettier / Beautifier.
2. **Deobfuscate**: para packing, usar **UnPacker** (matthewfl.com/unPacker.html). Alternativa: cambiar el `return` final por `console.log` para imprimir en vez de ejecutar.
3. Si es muy ofuscado/custom: **reverse engineering manual**.

## Herramientas

| Tipo | Herramienta |
|---|---|
| Ejecutar JS | jsconsole.com |
| Minify | javascript-minifier.com |
| Obfuscar | beautifytools.com (packer), obfuscator.io, jsfuck.com, jjencode, aaencode |
| Beautify | Prettier, beautifier.io, Firefox dev tools |
| Deobfuscar packing | UnPacker (matthewfl) |

## "Gotchas" y Troubleshooting

- El packing deja los strings principales en texto claro; obfuscator.io/JSFuck no.
- En UnPacker, no dejar líneas vacías antes del script.
- El código deobfuscado se analiza (ej. `XMLHttpRequest` -> peticiones web) para replicar su función con curl.
