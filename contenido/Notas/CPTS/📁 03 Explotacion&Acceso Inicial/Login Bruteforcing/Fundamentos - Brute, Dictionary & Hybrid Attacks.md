---
tags:
  - bruteforce
  - passwords
---
## Conceptos Clave (TL;DR)

* El brute forcing automatiza el envío de credenciales contra un servicio hasta acertar; su éxito depende de políticas débiles y ausencia de bloqueo/rate-limiting.
* **Brute force puro**: prueba todas las combinaciones posibles de un espacio (lento, inviable para contraseñas largas).
* **Dictionary (diccionario)**: prueba una lista de contraseñas probables (rockyou, SecLists); mucho más eficiente y el método habitual.
* **Hybrid**: combina diccionario + mutaciones/reglas (añadir años, símbolos, mayúsculas) para cubrir variaciones de contraseñas comunes (`Welcome1`, `Summer2024!`).

## Herramientas Clave

* **hydra / medusa**: Brute forcing de servicios de red y formularios.
* **SecLists / rockyou.txt**: Diccionarios base.
* **hashcat --stdout / reglas**: Generar mutaciones (hybrid).

## Metodología Paso a Paso

### Fase 1: Elegir la estrategia
Evaluar la política de contraseñas y el bloqueo de cuentas. Con lockout, preferir spraying (1 pass × muchos usuarios); sin lockout, diccionario/hybrid por usuario.

### Fase 2: Seleccionar/preparar wordlist
Partir de diccionarios conocidos y adaptarlos al objetivo (idioma, nombre de empresa, política mínima).

### Fase 3: Ejecutar y ajustar
Lanzar el ataque controlando hilos y ritmo para no bloquear cuentas ni disparar defensas; iterar con reglas si falla.

## Cheat Sheet de Comandos

```bash
# Diccionario base
/usr/share/wordlists/rockyou.txt
/usr/share/seclists/Passwords/

# HYBRID: generar mutaciones con reglas de hashcat (modo stdout)
hashcat --stdout wordlist.txt -r /usr/share/hashcat/rules/best64.rule > mutated.txt

# Filtrar wordlist por política mínima (>=8, con mayúscula y dígito)
grep -E '^.{8,}$' rockyou.txt | grep -E '[A-Z]' | grep -E '[0-9]' > policy.txt

# Estimar espacio de brute force puro (referencia)
# charset^longitud -> crece exponencialmente; solo viable para longitudes muy cortas
```

## "Gotchas" y Troubleshooting

* **Lockout**: Antes de atacar, conocer la política de bloqueo; un diccionario grande por usuario puede bloquear cuentas y alertar al SOC. Ante lockout, usar password spraying.
* **Rate limiting / CAPTCHA**: Reducir hilos y añadir delays; algunos formularios bloquean por IP (rotar con proxy si está autorizado).
* **Hybrid > brute puro**: Las contraseñas humanas siguen patrones; diccionario + reglas acierta mucho más rápido que fuerza bruta ciega.
* **Calidad de la wordlist**: Adaptar al contexto (idioma, empresa, estación/año) multiplica la tasa de acierto.
