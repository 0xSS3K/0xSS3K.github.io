---
tags:
  - reporte
  - finding
---
## Conceptos Clave (TL;DR)

- La sección de Findings es el núcleo del reporte: debe explicar qué se encontró, cómo se explotó y cómo remediarlo, con suficiente detalle para que el equipo técnico del cliente pueda reproducirlo y validar la corrección posteriormente.
- Cada finding debe personalizarse al entorno específico del cliente, no copiarse tal cual desde una base de datos de "stock findings" (el mismo hallazgo, ej. "Credenciales por Defecto", puede tener impacto radicalmente distinto si afecta una impresora vs. un sistema HVAC vs. una webapp crítica).
- Un finding completo (mínimo obligatorio) debe incluir: Descripción + plataforma afectada, Impacto si no se resuelve, Sistemas/Redes/Apps afectadas, Recomendación de remediación, Referencias externas, y Pasos de reproducción con evidencia.
- Campos opcionales según plantilla: CVE, IDs de OWASP/MITRE, score CVSS, facilidad de explotación/probabilidad de ataque.

## Herramientas Clave

| Herramienta | Propósito en este contexto |
|---|---|
| Responder | Captura de hashes NTLMv2 en la red (usado como evidencia de ejemplo en un finding) |
| Hashcat | Cracking offline del hash capturado para demostrar el riesgo del finding |
| Wireshark | Captura de paquetes para demostrar de forma irrefutable que las credenciales viajan en texto claro (ej. Basic Auth) |
| WriteHat (Black Lantern Security) | Herramienta de base de datos de findings y generación de reportes; usada en el lab práctico de este módulo |
| ifconfig / ipconfig | Evidencia para demostrar que una captura de pantalla pertenece realmente al host del cliente, no a una imagen externa |

## Metodología Paso a Paso

### Fase 1 — Estructurar el Finding
Definir cada campo obligatorio (Descripción, Impacto, Sistemas Afectados, Recomendación, Referencias, Pasos de Reproducción) adaptado al contexto real del cliente. Evitar reutilizar un finding genérico para múltiples escenarios sin ajustarlo.

### Fase 2 — Documentar los Pasos de Reproducción
- Un paso = una figura. No mezclar varios comandos/acciones en una sola captura, ya que un lector no técnico se pierde.
- Si la explotación requiere configuración previa (ej. módulos de Metasploit), capturar primero la configuración completa en una figura, y en una figura separada el resultado de ejecutar el exploit.
- Escribir narrativa explicativa entre figuras (qué se está haciendo y por qué), en vez de poner toda la explicación dentro del caption de la imagen.
- Tras demostrar el hallazgo con tu toolkit principal, mencionar herramientas alternativas de validación (solo referencia/link, no repetir la explotación completa con ellas).

### Fase 3 — Garantizar Evidencia Defendible
- La evidencia debe ser irrefutable: un screenshot del popup de Basic Auth no prueba transmisión en texto claro; se necesita además una captura de Wireshark con la petición de autenticación en texto legible.
- Para vulnerabilidades web o con GUI (ej. RDP), capturar la URL en la barra de direcciones o el output de `ifconfig`/`ipconfig` para probar que el host pertenece al cliente.
- Al hacer captura de navegador: desactivar la barra de marcadores y cualquier extensión no profesional, o usar un navegador dedicado para las pruebas.
- Redactar (censurar) hashes y contraseñas en texto claro si el reporte puede circular entre audiencias amplias.

### Fase 4 — Escribir Recomendaciones de Remediación Efectivas
- Ser específico: indicar rutas exactas de registro, valores a cambiar, pasos concretos — no solo "reconfigure su registro para X".
- Incluir advertencias de precaución cuando la recomendación implique cambios de alto riesgo (ej. cambios en el registro de Windows).
- Si la solución "ideal" es una herramienta comercial costosa, ofrecer también una alternativa gratuita/interina (ej. workaround del vendor) para que el cliente no quede sin opciones.

### Fase 5 — Seleccionar Referencias de Calidad
- Preferir fuentes agnósticas de vendor (salvo que el hallazgo sea específico de ese vendor, ej. una vulnerabilidad de Cisco ASA).
- Evitar contenido detrás de paywall o que no sea directo al punto (nada de "recetas de cocina" tipo blog largo sin sustancia).
- Preferir sitios limpios, sin exceso de ads o mineros de criptomonedas.
- Si es posible, usar material propio (blog/investigación propia) en vez de mandar al cliente a la competencia.

### Fase 6 — Práctica con Herramienta de Reporting (Lab)
Usar WriteHat para practicar: alimentar la base de datos de findings, generar un reporte completo y experimentar con el flujo de trabajo. Sirve de base para el lab guiado final del módulo.

## Cheat Sheet de Comandos

No es un módulo de explotación técnica per se (es metodología de reporting), por lo que el texto original no contiene comandos de terminal de ataque. Lo único accionable a nivel "comando/acceso" es lo siguiente:

```bash
# Acceder a la interfaz web de la herramienta de reporting WriteHat desplegada en el target del lab
# Sustituir <TARGET_IP> por la IP que te asigne el spawn de la máquina
https://<TARGET_IP>/login?next=/
```

```text
# Credenciales por defecto para el login de WriteHat en este lab de HTB Academy
# (Credencial fija del entorno de práctica, no es necesario placeholder)
Usuario: htb-student
Contraseña: HTB_@cademy_stdnt!
```

```text
# Ejemplo de evidencia mencionado en el texto: captura de hash NTLMv2 con Responder
# y posterior cracking offline con Hashcat para un finding de "Hash Capture / Relay"
# (no se detallan flags/sintaxis en el texto original — solo se menciona el flujo)
Responder -> captura hash NTLMv2 de usuario <USER> desde <TARGET_IP>
Hashcat   -> crackeo offline del hash capturado (password resultante se redacta en el reporte)
```

## Gotchas y Troubleshooting

- Los datos introducidos en WriteHat NO se guardan una vez expira la máquina del lab — guardar siempre una copia local de cualquier finding de práctica.
- No reutilizar el mismo finding genérico para distintos contextos sin ajustarlo: el riesgo real depende del sistema afectado (ej. credenciales por defecto en impresora vs. HVAC vs. webapp crítica cambia completamente el impacto).
- Evidencia "insuficiente" es un error común: mostrar solo el popup de login no prueba transmisión en claro; siempre acompañar con captura de tráfico (Wireshark) cuando se reclame texto plano.
- Para reclamar que una captura pertenece al host del cliente y no es una imagen externa, siempre incluir prueba de contexto (URL visible, `ifconfig`/`ipconfig`, hostname, etc.).
- Redactar (censurar) hashes y contraseñas en texto claro en el reporte final si va a circular entre múltiples audiencias.
- CVSS no es obligatorio, pero si la plantilla de reporte tiene el campo, debe rellenarse siempre — dejarlo vacío es un error de calidad citado explícitamente como ejemplo de "Poorly Written Finding".
- Evitar referencias de un vendor específico salvo que el hallazgo sea inherente a ese producto/vendor (ej. Cisco ASA); de lo contrario el artículo tenderá a vender su propio producto en vez de explicar la remediación.
- Formato tabular vs. por niveles de encabezado (headings) son ambos aceptables para separar findings — lo crítico es la legibilidad y que se distinga claramente dónde termina un finding y empieza el siguiente.
- Al escribir remediación, no recomendar herramientas comerciales costosas como única solución; ofrecer siempre una alternativa gratuita o interina (workaround del vendor) para clientes con presupuesto limitado.