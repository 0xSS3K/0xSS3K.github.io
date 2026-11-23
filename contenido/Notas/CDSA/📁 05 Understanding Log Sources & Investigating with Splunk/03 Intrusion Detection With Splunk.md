---
tags:
  - splunk
  - spl
  - sysmon
  - dcsync
  - lsass
---
## Conceptos Clave (TL;DR)

- Dataset de más de 500.000 eventos en `index="main"` con varias infecciones.
- **Las búsquedas dirigidas son más rápidas**: buscar en un campo concreto (`ComputerName="*uniwaldo.local"`) en lugar de usar wildcards en todo el evento (`*uniwaldo.local*`).
- Hallazgos del módulo:
  - `notepad.exe` -> `powershell.exe` descargando desde `10.0.0.229` (un Linux comprometido usado como pivot).
  - DCSync del usuario Waldo.
  - Dump de LSASS desde `notepad.exe` con un call stack `UNKNOWN` (shellcode).
- Alertas vs hunting: las alertas tienen que ser robustas, con pocos FPs y difíciles de evadir.

## Sysmon Event IDs (para hunting)

| ID | Uso |
|---|---|
| 1 | Process creation: parent-child anómalos |
| 2 | Cambio del creation time de un archivo (timestomping) |
| 3 | Network connection (mucho ruido) |
| 4 | Cambio de estado del servicio Sysmon |
| 5 | Process terminated (procesos sacrificables de Cobalt Strike, ej. werfault) |
| 6 | Driver loaded (BYOD, bring your own driver) |
| 7 | Image loaded (DLL hijacking) |
| 8 | CreateRemoteThread (inyección) |
| 10 | ProcessAccess (inyección, dump de memoria) |
| 11 | FileCreate (origen de los archivos) |
| 12 / 13 | Registry create-delete / value set |
| 15 | FileCreateStreamHash (Mark of the Web) |
| 16 | Cambio de la configuración de Sysmon (tampering) |
| 17 / 18 | Pipe created / connected (PsExec, SMB lateral, IPC) |
| 22 | DNS query (beacons) |
| 23 | FileDelete (limpieza, ransomware) |
| 25 | ProcessTampering (herpaderping, hollowing) |

## Metodología Paso a Paso

### Fase 1 - Reconocer los datos
```text
index="main" earliest=0
index="main" | stats count by sourcetype
index="main" sourcetype="WinEventLog:Sysmon" | stats count by EventCode
```

### Fase 2 - Parent-child anómalos
```text
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | stats count by ParentImage, Image
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 (Image="*cmd.exe" OR Image="*powershell.exe") | stats count by ParentImage, Image
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 (Image="*cmd.exe" OR Image="*powershell.exe") ParentImage="C:\\Windows\\System32\\notepad.exe"
```

### Fase 3 - Pivotar sobre la IP sospechosa
```text
index="main" 10.0.0.229 | stats count by sourcetype
index="main" 10.0.0.229 sourcetype="linux:syslog"
index="main" 10.0.0.229 sourcetype="WinEventLog:sysmon" | stats count by CommandLine
index="main" 10.0.0.229 sourcetype="WinEventLog:sysmon" | stats count by CommandLine, host
```

### Fase 4 - Confirmar el DCSync (4662)
```text
index="main" EventCode=4662 Access_Mask=0x100 Account_Name!=*$
```
- **4662**: acceso a un objeto de AD. Viene deshabilitado por defecto y hay que habilitarlo en el DC.
- `Access_Mask=0x100`: Control Access, necesario para DCSync.
- `Account_Name!=*$`: el DCSync legítimo lo hacen cuentas de máquina o SYSTEM, no usuarios.
- En `Properties`, el GUID `1131f6ad-9c07-11d1-f79f-00c04fc2dcd2` corresponde a **DS-Replication-Get-Changes-All**, que replica secretos.
- Si se confirma: compromiso total del dominio. Rotar `krbtgt` dos veces por la posibilidad de un golden ticket.

### Fase 5 - Dump de LSASS (Sysmon 10)
```text
index="main" EventCode=10 lsass | stats count by SourceImage
index="main" EventCode=10 lsass SourceImage="C:\\Windows\\System32\\notepad.exe"
```
- Lo frecuente suele ser lo normal: investigar los `SourceImage` raros (notepad, rundll32).
- `CallTrace` con **UNKNOWN** indica una llamada desde memoria **unbacked** (que no corresponde a ningún archivo en disco), típica de shellcode. Los FPs son procesos con JIT.

### Fase 6 - Construir la alerta (CallTrace UNKNOWN)
```text
index="main" CallTrace="*UNKNOWN*" | stats count by EventCode
index="main" CallTrace="*UNKNOWN*" | stats count by SourceImage
index="main" CallTrace="*UNKNOWN*" | where SourceImage!=TargetImage | stats count by SourceImage
index="main" CallTrace="*UNKNOWN*" SourceImage!="*Microsoft.NET*" CallTrace!=*ni.dll* CallTrace!=*clr.dll* | where SourceImage!=TargetImage | stats count by SourceImage
index="main" CallTrace="*UNKNOWN*" SourceImage!="*Microsoft.NET*" CallTrace!=*ni.dll* CallTrace!=*clr.dll* CallTrace!=*wow64* | where SourceImage!=TargetImage | stats count by SourceImage
index="main" CallTrace="*UNKNOWN*" SourceImage!="*Microsoft.NET*" CallTrace!=*ni.dll* CallTrace!=*clr.dll* CallTrace!=*wow64* SourceImage!="C:\\Windows\\Explorer.EXE" | where SourceImage!=TargetImage | stats count by SourceImage, TargetImage, CallTrace
```
- Exclusiones y su motivo:
  - Accesos de un proceso a sí mismo.
  - .NET/JIT (`Microsoft.NET`, `ni.dll`, `clr.dll`); Squirrel y Electron también usan JIT.
  - `wow64` (regiones unbacked por Heaven's Gate).
  - `Explorer.exe` (hace de todo).

## Cheat Sheet de Comandos

```text
# Búsqueda dirigida por campo (más rápida que un wildcard en todo el evento)
index="main" ComputerName="*uniwaldo.local"

# Carga de clr.dll en procesos no .NET (execute-assembly)
index="main" EventCode=7 ImageLoaded="*clr.dll" | stats count by Image

# Conexiones hacia o desde una IP (C2) y sus puertos
index="main" EventCode=3 DestinationIp="10.0.0.*" | stats count by SourceIp, DestinationIp, DestinationPort, Image

# Otro proceso que accedió a LSASS (comsvcs.dll MiniDump usa rundll32)
index="main" EventCode=10 TargetImage="*lsass.exe" | stats count by SourceImage, CallTrace
index="main" EventCode=1 CommandLine="*comsvcs*" | table _time, ComputerName, Image, CommandLine
```

## "Gotchas" y Troubleshooting

- La alerta de CallTrace se puede evadir cargando una DLL con "ni" en el nombre. Hay que pensar cómo la evadiría un atacante.
- 4662 solo aparece si la auditoría de objetos de AD está habilitada en el DC.
- Un Linux en una red Windows sirviendo binarios a PowerShell indica que el Linux también está comprometido.
