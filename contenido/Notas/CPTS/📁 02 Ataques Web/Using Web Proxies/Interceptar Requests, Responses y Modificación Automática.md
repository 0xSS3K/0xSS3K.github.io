---
tags:
  - webapp
  - burp
  - zap
  - proxy
---
## Conceptos Clave (TL;DR)

* La **interceptación** pausa cada petición/respuesta para inspeccionarla y modificarla antes de que continúe, revelando y permitiendo alterar parámetros ocultos, cabeceras y cookies.
* Interceptar **respuestas** permite, p.ej., reactivar campos deshabilitados en el cliente, desvelar contenido oculto o saltar validaciones front-end.
* La **modificación automática** (match & replace) aplica reglas que cambian peticiones/respuestas al vuelo sin pausar cada una (p.ej. inyectar una cabecera en todas las requests).
* Es la base para manipular la lógica cliente-servidor: lo que el navegador "impide" se puede forzar desde el proxy.

## Herramientas Clave

* **Burp Proxy > Intercept** y **Match and Replace** (Proxy > Options).
* **ZAP > Break** y **Replacer** (reglas de sustitución).

## Metodología Paso a Paso

### Fase 1: Interceptar la petición
Activar Intercept, generar la acción en la app y editar parámetros/cabeceras antes de reenviar (Forward).

### Fase 2: Interceptar la respuesta
Activar la interceptación de respuestas para modificar lo que recibe el navegador (campos, flags, contenido).

### Fase 3: Automatizar con match & replace
Definir reglas que modifiquen automáticamente todas las peticiones/respuestas que cumplan un patrón.

## Cheat Sheet de Comandos

```text
# Burp — interceptar
Proxy > Intercept > "Intercept is on"
  Forward  -> enviar la petición (modificada)
  Drop     -> descartar

# Burp — interceptar respuestas
Proxy > Options > "Intercept responses based on the following rules"

# Burp — Match and Replace (modificación automática)
Proxy > Options > Match and Replace > Add
  Type: Request header | Match: ^User-Agent.*$ | Replace: User-Agent: Custom

# ZAP — equivalentes
Break (interceptar), Replacer (Tools > Options > Replacer) para match&replace
```

## "Gotchas" y Troubleshooting

* **Validación solo en cliente**: Interceptar la respuesta y re-habilitar campos deshabilitados (`disabled`, `maxlength`) evade restricciones que solo existen en el navegador.
* **Intercept atasca la navegación**: Con Intercept ON, cada recurso (imágenes, JS) pausa; usar scope o apagarlo salvo cuando lo necesites.
* **Match & Replace global**: Las reglas aplican a todo; acotar el patrón para no romper peticiones legítimas.
* **Parámetros ocultos**: La interceptación revela `hidden`/campos que el navegador no muestra pero el servidor procesa.
