---
tags:
  - report
  - tricks
---
## Conceptos Clave (TL;DR)

- El informe es el **único entregable que el cliente realmente ve y paga**: una cadena de ataque brillante sin un informe claro es como si nunca hubiera ocurrido.
- Redactar **sobre la marcha** (durante el engagement), no al final: evita perder evidencia, prisas y rechazos en QA.
- Usar siempre **plantillas en blanco** por tipo de evaluación (nunca reciclar el informe de otro cliente: riesgo de dejar datos cruzados = parece amateur).
- Ciclo de entrega estándar: **Borrador -> Reunión de revisión -> Final**, con al menos 1-2 rondas de QA por alguien que no sea el autor.

## Herramientas Clave

| Herramienta | Propósito |
|---|---|
| MS Word (Windows, no Mac) | Editor principal de informes. Word para Mac carece de Editor VB (macros) y rompe PDFs/hipervínculos del ToC. |
| Macros .dotm + Editor VB | Automatizar inserción de datos (cliente, fechas, alcance) y eliminar secciones no aplicables vía marcadores. |
| Greenshot | Capturas de pantalla con anotaciones (flechas/cajas) y **redacción de datos sensibles** (formas sólidas, nunca blur). |
| Grammarly / LanguageTool | Revisión de gramática/ortografía avanzada. Riesgo: pueden enviar datos a la nube para "aprender" -> verificar antes de usar con datos de cliente (riesgo de violar MSA). |
| CrackMapExec (config file) | Permite cambiar el string "(Pwn3d!)" en su salida para no tener que redactarlo manualmente en cada informe. |
| Hashcat | Revisar contraseñas candidateadas crackeadas antes de incluirlas: reemplazar las que sean ofensivas/groseras. |
| Ghostwriter / Dradis / Security Risk Advisors VECTR / WriteHat | Plataformas de reporting **gratuitas**. |
| AttackForge / PlexTrac / Rootshell Prism | Plataformas de reporting **de pago**. |
| Google Sheets / Jira | Tracking de estado de QA e informes cuando el equipo crece. |

## Metodología Paso a Paso

### Fase 1 - Preparación (antes del engagement)
Mantener plantillas en blanco por tipo de evaluación lista para usar. Configurar estilos de fuente/tabla, diccionario personalizado e idioma para que la edición sea rápida y consistente desde el día uno.

### Fase 2 - Durante el engagement (documentación on the go)
No dejar el reporting para el final: ir redactando la cadena de ataque y cada hallazgo con su evidencia en el momento en que se descubre. Mantener notas en orden cronológico, con backups fuera de la VM de ataque (la VM puede fallar).

### Fase 3 - Comunicación con el cliente (paralelo a Fase 2)
Enviar notificación de inicio (kickoff) antes de empezar y notificación de fin de cada día de pruebas. Mantener al cliente informado ante hallazgos críticos (SQLi/RCE de alto riesgo, obtención de DA/EA, host caído, descubrimiento de alcance adicional) en tiempo real, no esperar al informe final.

### Fase 4 - Redacción y construcción del documento
Aplicar estilos (no formato directo), usar leyendas para figuras/tablas, ToC, numeración automática de hallazgos, y redactar (censurar) todo dato sensible: contraseñas en claro, hashes, secretos.

### Fase 5 - QA
Pasar el informe por al menos 1-2 revisores que no sean el autor (idealmente revisión técnica + revisión de estilo por separado). El QA no debería hacer cambios mayores (hallazgos faltantes, evidencia pobre); eso vuelve al autor. Activar Control de Cambios para aprender de las correcciones.

### Fase 6 - Entrega y cierre
Emitir copia "Borrador" -> dar ~1 semana al cliente para revisar -> reunión de revisión de hallazgos -> aplicar cambios si los hay -> emitir versión "Final". Archivar todos los datos de prueba según política de retención de la empresa hasta el re-test de hallazgos remediados.

## Cheat Sheet de Comandos

Este módulo no incluye comandos de terminal/exploits. El equivalente práctico son los atajos de MS Word y las plantillas de comunicación con cliente, extraídos del texto:

```text
# Repetir la última acción/formato aplicado (ej. reaplicar un estilo de fuente)
F4

# Seleccionar todo el documento + actualizar todos los campos
# (ToC, Lista de Figuras/Tablas). Cuidado: puede actualizar OTROS campos
# inesperadamente. Usar bajo tu propio riesgo.
Ctrl + A
F9

# Guardar (usar a menudo, Word puede crashear)
Ctrl + S

# Dividir la ventana en dos paneles para ver dos secciones del informe a la vez
Ctrl + Alt + S

# Mover el cursor a la ÚLTIMA posición editada
# (útil si tecleaste algo accidentalmente y perdiste el cursor)
Shift + F5
```

```text
# Ruta de menú para configurar la Quick Access Toolbar
File > Options > Quick Access Toolbar
# Cambiar "Choose commands from:" a:
"Commands Not in the Ribbon"
```

```text
# Checklist - Email de Notificación de INICIO (kickoff) al cliente
- Nombre del pentester
- Descripción del tipo/alcance del compromiso
- IP de origen de las pruebas (pública si es externo / interna si es interno)
- Fechas previstas de testing
- Contacto primario y secundario (email + teléfono)
```

```text
# Checklist - Email de Notificación de FIN de día (EOD)
- Confirmar fin de actividades de pruebas del día
- (Opcional) Resumen de alto nivel de hallazgos críticos encontrados
- Reiterar expectativas de entrega del informe final
```

```text
# Triggers para DETENER pruebas y notificar inmediatamente al cliente
- SQL Injection de alto riesgo en sitio externo
- RCE en sitio externo
- Host caído tras un escaneo
- Obtención de Domain Admin / Enterprise Admin
- Descubrimiento de subred/subdominio fuera de alcance (preguntar si se agrega)
```

## "Gotchas" y Troubleshooting

- **Word para Mac es inviable para reporting serio**: no tiene Editor VB (sin macros), no exporta PDFs nativos correctamente (recorta márgenes, rompe hipervínculos del ToC). Usar siempre Word para Windows (VM si es necesario).
- **El diccionario personalizado NO viaja con la plantilla**: cada persona del equipo debe configurar el suyo individualmente.
- **Lista de Figuras/Tablas depende de que uses Leyendas** (Insertar título): si no usaste leyendas en figuras o tablas, esta lista no se generará/actualizará.
- **Ctrl+A + F9 es una "escopeta"**: actualiza TODOS los campos del documento, no solo el ToC; puede tener efectos inesperados.
- **Nunca alteres la salida cruda de un comando**, salvo dos excepciones explícitas y documentadas en este módulo:
  1. Cambiar el string "(Pwn3d!)" de CrackMapExec (vía config file, para no parecer poco profesional).
  2. Reemplazar candidatos de contraseña ofensivos/groseros en salida de Hashcat.
  - Cualquier otro caso similar: consultar con el manager/team lead, caso por caso.
- **Herramientas de gramática en la nube (Grammarly/LanguageTool) pueden filtrar datos del cliente** para "entrenar" el modelo -> riesgo de violación de MSA. Verificar si esa función se puede desactivar antes de usarlas con contenido sensible.
- **Nunca reutilices el informe de un cliente anterior como base**: riesgo real de dejar el nombre/datos de otro cliente en el documento.
- **Capturas de pantalla**: consola debe ser sólida (no transparente), fondo negro/claro con buen contraste, sin mostrar otras herramientas/ventanas de fondo, y sin hostname/usuario poco profesional (ej. evitar `azzkicker@clientsmasher`).
- **Redactar siempre** contraseñas en claro, hashes y cualquier secreto antes de que el informe circule (puede llegar a terceros/auditores).
- **El QA idealmente nunca lo hace el mismo autor**; si trabajas solo, como mínimo deja "reposar" el informe una noche antes de revisarlo de nuevo (después de leerlo ~45 veces, dejas de ver errores).
- **Diferencia Borrador vs Final no es solo cosmética**: algunos auditores solo aceptan como artefacto válido la versión marcada "Final".
- **Mantén evidencia/logs detallados de TODA actividad**: si el cliente pregunta si atacaste un host X en fecha Y, debes poder demostrarlo sin ambigüedad (protección ante acusaciones de interrupción de servicio).