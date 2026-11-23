---
tags:
  - "#windows"
  - "#active-directory"
  - "#netexec"
  - "#miscelanea"
  - "#funcionalidades"
  - "#post-explotacion"
  - "#herramientas"   
---
## Uso

NetExec tiene funcionalidades que no encajan en una sola categoría pero son extremadamente útiles en el día a día de un pentest AD. Esta nota cubre protocolos adicionales (SSH, FTP, WMI, VNC), la base de datos integrada de resultados, gestión de credenciales, y opciones globales de NetExec que mejoran la eficiencia y el OPSEC.

Casos de uso principales:
- Usar la base de datos integrada de NetExec para gestionar resultados
- Trabajar con protocolos adicionales (SSH, FTP, WinRM, VNC, RDP)
- Optimizar el uso de NetExec con opciones globales
- Gestionar credenciales y hosts comprometidos de forma organizada

---

## Cheat Sheet

```bash
# ===== BASE DE DATOS INTEGRADA (nxcdb) =====

# Acceder a la base de datos
nxcdb

# Comandos dentro de nxcdb:
# hosts                     -> Ver todos los hosts descubiertos
# creds                     -> Ver todas las credenciales guardadas
# creds add smb user pass   -> Añadir credencial manualmente
# groups                    -> Ver grupos enumerados
# export creds csv /tmp/creds.csv -> Exportar credenciales

# ===== PROTOCOLO SSH =====
nxc ssh <IP> -u <u> -p <p>
nxc ssh <IP>/24 -u root -p 'password'
nxc ssh <IP> -u <u> -p <p> -x 'whoami'
nxc ssh <IP> -u <u> --key-file /tmp/id_rsa

# ===== PROTOCOLO FTP =====
nxc ftp <IP> -u <u> -p <p>
nxc ftp <IP> -u anonymous -p anonymous
nxc ftp <IP> -u <u> -p <p> --ls

# ===== PROTOCOLO WMI =====
nxc wmi <IP> -u <u> -p <p>
nxc wmi <IP> -u <u> -p <p> -x 'whoami'
nxc wmi <IP> -u <u> -p <p> --wmi "SELECT * FROM Win32_Process"

# ===== PROTOCOLO VNC =====
nxc vnc <IP> -u <u> -p <p>
nxc vnc <IP>/24 -u <u> -p <p>

# ===== OPCIONES GLOBALES ÚTILES =====

# Controlar número de threads
nxc smb <IP>/24 -u <u> -p <p> --threads 20

# Timeout por host
nxc smb <IP> -u <u> -p <p> --timeout 10

# Solo mostrar éxitos
nxc smb <IP>/24 -u <u> -p <p> | grep '+'

# Modo verboso para debug
nxc smb <IP> -u <u> -p <p> -v

# Forzar protocolo SMB1
nxc smb <IP> -u <u> -p <p> --smb1

# No verificar certificado (LDAPS, WinRM HTTPS)
nxc ldap <IP> -u <u> -p <p> --no-bruteforce

# Kerberos auth (en lugar de NTLM)
nxc smb <DC_IP> -u <u> -p <p> -k
nxc smb <DC_IP> -u <u> -H <hash> -k

# Usar archivo de credenciales
nxc smb <IP> -u users.txt -p passwords.txt --no-bruteforce  # mismo índice
nxc smb <IP> -u users.txt -p passwords.txt                  # todas las combinaciones

# ===== LOGS Y OUTPUT =====

# Los logs se guardan en ~/.nxc/logs/
ls ~/.nxc/logs/

# Ver logs por host
cat ~/.nxc/logs/SMB/<IP>_445_<fecha>.log

# Output de módulos spider_plus
cat ~/.nxc/logs/spider_plus/<IP>.json | python3 -m json.tool

# ===== VERSIÓN Y ACTUALIZACIÓN =====
nxc --version
pip3 install netexec --upgrade

# Ver ayuda por protocolo
nxc smb --help
nxc ldap --help
nxc mssql --help
```

Protocolos soportados por NetExec:
| Protocolo | Puerto | Uso principal |
|---|---|---|
| smb | 445 | Windows/AD - principal |
| ldap | 389/636 | AD queries |
| winrm | 5985/5986 | PS remoto |
| mssql | 1433 | Bases de datos |
| rdp | 3389 | Escritorio remoto |
| ssh | 22 | Linux/Unix |
| ftp | 21 | Transferencia de archivos |
| wmi | 135 | Windows Management |
| vnc | 5900 | Control remoto visual |

---

## Troubleshooting

**`nxcdb` no abre o da error**
- La base de datos es SQLite en `~/.nxc/workspaces/default/smb.db`
- Resetear: `rm ~/.nxc/workspaces/default/*.db`
- Verificar permisos: `ls -la ~/.nxc/`

**Los resultados no se guardan en la DB automáticamente**
- NetExec guarda automáticamente; verificar con `nxcdb` -> `hosts`
- Si la DB está corrupta, borrar y volver a ejecutar

**Autenticación Kerberos (`-k`) falla**
- Requiere que el `/etc/krb5.conf` esté configurado con el dominio
- La hora del atacante debe estar sincronizada con el DC (±5 min)
- Puede necesitar ticket previo: `kinit <user>@DOMAIN.LOCAL`
- Verificar con: `klist`

**Demasiado output al escanear redes grandes**
- Usar `2>/dev/null` para suprimir stderr
- Filtrar con `grep`: `nxc smb <IP>/24 ... | grep -E '\[+\]|Pwn3d'`
- Guardar output: `nxc smb <IP>/24 ... | tee resultados.txt`

**`--threads` alto causa inestabilidad**
- Reducir a 10-15 threads en redes lentas o con proxy
- Algunos switches de red tienen protección de flood que bloquea IPs con demasiadas conexiones simultáneas

**SSH/FTP módulos no disponibles**
- Verificar instalación completa: `pip3 install netexec[all]`
- Algunos protocolos pueden requerir dependencias extra
