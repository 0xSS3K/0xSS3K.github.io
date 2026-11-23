---
tags:
  - "#windows"
  - active-directory
  - netexec
  - bloodhound
  - reconocimiento
  - enum
  - privilege-escalation
  - grafos
---
## Uso

BloodHound es la herramienta estándar para analizar rutas de ataque en Active Directory mediante grafos. NetExec puede actuar como recolector de datos para BloodHound, ejecutando SharpHound o el conector nativo para recopilar toda la información del dominio (usuarios, grupos, sesiones, ACLs, GPOs, trusts) que luego se visualiza en BloodHound para identificar caminos de escalada de privilegios.

Casos de uso principales:
- Recopilar datos de AD para BloodHound via NetExec (como alternativa a ejecutar SharpHound en el target)
- Identificar rutas hacia Domain Admin
- Encontrar ACLs abusables, delegaciones inseguras y otros caminos de ataque

---

## Cheat Sheet

```bash
# --- Recolección con módulo BloodHound de NetExec ---

# Recolección completa via LDAP (sin tocar disco en el target)
nxc ldap <DC_IP> -u <u> -p <p> --bloodhound --collection All

# Colecciones específicas
nxc ldap <DC_IP> -u <u> -p <p> --bloodhound --collection Default
nxc ldap <DC_IP> -u <u> -p <p> --bloodhound --collection Session
nxc ldap <DC_IP> -u <u> -p <p> --bloodhound --collection ACL
nxc ldap <DC_IP> -u <u> -p <p> --bloodhound --collection Trusts
nxc ldap <DC_IP> -u <u> -p <p> --bloodhound --collection ObjectProps

# Con nombre de dominio explícito
nxc ldap <DC_IP> -u <u> -p <p> -d corp.local --bloodhound --collection All

# --- Alternativa: distribuir SharpHound via NetExec ---

# 1. Subir SharpHound al target
nxc smb <IP> -u <u> -p <p> --put-file /opt/SharpHound.exe C:\\Windows\\Temp\\sh.exe

# 2. Ejecutar SharpHound
nxc smb <IP> -u <u> -p <p> -x 'C:\\Windows\\Temp\\sh.exe -c All --OutputDirectory C:\\Windows\\Temp\\'

# 3. Descargar los resultados (ZIP)
nxc smb <IP> -u <u> -p <p> --get-file C:\\Windows\\Temp\\<fecha>_BloodHound.zip /tmp/bh.zip

# 4. Limpiar artefactos
nxc smb <IP> -u <u> -p <p> -x 'del C:\\Windows\\Temp\\sh.exe && del C:\\Windows\\Temp\\*.zip'

# --- Alternativa: BloodHound.py (desde Kali, sin acceso al target) ---
bloodhound-python -u <u> -p <p> -d corp.local -dc <DC_IP> -c All --zip
bloodhound-python -u <u> -H <hash> -d corp.local -dc <DC_IP> -c All --zip

# --- Importar en BloodHound y analizar ---
# 1. Iniciar neo4j: sudo neo4j start
# 2. Iniciar BloodHound: bloodhound
# 3. Upload data: arrastrar ZIP o JSONs al GUI

# Queries útiles en BloodHound (Cypher via consola raw):
# Shortest path to Domain Admin
# MATCH p=shortestPath((u:User)-[*1..]->(g:Group {name:'DOMAIN ADMINS@CORP.LOCAL'})) RETURN p

# Usuarios con DCSync rights
# MATCH (u)-[:GetChangesAll]->(d:Domain) RETURN u.name

# Cuentas con delegación sin restricción
# MATCH (c:Computer {unconstraineddelegation:true}) RETURN c.name
```

Tipos de colección de BloodHound:

| Tipo | Datos recopilados |
|---|---|
| `Default` | Grupos, sesiones, GPOs, OUs |
| `Session` | Sesiones activas de usuarios |
| `ACL` | Permisos de objetos AD |
| `Trusts` | Relaciones de confianza entre dominios |
| `ObjectProps` | Propiedades de todos los objetos |
| `All` | Todo lo anterior |

---

## Troubleshooting

**`--bloodhound` no está disponible en la versión de NetExec**
- Actualizar NetExec: `pip3 install netexec --upgrade` o desde el repo
- Usar `bloodhound-python` como alternativa desde Kali

**Recolección incompleta (pocas sesiones)**
- Las sesiones solo se capturan si hay usuarios logueados en ese momento
- Ejecutar la colección en horas pico (horario laboral)
- `Session` requiere conectividad con múltiples hosts; ejecutar desde un host bien conectado

**Neo4j no inicia**
- `sudo neo4j start && sleep 5 && bloodhound`
- Si falla: `sudo systemctl status neo4j` para ver el error
- Cambiar contraseña inicial de neo4j si es la primera vez: acceder a `http://localhost:7474`

**ZIP de SharpHound no se puede descargar**
- El nombre del ZIP incluye timestamp; verificar el nombre exacto con:
  `nxc smb <IP> -u <u> -p <p> -x 'dir C:\\Windows\\Temp\\'`

**BloodHound no muestra rutas a DA**
- Puede ser que la recolección no sea completa; re-ejecutar con `--collection All`
- Marcar manualmente nodos como "owned" para que el motor de rutas funcione bien
- Verificar que el dominio está bien en la query Cypher (mayúsculas)

**`bloodhound-python` falla con error de DNS**
- Añadir el DC al `/etc/hosts` o especificar nameserver:
  `bloodhound-python -u <u> -p <p> -d corp.local -dc dc01.corp.local -ns <DC_IP> -c All`
