---
tags:
  - windows
  - active-directory
  - ldap
  - RDP
  - netexec
  - enum
  - reconocimiento
---
## Uso

LDAP es el protocolo nativo de Active Directory para consultar el directorio. Con NetExec se puede enumerar prácticamente todo el directorio: usuarios, grupos, OUs, trusts, política de contraseñas, Kerberoastables, ASREPRoastables, delegaciones, etc. RDP permite identificar qué sistemas tienen el servicio habilitado y validar acceso gráfico.

Casos de uso principales:
- Enumeración profunda de AD vía LDAP con credenciales
- Identificar configuraciones inseguras (delegación, LAPS, etc.)
- Verificar qué hosts tienen RDP habilitado y accesible
- Validar credenciales para acceso RDP

---

## Cheat Sheet

```bash
# --- LDAP ---

# Verificar autenticación LDAP
nxc ldap <IP> -u <u> -p <p>

# Enumerar usuarios de AD
nxc ldap <IP> -u <u> -p <p> --users

# Enumerar grupos
nxc ldap <IP> -u <u> -p <p> --groups

# Enumerar equipos del dominio
nxc ldap <IP> -u <u> -p <p> --computers

# Información del dominio (naming context, etc.)
nxc ldap <IP> -u <u> -p <p> --domain-info

# Obtener descripciones de usuarios (suelen tener contraseñas)
nxc ldap <IP> -u <u> -p <p> -M get-desc-users

# Machine Account Quota (cuántas máquinas puede añadir un user)
nxc ldap <IP> -u <u> -p <p> -M maq

# Verificar firma/binding LDAP
nxc ldap <IP> -u <u> -p <p> -M ldap-checker

# Password Settings Objects (PSOs - políticas de contraseña finas)
nxc ldap <IP> -u <u> -p <p> -M pso

# Delegación sin restricciones
nxc ldap <IP> -u <u> -p <p> --trusted-for-delegation

# Cuentas con delegación restringida
nxc ldap <IP> -u <u> -p <p> -M constrained-delegation

# LAPS (ver contraseñas de administrador local gestionadas)
nxc ldap <IP> -u <u> -p <p> -M laps
nxc ldap <IP> -u <u> -p <p> --laps <hostname>

# Kerberoasting via LDAP
nxc ldap <IP> -u <u> -p <p> --kerberoasting kerb.txt

# ASREPRoasting via LDAP
nxc ldap <IP> -u <u> -p <p> --asreproast asrep.txt

# Trusts del dominio
nxc ldap <IP> -u <u> -p <p> -M enum_trusts

# Usuarios con contraseñas que no expiran
nxc ldap <IP> -u <u> -p <p> -q "(userAccountControl:1.2.840.113556.1.4.803:=65536)" sAMAccountName

# --- RDP ---

# Verificar si RDP está habilitado (puerto 3389)
nxc rdp <IP>/24

# Validar credenciales para RDP
nxc rdp <IP> -u <u> -p <p>

# Spray de contraseñas via RDP
nxc rdp <IP>/24 -u users.txt -p 'Password123!'

# Habilitar RDP con módulo (requiere admin)
nxc smb <IP> -u <u> -p <p> -M rdp -o ACTION=enable

# Conectar via RDP una vez validado
xfreerdp /v:<IP> /u:<u> /p:<p> /cert:ignore
xfreerdp /v:<IP> /u:<u> /H:<hash> /pth /cert:ignore  # PTH via RDP

# Ver si NLA está habilitado (Network Level Auth)
nxc rdp <IP>
```

Prioridades de enumeración LDAP:
1. `--users` → base de usuarios para ataques
2. `-M get-desc-users` → contraseñas en descripción
3. `--kerberoasting` / `--asreproast` → hashes para cracking
4. `-M maq` → ¿se pueden crear machine accounts?
5. `--trusted-for-delegation` → delegación insegura
6. `-M laps` → contraseñas de admin local

---

## Troubleshooting

**LDAP falla con error de bind**
- Verificar que el dominio está bien especificado: `-d corp.local`
- Probar con FQDN del DC en lugar de IP
- Asegurarse de que el puerto 389 está accesible

**`--users` vía LDAP requiere credenciales**
- LDAP anónimo puede estar deshabilitado; verificar acceso anónimo antes
- Si falla con creds válidas, puede requerirse firma LDAP: `nxc ldap <IP> -u <u> -p <p> -M ldap-checker`

**RDP muestra `(Pwn3d!)` pero no conecta**
- `Pwn3d!` en RDP indica credenciales válidas con acceso, no ejecución de código
- NLA puede requerir credenciales de dominio aunque el usuario sea local
- Verificar: `nxc rdp <IP>` → campo `(nla:True/False)`

**`-M laps` no devuelve contraseñas**
- LAPS no está habilitado en el entorno, o el usuario no tiene permiso para leer el atributo `ms-Mcs-AdmPwd`
- Verificar qué grupos tienen permisos de lectura de LAPS en AD

**Error de certificado con LDAPS (636)**
- Añadir opción para ignorar validación de cert en la conexión
- O usar LDAP normal (389) si está disponible
