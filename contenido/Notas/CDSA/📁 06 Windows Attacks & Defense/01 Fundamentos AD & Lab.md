---
tags:
  - activedirectory
  - fundamentos
---
## Conceptos Clave (TL;DR)

- **AD**: directorio jerárquico (basado en x.500 y LDAP) para gestión centralizada. Un compromiso de AD = acceso a todo (viola CIA).
- La mejor práctica base es el **Patch Management**. El módulo asume parches al día y se centra en misconfiguraciones y features abusables.
- Perspectiva de diseño: cualquier servicio que permita escalada directa o indirecta (DNS, PKI, SCCM) debe tratarse como si fuera un DC.

## Terminología

| Término | Definición |
|---|---|
| Domain / Tree / Forest | Dominio = objetos con la misma DB; Tree = dominios agrupados; Forest = varios trees (tope) |
| OU | Contenedor de usuarios, equipos y otras OUs |
| Domain Controller | Provee autenticación y autorización; tiene la máxima autoridad |
| NTDS.DIT | Archivo más crítico (en `%SystemRoot%\NTDS`): base de datos de AD |
| KDC | Servicio Kerberos en el DC: AS (authentication server) + TGS (ticket-granting server) |
| TGT / TGS | TGT = prueba de identidad validada por el KDC; TGS = ticket por servicio |
| KRBTGT | Primera cuenta del dominio (deshabilitada); su hash firma todos los tickets |
| Grupos privilegiados | Domain Admins, Administrators, Enterprise Admins (todo el forest), Account Operators |

- Un usuario de dominio sin privilegios puede enumerar casi todo (usuarios, equipos, grupos, GPOs, delegación, trusts, ACLs).
- Logon types: todos salvo el **tipo 3 (Network)** dejan credenciales en el sistema destino.

## Limitaciones de AD (superficie de ataque)

- **Complejidad**: grupos anidados (muchos entornos tienen a todo Domain User como miembro indirecto de Domain Admins).
- **Diseño**: GPOs en **SYSVOL** se bajan por SMB cada 90 minutos; SMB permite ejecución de código, así que con credenciales válidas se ejecuta código en los DCs.
- **Legacy**: Windows no es seguro por defecto. Trae **NetBIOS** y **LLMNR** habilitados, que difunden credenciales en la red (capturables con Responder).

## Puertos importantes

| Puerto | Servicio |
|---|---|
| 53 | DNS |
| 88 | Kerberos |
| 135 | WMI / RPC |
| 137-139, 445 | SMB |
| 389, 636 | LDAP / LDAPS |
| 3389 | RDP |
| 5985, 5986 | WinRM (PowerShell Remoting) |

## Lab (entorno del módulo)

| Host | IP |
|---|---|
| DC1 | 172.16.18.3 |
| DC2 | 172.16.18.4 |
| Server01 | 172.16.18.10 |
| PKI | 172.16.18.15 |
| WS001 | DHCP o 172.16.18.25 |
| Kali | DHCP o 172.16.18.20 |

- Foothold asumido: usuario **bob** / `Slavi123` (usuario de dominio sin privilegios) en WS001.

```bash
# RDP a WS001 como bob
xfreerdp /u:eagle\\bob /p:Slavi123 /v:<TARGET_IP> /dynamic-resolution

# SSH / RDP a Kali
ssh kali@<TARGET_IP>
xfreerdp /v:<TARGET_IP> /u:kali /p:kali /dynamic-resolution

# Transferir archivos por SMB
smbclient \\\\<TARGET_IP>\\Share -U eagle/administrator%Slavi123
```
