---
tags:
  - webapp
  - sqli
  - mitigation
---
## Conceptos Clave (TL;DR)

* La defensa principal contra SQLi son las **consultas parametrizadas (prepared statements)**, que separan el código SQL de los datos del usuario.
* Complementos defensivos: validación de entrada (allow-list), uso de ORMs, principio de mínimo privilegio en la cuenta de BD y WAF.
* Nunca concatenar entrada del usuario directamente en la cadena de la consulta.
* La defensa en profundidad combina parametrización + validación + privilegios restringidos + endurecimiento del motor (`secure_file_priv`, deshabilitar `FILE`).

## Herramientas Clave

* **Prepared statements** (PDO en PHP, PreparedStatement en Java, parámetros en .NET).
* **ORMs** (Doctrine, Hibernate, Entity Framework) que parametrizan por defecto.
* **WAF** (ModSecurity) como capa adicional, no como única defensa.

## Metodología Paso a Paso

### Fase 1: Parametrizar todas las consultas
Reescribir cada consulta dinámica usando placeholders enlazados a parámetros, de modo que la entrada nunca se interprete como SQL.

### Fase 2: Validar y sanitizar
Aplicar validación de tipo y formato (allow-list) sobre la entrada; convertir a entero los IDs, limitar longitudes.

### Fase 3: Mínimo privilegio y hardening
Usar una cuenta de BD sin privilegios administrativos ni `FILE`; configurar `secure_file_priv`; deshabilitar mensajes de error detallados en producción.

## Cheat Sheet de Comandos

```php
// INSEGURO (concatenación)
$q = "SELECT * FROM users WHERE name='" . $_GET['u'] . "'";

// SEGURO (prepared statement con PDO)
$stmt = $pdo->prepare("SELECT * FROM users WHERE name = ?");
$stmt->execute([$_GET['u']]);

// SEGURO (named parameters)
$stmt = $pdo->prepare("SELECT * FROM users WHERE name = :u");
$stmt->bindParam(':u', $_GET['u'], PDO::PARAM_STR);
$stmt->execute();
```

```sql
-- HARDENING DEL MOTOR
-- Deshabilitar lectura/escritura de archivos
SET GLOBAL secure_file_priv = NULL;    -- en my.cnf: secure_file_priv=/dev/null
-- Cuenta de aplicación con mínimo privilegio (sin FILE, sin SUPER)
GRANT SELECT,INSERT,UPDATE,DELETE ON app.* TO 'webuser'@'localhost';
```

## "Gotchas" y Troubleshooting

* **Parametrización incompleta**: Los prepared statements no parametrizan nombres de tabla/columna ni cláusulas `ORDER BY` dinámicas; esos casos requieren allow-list estricta.
* **Sanitización no basta**: Escapar comillas (`mysqli_real_escape_string`) es frágil frente a contextos numéricos y charsets; preferir siempre parametrización.
* **WAF evadible**: Un WAF filtra patrones conocidos pero se puede ofuscar; es una capa extra, nunca la defensa principal.
* **Errores verbosos**: Mensajes de error SQL en producción facilitan error-based SQLi; devolver errores genéricos.
