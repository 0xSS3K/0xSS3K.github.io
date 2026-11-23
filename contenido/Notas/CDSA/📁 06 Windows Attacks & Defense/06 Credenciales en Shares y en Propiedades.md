---
tags:
  - activedirectory
  - credentials
  - shares
---
## Conceptos Clave (TL;DR)

- La misconfiguración más común en AD: **credenciales expuestas en network shares** (scripts, config: `.bat .cmd .ps1 .conf .config .ini`) y en **propiedades de objetos** (`Description`, `Info`).
- Un share suele quedar abierto a `Everyone`/`Users` (y `Users` de un servidor incluye a Domain Users).
- Los shares ocultos (terminan en `$`) solo los esconde el Explorer; cualquier otra tool los muestra.
- Todo usuario de dominio puede leer `Description` e `Info` de los objetos.

## Herramientas Clave

| Herramienta | Uso |
|---|---|
| Invoke-ShareFinder (PowerView) | Lista shares no estándar con acceso del usuario actual |
| SauronEye | Parsea archivos buscando palabras clave |
| findstr | Búsqueda nativa (Living off the Land) |

## Cheat Sheet de Comandos

### Credenciales en shares
```powershell
# Encontrar shares
Invoke-ShareFinder -domain eagle.local -ExcludeStandard -CheckShareAccess

# Buscar con findstr: /s subdirs, /i ignore case, /m solo nombre de archivo
cd \\Server01.eagle.local\dev$
findstr /m /s /i "pass" *.bat *.cmd *.ini *.config *.ps1
findstr /s /i "pw" *.config
findstr /s /i "eagle" *.ps1    # el NetBIOS del dominio: runas/net pasan la pass como argumento posicional
```

### Credenciales en propiedades de objetos
```powershell
# Buscar un término en Description/Info de todos los usuarios
SearchUserClearTextInformation -Terms "pass"
# Devuelve SamAccountName, Enabled, Description, Info, PasswordNeverExpires, PasswordLastSet
```

## Prevención

- Bloquear los permisos de todos los shares; escaneos regulares (semanales) de shares abiertos y credenciales.
- No se puede impedir lo que los usuarios dejan en scripts: assessments continuos.
- Para propiedades: educar a los admins, automatizar la creación de usuarios.

## Detección (logs)

- Analizar el comportamiento de los usuarios: logins de la cuenta expuesta (**4624**/**4625**/**4768**), sobre todo si una cuenta de servicio se loguea desde una workstation.
- **One-to-many**: Invoke-ShareFinder conecta a cientos de equipos a la vez; una workstation conectándose a 100s de equipos es anormal.
- `findstr` con esos argumentos lo marca Windows Defender.
- `4738` (usuario modificado) no muestra qué propiedad cambió, así que no sirve para detectar que agregaron credenciales a Description.

## Honeypot

- Cuenta de servicio con password **falsa** en el share o en `Description`. Último cambio de password anterior a la modificación del archivo. Cuenta activa con logins recientes.
- Password falsa -> fallos: **4625**, **4771**, **4776**.
