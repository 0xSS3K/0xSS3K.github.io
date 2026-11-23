---
tags:
  - active-directory
  - password-spraying
---
## Conceptos Clave (TL;DR)

- El password spraying requiere primero una lista de usuarios de dominio validos. Las fuentes principales son: SMB NULL session, LDAP anonymous bind, Kerbrute con wordlist, y credenciales ya obtenidas (LLMNR poisoning, cliente, etc.).
- Antes de rociar, es critico obtener la politica de contrasenas del dominio: umbral de bloqueo (lockout threshold), bad password timer y complejidad minima. Sin eso, se arriesga bloquear cuentas masivamente.
- Kerbrute usa Kerberos Pre-Auth para validar usuarios sin generar el Event ID 4625 (logon failure), haciendolo mas sigiloso. Sin embargo, los intentos fallidos de password spraying con Kerbrute SI cuentan para el lockout.
- Si no hay acceso interno (sin sesion nula, sin LDAP anonimo, sin credenciales), se recurre a OSINT externo: email harvesting y linkedin2username para construir la lista.

## Herramientas Clave

- **enum4linux**: Enumeracion de usuarios via SMB NULL session. Flag `-U` para listar usuarios.
- **rpcclient**: Cliente RPC para sesion nula SMB. Comando `enumdomusers` para listar usuarios del dominio.
- **CrackMapExec (CME)**: Enumeracion de usuarios via SMB (anonimo o con credenciales). Muestra `badpwdcount` y `baddpwdtime`, crucial para evitar lockouts.
- **ldapsearch**: Consultas LDAP manuales con filtros. Requiere especificar base DN y filtro de busqueda.
- **windapsearch**: Wrapper de Python sobre LDAP para enumerar usuarios de forma mas comoda. Soporta bind anonimo.
- **Kerbrute**: Validacion de usernames y password spraying via Kerberos Pre-Auth. Mas rapido y sigiloso que metodos SMB para enumeracion.
- **linkedin2username**: Genera listas de posibles usernames a partir del perfil de LinkedIn de una empresa (OSINT externo).

## Metodologia Paso a Paso

### Fase 1 - Determinar el vector de enumeracion disponible

Evalua que acceso tienes para elegir el metodo correcto:

1. **Sin credenciales**: Intenta SMB NULL session o LDAP anonymous bind contra el DC.
2. **Sin acceso a NULL/anonymous**: Usa Kerbrute con una wordlist de nombres probables (ej. `jsmith.txt`).
3. **Sin acceso de red interno en absoluto**: Recurre a OSINT (linkedin2username, email harvesting).
4. **Con credenciales validas**: Usa CrackMapExec autenticado para obtener la lista completa y el estado de badpwdcount.

### Fase 2 - Obtener la politica de contrasenas del dominio

Antes de cualquier spray, enumera la password policy. Con sesion nula, CME o credenciales es posible hacerlo. Esta informacion determina:
- Cuantos intentos puedes hacer por ciclo de spray.
- Cuanto tiempo esperar entre ciclos para que se reinicie el `badpwdcount`.

### Fase 3 - Construir y limpiar la lista de usuarios

Ejecuta el metodo elegido y filtra la salida para obtener un archivo de texto plano con un usuario por linea. Esta lista sera el input del spray.

### Fase 4 - Revisar el badpwdcount antes de atacar

Con CrackMapExec, inspecciona el campo `badpwdcount` de cada usuario. Elimina o excluye de la lista a cuentas cuyo contador este cerca del umbral de bloqueo para no tirarlas accidentalmente.

### Fase 5 - Documentar todo (obligatorio)

Registra: cuentas objetivo, DC utilizado, hora/fecha del spray, contrasenas intentadas. Es necesario para el reporte y para no repetir esfuerzos.

## Cheat Sheet de Comandos

### SMB NULL Session con enum4linux

```bash
# -U: enumera usuarios del dominio via sesion nula SMB
# La salida se filtra con grep y cut para obtener solo los nombres de usuario
enum4linux -U <DC_IP> | grep "user:" | cut -f2 -d"[" | cut -f1 -d"]"
```

### SMB NULL Session con rpcclient

```bash
# -U "": usuario en blanco para sesion nula
# -N: sin contrasena (NULL session)
rpcclient -U "" -N <DC_IP>
```

```
# Dentro de la sesion interactiva de rpcclient:
# enumdomusers lista todos los usuarios del dominio con su RID
enumdomusers
```

### Enumeracion anonima SMB con CrackMapExec (sin credenciales)

```bash
# --users: enumera usuarios del dominio via SMB
# Muestra badpwdcount y baddpwdtime por usuario, util para evitar lockouts
crackmapexec smb <DC_IP> --users
```

### Enumeracion SMB con CrackMapExec (con credenciales)

```bash
# -u: usuario valido del dominio
# -p: contrasena del usuario
# --users: lista todos los usuarios del dominio autenticado
sudo crackmapexec smb <DC_IP> -u <USER> -p <PASSWORD> --users
```

### LDAP Anonymous Bind con ldapsearch

```bash
# -h: host (DC)
# -x: autenticacion simple (sin SASL), necesario para bind anonimo
# -b: base DN del dominio (ej. DC=DOMAIN,DC=LOCAL)
# -s sub: alcance de busqueda subarbol completo
# Filtro (&(objectclass=user)): trae todos los objetos de tipo usuario
# grep sAMAccountName + cut: extrae solo los nombres de cuenta
ldapsearch -h <DC_IP> -x -b "DC=<DOMAIN>,DC=<TLD>" -s sub "(&(objectclass=user))" | grep sAMAccountName: | cut -f2 -d" "
```

### LDAP Anonymous Bind con windapsearch

```bash
# --dc-ip: IP del controlador de dominio
# -u "": usuario en blanco para bind anonimo
# -U: recuperar solo usuarios
./windapsearch.py --dc-ip <DC_IP> -u "" -U
```

### Enumeracion de usuarios con Kerbrute (sin credenciales)

```bash
# userenum: modo de enumeracion de usuarios
# -d: dominio objetivo
# --dc: IP del controlador de dominio
# /path/to/wordlist: lista de posibles nombres de usuario (ej. jsmith.txt)
kerbrute userenum -d domain --dc <DC-IP> users.txt 2>&1 | grep "VALID USERNAME" | awk '{print $NF}' | awk -F'@' '{print $1}' | tee users_valid.txt
```

### Redirigir salida de usuarios a un archivo para usar en spray

```bash
# Ejemplo con enum4linux: guarda la lista limpia de usuarios en un archivo
enum4linux -U <DC_IP> | grep "user:" | cut -f2 -d"[" | cut -f1 -d"]" > users.txt

# Ejemplo con CME: extrae solo los nombres de usuario de la salida
crackmapexec smb <DC_IP> --users | grep -oP '(?<=\\)[^\s]+' > users.txt
```

## "Gotchas" y Troubleshooting

- **badpwdcount se mantiene por DC**: En entornos multi-DC, cada controlador lleva su propio contador. Para el total real de intentos fallidos de una cuenta, hay que consultar todos los DCs o el DC con el rol FSMO de PDC Emulator.
- **Kerbrute en enumeracion NO genera Event ID 4625** (logon failure), pero SI genera Event ID 4768 (TGT request). Si el Kerberos event logging esta habilitado via GPO, los defensores pueden detectar un volumen anomalo de 4768.
- **Kerbrute en password spraying SI cuenta para el lockout**: La sigilosidad de Kerbrute aplica solo para la enumeracion de usernames. En cuanto cambias a spraying, los intentos fallidos de pre-auth cuentan igual que un logon failure normal.
- **Cuenta SYSTEM = cuenta de dominio**: Si tienes ejecucion como SYSTEM en un host Windows unido al dominio, puedes consultar AD directamente porque el objeto de equipo actua como cuenta de usuario de dominio.
- **Si no se conoce la password policy**: Contacta al cliente. Si no la proporcionan y el spray es necesario, ejecuta un solo intento cada pocas horas como ultimo recurso.
- **Wordlist recomendada para Kerbrute**: `jsmith.txt` del repositorio `statistically-likely-usernames` en GitHub (48,705 nombres en formato flast). Es el punto de partida estandar.
- **Prerequisito para ldapsearch**: Necesitas conocer el base DN exacto del dominio en formato `DC=DOMAIN,DC=TLD`. Se puede obtener del campo `defaultNamingContext` del Root DSE.
- **windapsearch vs ldapsearch**: windapsearch es mas comodo (automatiza la deteccion del naming context), pero ldapsearch con filtros manuales da mas control. Aprender los filtros LDAP es recomendable para adaptarse.
- **Recoleccion OSINT como ultimo recurso**: linkedin2username no garantiza que los usuarios existan en AD. La lista resultante es una aproximacion basada en el formato de usuario de la empresa y debe validarse antes del spray.