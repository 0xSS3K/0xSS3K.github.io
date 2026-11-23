---
tags:
  - webapp
  - sqli
  - mysql
---
## Conceptos Clave (TL;DR)

* Los operadores SQL permiten combinar y filtrar condiciones dentro de una cláusula `WHERE`; su orden de precedencia es clave para subvertir la lógica de una consulta.
* Los tres operadores lógicos fundamentales son **AND**, **OR** y **NOT**, que devuelven valores booleanos (true/false).
* La **precedencia** importa: `NOT` se evalúa antes que `AND`, y `AND` antes que `OR`. Esto se explota para hacer que condiciones de autenticación sean siempre verdaderas.
* Operadores de comparación (`=`, `!=`, `>`, `<`, `LIKE`) permiten filtrar y, en inyección, confirmar condiciones (boolean-based).

## Herramientas Clave

* **Cliente mysql**: Para probar el comportamiento de los operadores.

## Metodología Paso a Paso

### Fase 1: Operadores lógicos
Entender cómo `AND`, `OR` y `NOT` combinan condiciones y cómo su resultado booleano determina qué filas devuelve la consulta.

### Fase 2: Precedencia
Analizar el orden de evaluación. En una consulta con múltiples condiciones, `OR` de menor precedencia puede provocar que una parte verdadera "anule" los filtros anteriores — base del bypass de login.

### Fase 3: Aplicación a inyección
Usar el conocimiento de precedencia para construir payloads (`' OR 1=1-- -`) que fuercen la condición total a verdadera.

## Cheat Sheet de Comandos

```sql
-- OPERADORES LÓGICOS
SELECT * FROM logins WHERE username='admin' AND id>1;   -- ambas deben cumplirse
SELECT * FROM logins WHERE username='admin' OR id=1;    -- basta una
SELECT * FROM logins WHERE NOT username='admin';        -- niega la condición

-- PRECEDENCIA (de mayor a menor)
--   1) () paréntesis
--   2) * / %  (multiplicación/división)
--   3) + -    (suma/resta)
--   4) = != > < >= <= LIKE  (comparación)
--   5) NOT
--   6) AND
--   7) OR
-- => Las condiciones con AND se agrupan antes que las de OR

-- EJEMPLO DE PRECEDENCIA EXPLOTABLE
SELECT * FROM logins WHERE username='admin' AND password='x' OR 1=1;
-- Se evalúa como: (username='admin' AND password='x') OR (1=1) => siempre TRUE
```

## "Gotchas" y Troubleshooting

* **OR relaja filtros**: Un `OR 1=1` al final de un `WHERE` con `AND` hace verdadera toda la expresión por precedencia, devolviendo todas las filas.
* **LIKE y comodines**: `LIKE 'a%'` filtra por prefijo; útil para enumerar valores carácter a carácter en blind SQLi.
* **Comparación de NULL**: `= NULL` nunca es verdadero; usar `IS NULL`. Relevante al interpretar resultados inesperados.
