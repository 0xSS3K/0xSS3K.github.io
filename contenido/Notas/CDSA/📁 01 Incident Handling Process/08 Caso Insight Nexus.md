---
tags:
  - incidenthandling
  - casopractico
  - wazuh
  - sysmon
---
## Conceptos Clave (TL;DR)

- Dos threat actors simultáneos. **Crimson Fox** (APT, posible respaldo estatal): default creds en ManageEngine -> C2 -> Domain Admin -> RDP -> exfiltración -> spyware por GPO. **Silent Jackal** (poco hábil): upload en un portal PHP que dejó `checkme.txt` ("SilentJackal was here").
- El actor ruidoso (`checkme.txt`) destapó al grave. Fallaron la correlación de alertas y hubo **alert fatigue**.
- Entorno: Wazuh SIEM (Sysmon, Security, web y firewall), TheHive + Cortex, firewall sin threat intel, IDS con muchos FPs.

## Timeline del ataque

| Fecha (UTC) | Host | Evento | Evidencia |
|---|---|---|---|
| 2025-10-01 03:12:02 | manage.insightnexus.com | Login `admin/admin` en ManageEngine ADManager Plus | Logon audit report de la app |
| 2025-10-01 03:18:32 | manage | RCE Java -> C2 HTTPS a `103.112.60.117:443` | Sysmon 3, `java.exe` |
| 2025-10-02 04:02:11 | manage | Enumeración de usuarios y equipos; crea un Domain Admin | LDAP / AD |
| 2025-10-04 02:03:12 | DEV-021 | RDP desde `103.112.60.117` como `insight\svc_deployer` | 4624, LogonType 10 |
| posterior | FS01 | Acceso a `\\fs01\projects` | 5140 |
| +1 semana | FS01 | Compresión y upload de `diagnostics_data.zip` por HTTPS | Logs del file server |
| 2025-10-04 02:10:45 | DEV-021 | PowerShell crea una GPO que instala `java-update.msi` (scheduled task con spyware) | Sysmon 11 + Sysmon 1 |

## Metodología Paso a Paso (respuesta)

1. **Correlación**: logins admin desde IPs extranjeras + `msiexec` en muchos hosts + enumeración LDAP y cambios de GPO + compresión y upload en el file server + HTTPS saliente a una IP inusual.
2. **Case en TheHive** con todas las alertas vinculadas y roles: Triage, Forensics Lead, Containment Lead, Communications Lead. Prioridad Critical por exfiltración confirmada.
3. **Contención de red**: bloquear la IP del C2 en el perímetro y en los host firewalls; firma IDS para esa IP.
4. **Credenciales**: deshabilitar el admin de ManageEngine, rotar las cuentas privilegiadas y de servicio, consola solo interna, forzar cambio de passwords y revocar sesiones.
5. **Aislamiento**: aislar manage, DEV-021 y los hosts con el MSI, preservándolos para forense. Suspender las tasks y los despliegues por GPO.
6. **Forense**: RAM, procesos, registry hives, imágenes de disco, audit logs de la app y access logs web. Preservar `java-update.msi`, `diagnostics_data.zip` y las webshells.

## Mapeo MITRE

| Fase | Técnica |
|---|---|
| Recon | `T1595` Active Scanning |
| Initial Access | `T1078.004` Valid Accounts (default creds), `T1190` Exploit Public-Facing App |
| Exploitation | `T1505` Server Software Component (webshell) |
| Persistence | `T1547`, `T1543`, `T1069` (tasks, services, MSI vía GPO) |
| C2 | `T1071.001` Web Protocols |
| Exfiltration | `T1560` Archive Collected Data, `T1041` Exfil over C2 |

## Cheat Sheet de Comandos

```text
# Evidencias clave en logs
Sysmon 3  -> Image: C:\ManageEngine\jre\bin\java.exe  DestinationIp: 103.112.60.117  DestinationPort: 443
4624      -> Logon Type: 10  Source Network Address: <IP pública>   (RDP desde internet)
5140      -> A network share object was accessed
Sysmon 11 -> TargetFilename: C:\Windows\Temp\java-update.msi
Sysmon 1  -> CommandLine: msiexec /i C:\Windows\Temp\java-update.msi /quiet
4688      -> Process creation (ver ParentProcessName de la tool de dumping)
7045/4697 -> Servicio instalado (campo ImagePath = persistencia)
```

```yaml
# Sigma: RDP exitoso desde una IP pública
title: External Remote RDP Logon from Public IP
logsource:
    product: windows
    service: security
detection:
    selection:
        EventID: 4624
        LogonType: 10
    filter_main_local_ranges:
        IpAddress|cidr:
            - '::1/128'
            - '10.0.0.0/8'
            - '127.0.0.0/8'
            - '172.16.0.0/12'
            - '192.168.0.0/16'
            - '169.254.0.0/16'
            - 'fc00::/7'
            - 'fe80::/10'
    filter_main_empty:
        IpAddress: '-'
    condition: selection and not 1 of filter_main_*
level: medium
```

## "Gotchas" y Troubleshooting

- Las credenciales por defecto en apps expuestas siguen siendo uno de los fallos más graves.
- Puede haber varios actores a la vez: el ruidoso hace que se subestime al grave.
- Borrar el marker file no elimina la persistencia. Después del incidente hay que buscar tasks, servicios y GPOs.
- Los logons de la app web no llegaban al SIEM, lo que dejó un detection gap.
