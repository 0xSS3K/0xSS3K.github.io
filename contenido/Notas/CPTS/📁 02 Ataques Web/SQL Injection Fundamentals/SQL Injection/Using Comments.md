---
tags:
  - webapp
  - sqli
---
## Conceptos Clave (TL;DR)

* Los comentarios SQL se usan para **anular el resto de la consulta** tras el punto de inyección, eliminando condiciones o comillas que estorban.
* MySQL soporta tres estilos de comentario: `-- ` (dos guiones + espacio), `#` y `/* */` (comentario en línea).
* Comentar el final permite ignorar la comprobación de contraseña o cualquier cláusula que venga después del payload.
* En URLs, el `#` debe codificarse como `%23` y el espacio tras `--` como `+` o `%20`.

## Herramientas Clave

* **Navegador / Burp**: El encoding de la URL afecta a cómo llega el comentario al backend.

## Metodología Paso a Paso

### Fase 1: Identificar qué sobra en la consulta
Tras inyectar, suele quedar una comilla de cierre o una condición `AND password=...` que rompe la sintaxis o impide el acceso.

### Fase 2: Comentar el resto
Añadir `-- -` o `#` al final del payload para que el motor ignore todo lo que venga después.

### Fase 3: Ajustar encoding
En peticiones GET, codificar correctamente los caracteres (`#` → `%23`) para que el comentario no se pierda.

## Cheat Sheet de Comandos

```sql
-- ESTILOS DE COMENTARIO EN MySQL
-- comentario    (OJO: requiere un espacio tras los dos guiones)
#  comentario
/* comentario en línea */

-- USO TÍPICO EN BYPASS DE LOGIN
admin'-- -
-- => SELECT * FROM logins WHERE username='admin'-- -' AND password='...'
--    todo tras -- - queda comentado

admin'#
-- en URL: admin'%23

-- COMENTARIO EN LÍNEA (romper palabras clave / filtros)
SELECT * FROM logins WHERE username='admin'/**/AND/**/id=1;
```

## "Gotchas" y Troubleshooting

* **El espacio tras `--`**: En MySQL `--` sin espacio no es comentario válido; por eso se usa `-- -` (guion extra garantiza el espacio y evita que se recorte).
* **Encoding en GET**: `#` sin codificar es interpretado por el navegador como fragmento de URL y nunca llega al servidor; usar `%23`.
* **Comentario en línea `/**/`**: Útil para sustituir espacios cuando se filtran, o para fragmentar palabras clave (`UN/**/ION`) frente a filtros simples.
