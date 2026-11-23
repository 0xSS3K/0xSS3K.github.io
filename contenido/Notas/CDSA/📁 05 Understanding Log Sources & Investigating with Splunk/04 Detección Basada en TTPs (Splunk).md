---
tags:
  - splunk
  - spl
  - ttps
  - psexec
  - detection
---
## Conceptos Clave (TL;DR)

- Hay dos enfoques para construir búsquedas: **TTPs conocidas** ("spot the known") y **analytics/anomalías** ("spot the unusual").
- En ambos hay que conocer el entorno y ajustar los umbrales para equilibrar la detección con los FPs.
- Basarse solo en TTPs no alcanza, porque los atacantes cambian sus técnicas.

## PsExec

- MITRE: `T1569.002` Service Execution, `T1021.002` SMB/Admin Shares, `T1570` Lateral Tool Transfer.
- Funcionamiento: copia un ejecutable de servicio a `ADMIN$`, lo arranca con la API del Service Control Manager y se comunica por **named pipes**. Puede ejecutar como `NT AUTHORITY\SYSTEM`.
- Rastros: **Sysmon 13** (`services.exe` escribe el ImagePath del servicio), **Sysmon 11** (System crea el exe) y **Sysmon 17/18** (pipes).

## Cheat Sheet de Comandos

```text
# 1. Recon con binarios nativos
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 Image=*\\ipconfig.exe OR Image=*\\net.exe OR Image=*\\whoami.exe OR Image=*\\netstat.exe OR Image=*\\nbtstat.exe OR Image=*\\hostname.exe OR Image=*\\tasklist.exe | stats count by Image,CommandLine | sort - count

# 2. Payloads en dominios whitelisted (githubusercontent)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=22 QueryName="*github*" | stats count by Image, QueryName

# 3a. PsExec: services.exe escribiendo el ImagePath de un servicio (Sysmon 13)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=13 Image="C:\\Windows\\system32\\services.exe" TargetObject="HKLM\\System\\CurrentControlSet\\Services\\*\\ImagePath" | rex field=Details "(?<reg_file_name>[^\\\]+)$" | eval reg_file_name = lower(reg_file_name), file_name = if(isnull(file_name),reg_file_name,lower(file_name)) | stats values(Image) AS Image, values(Details) AS RegistryDetails, values(_time) AS EventTimes, count by file_name, ComputerName

# 3b. PsExec: archivos creados por System (Sysmon 11)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=11 Image=System | stats count by TargetFilename

# 3c. PsExec: pipes conectados por System (Sysmon 18)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=18 Image=System | stats count by PipeName

# 4. Archivos comprimidos (transferencia de tools o exfiltración)
index="main" EventCode=11 (TargetFilename="*.zip" OR TargetFilename="*.rar" OR TargetFilename="*.7z") | stats count by ComputerName, User, TargetFilename | sort - count

# 5. Descargas con PowerShell o Edge (Zone.Identifier = ADS de Mark of the Web)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=11 Image="*powershell.exe*" | stats count by Image, TargetFilename | sort + count
index="main" sourcetype="WinEventLog:Sysmon" EventCode=11 Image="*msedge.exe" TargetFilename=*"Zone.Identifier" | stats count by TargetFilename | sort + count

# 6. Ejecución desde Downloads
index="main" EventCode=1 | regex Image="C:\\\\Users\\\\.*\\\\Downloads\\\\.*" | stats count by Image

# 7. EXE o DLL creados fuera de Windows
index="main" EventCode=11 (TargetFilename="*.exe" OR TargetFilename="*.dll") TargetFilename!="*\\windows\\*" | stats count by User, TargetFilename | sort + count

# 8. Binarios mal escritos que imitan a PSEXESVC
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 (CommandLine="*psexe*.exe" NOT (CommandLine="*PSEXESVC.exe" OR CommandLine="*PsExec64.exe")) OR (ParentCommandLine="*psexe*.exe" NOT (ParentCommandLine="*PSEXESVC.exe" OR ParentCommandLine="*PsExec64.exe")) OR (ParentImage="*psexe*.exe" NOT (ParentImage="*PSEXESVC.exe" OR ParentImage="*PsExec64.exe")) OR (Image="*psexe*.exe" NOT (Image="*PSEXESVC.exe" OR Image="*PsExec64.exe")) | table Image, CommandLine, ParentImage, ParentCommandLine

# 9. Puertos no estándar
index="main" EventCode=3 NOT (DestinationPort=80 OR DestinationPort=443 OR DestinationPort=22 OR DestinationPort=21) | stats count by SourceIp, DestinationIp, DestinationPort | sort - count

# Password usada con PsExec (aparece en la línea de comandos: -p)
index="main" EventCode=1 (CommandLine="*psexec*" OR Image="*psexec*") | table _time, ComputerName, CommandLine
```

## "Gotchas" y Troubleshooting

- Revisar los resultados **menos frecuentes** (`sort + count`): ahí suele estar lo malicioso.
- Las búsquedas del módulo no están afinadas. En producción hay que ajustarlas al entorno.
