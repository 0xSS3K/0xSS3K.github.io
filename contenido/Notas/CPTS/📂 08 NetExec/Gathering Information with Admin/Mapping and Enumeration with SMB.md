---
tags:
  - windows
  - active-directory
  - SMB
  - netexec
  - enum
  - reconocimiento
  - post-explotacion
---
## Uso

Con credenciales válidas (de usuario normal o administrador), NetExec permite enumerar en detalle el entorno AD a través de SMB: usuarios, grupos, shares, sesiones activas, usuarios logueados, políticas, impresoras, discos y más. Esta fase de enumeración autenticada es crítica para planificar el movimiento lateral y la escalada de privilegios.

Casos de uso principales:
- Enumerar usuarios y grupos del dominio
- Listar shares con permisos
- Ver sesiones de usuario activas en hosts remotos
- Obtener información del dominio, política de contraseñas y más

---

## Cheat Sheet

```bash
# Verificar credenciales
nxc smb <IP> -u <u> -p <p>

# Con hash
nxc smb <IP> -u <u> -H <hash>

# Con autenticación local (no de dominio)
nxc smb <IP> -u <u> -p <p> --local-auth

# Enumerar usuarios del dominio
nxc smb <IP> -u <u> -p <p> --users

# Enumerar grupos
nxc smb <IP> -u <u> -p <p> --groups

# Enumerar shares y permisos
nxc smb <IP> -u <u> -p <p> --shares

# Enumerar sesiones activas (quién está conectado)
nxc smb <IP> -u <u> -p <p> --sessions

# Ver usuarios logueados localmente en el host
nxc smb <IP> -u <u> -p <p> --loggedon-users

# Enumerar discos
nxc smb <IP> -u <u> -p <p> --disks

# Enumerar impresoras
nxc smb <IP> -u <u> -p <p> --printers

# Política de contraseñas
nxc smb <IP> -u <u> -p <p> --pass-pol

# Información del dominio
nxc smb <IP> -u <u> -p <p> --wmi "SELECT * FROM Win32_ComputerSystem"

# Enumerar toda la red (rango)
nxc smb <IP>/24 -u <u> -p <p> --no-bruteforce

# Identificar DCs
nxc smb <IP>/24 -u <u> -p <p> | grep 'domain'

# Ver si el usuario tiene admin en múltiples hosts
nxc smb <IP>/24 -u <u> -p <p> | grep 'Pwn3d'

# Enumerar GPOs a través de SMB
nxc smb <IP> -u <u> -p <p> --spider SYSVOL -r '.*\.xml'

# Local groups en host remoto
nxc smb <IP> -u <u> -p <p> --local-groups
```

Interpretación de output:
```
SMB 10.10.10.10 445 DC01 [+] corp.local\jdoe:Password1 (Pwn3d!)
                                                          ^^^^^^^
                                                     Admin local confirmado
```

Información clave a recolectar:
| Dato | Flag | Importancia |
|---|---|---|
| Usuarios del dominio | `--users` | Targets para spray/roasting |
| Grupos privilegiados | `--groups` | DA, Admins locales, etc. |
| Sesiones activas | `--sessions` | Usuarios con sesión abierta = objetivos |
| Usuarios logueados | `--loggedon-users` | Para captura de tokens |
| Shares accesibles | `--shares` | Información sensible |

---

## Troubleshooting

**`STATUS_ACCESS_DENIED` con credenciales aparentemente válidas**
- El usuario no tiene permisos suficientes para la operación
- Funciones como `--sessions` o `--loggedon-users` requieren admin
- Verificar si hay admin local con: `nxc smb <IP> -u <u> -p <p>` (buscar `Pwn3d!`)

**`--users` devuelve lista vacía**
- En DCs modernos puede requerir ciertos privilegios
- Probar via LDAP en su lugar: `nxc ldap <IP> -u <u> -p <p> --users`

**`--loggedon-users` no devuelve nada**
- Requiere privilegios de administrador local en el host
- Puede que no haya usuarios actualmente logueados

**Muchos hosts con `--no-bruteforce` pero sin info**
- Añadir `-v` para verbose
- Algunos hosts solo responden SMB pero requieren credenciales para cualquier operación

**Credenciales válidas pero sin `Pwn3d!`**
- El usuario existe y la contraseña es correcta pero no es admin local
- Las operaciones de post-explotación (dump, ejecución) requieren admin
- Buscar otros hosts donde sí tenga admin: `nxc smb <IP>/24 -u <u> -p <p> | grep Pwn3d`
