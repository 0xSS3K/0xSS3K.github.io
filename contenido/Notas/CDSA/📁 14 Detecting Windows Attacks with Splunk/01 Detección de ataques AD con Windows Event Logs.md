---
tags:
  - splunk
  - spl
  - activedirectory
  - detection
  - eventlogs
---
## Conceptos Clave (TL;DR)

- Detección de ataques AD con Splunk sobre Security, Sysmon y PowerShell logs (+ SilkETW para ETW/LDAP).
- Event IDs clave: 4624 (logon), 4625 (fallo), 4648 (explicit creds), 4662 (acceso a objeto AD), 4672 (special privs), 4720 (user creado), 4742 (computer modificado), 4768 (TGT), 4769 (TGS), 4770 (ticket renovado), 4104 (PowerShell script block).

## Cheat Sheet de Comandos

### Recon de usuarios/dominio (Sysmon 1)
```spl
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" EventID=1
| search process_name IN (arp.exe,ipconfig.exe,net.exe,net1.exe,nltest.exe,ping.exe,systeminfo.exe,whoami.exe) OR (process_name IN (cmd.exe,powershell.exe) AND process IN (*net*,*whoami*,*nltest*,...))
| stats values(process) as process, min(_time) as _time by parent_process, parent_process_id, dest, user
| where mvcount(process) > 3
```
- SilkETW/LDAP: `SearchFilter="*(samAccountType=805306368)*"` indica enumeración de usuarios.

### Password Spraying (4625)
```spl
index=main source="WinEventLog:Security" EventCode=4625
| bin span=15m _time
| stats values(user) as Users, dc(user) as dc_user by src, Source_Network_Address, dest, EventCode, Failure_Reason
```
- Muchos usuarios distintos fallando desde un mismo origen en poca ventana.

### Responder (LLMNR/NBT-NS/mDNS poisoning)
- LLMNR UDP 5355, NBT-NS UDP 137. Detección: honeypot (resolver un host inexistente; si resuelve, hay poisoning). Loguear con `New-EventLog`/`Write-EventLog` (ej. source `LLMNRDetection`).
```spl
index=main SourceName=LLMNRDetection
```

### Kerberoasting / AS-REProasting
```spl
# Kerberoasting: TGS RC4 para un servicio + logon explicito
index=main EventCode=4648 OR (EventCode=4769 AND service_name=iis_svc)
| transaction username keepevicted=true maxspan=5s endswith=(EventCode=4648) startswith=(EventCode=4769)
| where closed_txn=0 AND EventCode=4769

# AS-REProasting: TGT sin preauth (4768 Pre_Authentication_Type=0)
index=main source="WinEventLog:Security" EventCode=4768 Pre_Authentication_Type=0
| rex field=src_ip "(\:\:ffff\:)?(?<src_ip>[0-9\.]+)"
| table _time, src_ip, user, Ticket_Encryption_Type
```
- SilkETW/LDAP de kerberoasting: filtro `(&(samAccountType=805306368)(servicePrincipalName=*))`. AS-REP: `userAccountControl:1.2.840.113556.1.4.803:=4194304`.

### Pass-the-Hash
```spl
index=main source="WinEventLog:Security" EventCode=4624 Logon_Type=9 Logon_Process=seclogo
| table _time, ComputerName, user, Network_Account_Domain, Network_Account_Name
```
- Correlacionar con Sysmon 10 (acceso a lsass.exe, excluyendo MsMpEng.exe).

### Pass-the-Ticket / Overpass-the-Hash
```spl
# PtT: TGS (4769) sin un TGT (4768) previo del mismo usuario+IP
index=main source="WinEventLog:Security" user!=*$ EventCode IN (4768,4769,4770)
| transaction username, src_ip_4 maxspan=10h keepevicted=true startswith=(EventCode=4768)
| where closed_txn=0

# OPtH: conexion a puerto 88 (Kerberos) desde un proceso que no es lsass.exe
index=main source="XmlWinEventLog:Microsoft-Windows-Sysmon/Operational" (EventCode=3 dest_port=88 Image!=*lsass.exe) OR EventCode=1
| eventstats values(process) as process by process_id
| where EventCode=3
```

### Golden / Silver Tickets
- Misma técnica que PtT (TGS sin TGT). Además: baseline de cuentas (4720 -> `outputlookup users.csv`) y comparar logons 4624/4672 de cuentas que no existen en el baseline.

### Delegación (Unconstrained / Constrained)
```spl
# PowerShell 4104 configurando delegacion
index=main source="WinEventLog:Microsoft-Windows-PowerShell/Operational" EventCode=4104 Message="*TrustedForDelegation*" OR Message="*userAccountControl:1.2.840.113556.1.4.803:=524288*"
index=main EventCode=4104 Message="*msDS-AllowedToDelegateTo*"   # constrained
```

### DCSync / DCShadow
```spl
# DCSync: 4662 con el derecho de replicacion
index=main EventCode=4662 Message="*Replicating Directory Changes*"
| table _time, user, object_file_name, Object_Server, property
# DCShadow: 4742 registrando un SPN GC/ en un computer
index=main EventCode=4742
| rex field=Message "(?P<gcspn>GC\/[a-zA-Z0-9\.\-\/]+)"
| search gcspn=*
```

## "Gotchas" y Troubleshooting

- 4662 (DCSync) requiere auditar el acceso a objetos de AD; la property clave es DS-Replication-Get-Changes-All.
- Filtrar las cuentas de máquina con `user!=*$`.
- Para golden ticket, rotar krbtgt dos veces; un TGS sin TGT previo es el indicador en logs.
