---
tags:
  - webapp
  - sqli
  - mysql
---
## Conceptos Clave (TL;DR)

* **MySQL/MariaDB** es uno de los RDBMS más usados como backend web; se interactúa con él mediante sentencias SQL enviadas al servicio (puerto 3306 por defecto).
* El lenguaje SQL se divide en sentencias de definición (DDL: `CREATE`, `ALTER`, `DROP`), manipulación (DML: `SELECT`, `INSERT`, `UPDATE`, `DELETE`) y control (DCL: `GRANT`, `REVOKE`).
* Una consulta devuelve un conjunto de resultados (filas y columnas); dominar `SELECT` y sus cláusulas es la base para explotar una inyección Union-based.
* MySQL mantiene bases de datos internas (`information_schema`, `mysql`, `performance_schema`) que exponen metadatos clave durante la explotación.

## Herramientas Clave

* **mysql**: Cliente de línea de comandos para conectarse y ejecutar sentencias.
* **mysqladmin**: Utilidad administrativa (ping, estado, creación de BBDD).

## Metodología Paso a Paso

### Fase 1: Conexión al servicio
Autenticarse contra el servicio MySQL con usuario y contraseña. La ausencia de espacio tras `-p` es obligatoria.

### Fase 2: Exploración del esquema
Listar bases de datos, seleccionar una activa y listar sus tablas y columnas para entender la estructura antes de consultar datos.

### Fase 3: Consulta y filtrado
Usar `SELECT` con cláusulas `WHERE`, `ORDER BY` y `LIMIT` para recuperar y ordenar registros concretos.

## Cheat Sheet de Comandos

```sql
-- CONEXIÓN (shell)
-- mysql -u root -p'password' -h <IP> -P 3306

-- GESTIÓN DE BASES DE DATOS
SHOW DATABASES;                      -- Listar bases de datos
CREATE DATABASE users;               -- Crear base de datos
USE users;                           -- Seleccionar base de datos activa

-- GESTIÓN DE TABLAS
SHOW TABLES;                         -- Listar tablas de la BD activa
CREATE TABLE logins (id INT, username VARCHAR(100), password VARCHAR(100));
DESCRIBE logins;                     -- Ver columnas y tipos de una tabla

-- MANIPULACIÓN DE DATOS (DML)
INSERT INTO logins VALUES(1,'admin','pass');     -- Insertar fila completa
INSERT INTO logins(username,password) VALUES('u','p');  -- Insertar columnas concretas
UPDATE logins SET password='new' WHERE id=1;     -- Actualizar
DELETE FROM logins WHERE id=1;                    -- Eliminar

-- CONSULTAS (SELECT)
SELECT * FROM logins;                             -- Todas las columnas/filas
SELECT username,password FROM logins;             -- Columnas concretas
```

## "Gotchas" y Troubleshooting

* **`-p` pegado**: `mysql -u root -ppassword` funciona; `-p password` interpreta `password` como nombre de BD.
* **Comillas y versiones**: MariaDB es un fork de MySQL; la mayoría de sintaxis es idéntica, pero algunas funciones avanzadas difieren.
* **Mayúsculas**: Las palabras clave SQL no distinguen mayúsculas, pero los nombres de tablas/columnas pueden ser sensibles según el sistema de ficheros del servidor.
