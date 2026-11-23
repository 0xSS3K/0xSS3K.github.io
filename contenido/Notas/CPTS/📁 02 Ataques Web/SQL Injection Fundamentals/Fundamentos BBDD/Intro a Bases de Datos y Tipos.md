---
tags:
  - webapp
  - sqli
  - database
---
## Conceptos Clave (TL;DR)

* Una base de datos (DBMS) es un sistema que almacena, organiza y recupera datos de forma estructurada; las aplicaciones web la usan como backend para persistir información (usuarios, sesiones, contenido).
* El DBMS gestiona la interacción entre la aplicación y los datos a través de un lenguaje de consulta (típicamente SQL) y controla concurrencia, permisos y almacenamiento.
* Existen dos grandes familias: **relacionales (SQL)** y **no relacionales (NoSQL)**. La elección condiciona la sintaxis de consulta y los vectores de inyección.
* Comprender el tipo de base de datos es el primer paso para explotar una inyección, ya que cada motor (MySQL, MSSQL, PostgreSQL, Oracle) tiene sintaxis, funciones y tablas de metadatos propias.

## Herramientas Clave

* **Cliente SQL (mysql, psql, sqlcmd)**: Conexión directa al motor para entender su comportamiento.
* **Navegador / Proxy (Burp)**: Para observar cómo la aplicación construye y envía las consultas.

## Metodología Paso a Paso

### Fase 1: Identificar la familia de base de datos
Determinar si el backend es relacional (tablas con filas/columnas y relaciones por claves) o no relacional (documentos, clave-valor, grafos). Los errores devueltos por la aplicación suelen delatar el motor.

### Fase 2: Entender el modelo relacional
En una base de datos relacional los datos se guardan en **tablas** compuestas por **columnas** (campos) y **filas** (registros). Las tablas se relacionan mediante **claves primarias** (identificador único) y **claves foráneas** (referencia a otra tabla).

### Fase 3: Mapear motor a técnica
Asociar el motor detectado con su dialecto SQL concreto para elegir funciones de metadatos, operadores de concatenación y wrappers correctos en fases posteriores.

## Cheat Sheet de Comandos

```text
# Familias de bases de datos
Relacionales (RDBMS/SQL): MySQL, MariaDB, Microsoft SQL Server (MSSQL), PostgreSQL, Oracle, SQLite
No relacionales (NoSQL):   MongoDB (documentos), Redis (clave-valor), Cassandra (columnar), Neo4j (grafos)

# Diferencias clave
Relacional  -> esquema fijo, tablas con relaciones, lenguaje SQL, transacciones ACID
No relacional -> esquema flexible, escala horizontal, consultas específicas del motor (no SQL estándar)
```

## "Gotchas" y Troubleshooting

* **No todo es SQL**: Una app con NoSQL (MongoDB) no es vulnerable a SQLi clásico sino a NoSQL Injection; la sintaxis de ataque cambia por completo.
* **Identificación por errores**: Un mensaje como `You have an error in your SQL syntax` indica MySQL/MariaDB; `Unclosed quotation mark` indica MSSQL; `ORA-00933` indica Oracle.
* **Importancia del dialecto**: Las funciones para leer metadatos, concatenar cadenas o leer archivos difieren entre motores; aplicar sintaxis de MySQL contra MSSQL fallará silenciosamente.
