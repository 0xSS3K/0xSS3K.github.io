---
tags:
  - etw
  - silketw
  - windows
  - detection
---
## Conceptos Clave (TL;DR)

- **ETW**: mecanismo de tracing de alto rendimiento implementado en el kernel, con eventos de user-mode y kernel-mode. Da telemetría que Sysmon no captura.
- Modelo **publish-subscribe**: Controllers -> Providers -> Consumers, organizados en Channels y guardados en ETL files.
- Windows 10 trae más de 1.000 providers. Muchos vienen deshabilitados por defecto por su volumen.
- El Event Log solo puede consumir los eventos de providers que tienen una propiedad **Channel**.
- Detecciones del módulo:
  - **PPID spoofing**: Sysmon 1 muestra un parent falso; `Microsoft-Windows-Kernel-Process` muestra el real.
  - **.NET assembly en memoria** (BYOL, execute-assembly): Sysmon 7 con `clr.dll` y `mscoree.dll`; `Microsoft-Windows-DotNETRuntime` da el detalle del assembly y sus métodos.

## Arquitectura

| Componente | Función |
|---|---|
| Controllers | Inician y detienen trace sessions, y habilitan providers (ej. `logman.exe`) |
| Providers | Generan eventos. Tipos: **MOF**, **WPP** (macros, kernel), **Manifest-based** (XML, modernos), **TraceLogging** (API simplificada) |
| Consumers | Se suscriben y procesan los eventos (por defecto a un `.etl`, o vía API en tiempo real) |
| Channels | Contenedores lógicos para filtrar eventos |
| ETL files | Almacenamiento en disco para análisis offline y forense |

## Herramientas Clave

| Herramienta | Propósito |
|---|---|
| `logman.exe` | Listar sessions y providers |
| Performance Monitor | GUI para ver, modificar y crear trace sessions ("User Defined") |
| EtwExplorer | Ver la metadata de los providers |
| **SilkETW** / SilkService | Recolectar eventos de un provider a JSON, o ingresarlos al Event Viewer |
| Process Hacker | Ver el árbol parent-child |

## Providers útiles

| Provider | Detecta |
|---|---|
| Microsoft-Windows-Kernel-Process | Injection, hollowing, parent-child anómalos |
| Microsoft-Windows-Kernel-File | Acceso a archivos, ransomware, exfiltración |
| Microsoft-Windows-Kernel-Network | Exfiltración, C2 |
| Microsoft-Windows-Kernel-Registry | Persistencia en el registry |
| Microsoft-Windows-SMBClient / SMBServer | Lateral movement, exfiltración por SMB |
| Microsoft-Windows-DotNETRuntime | Carga de assemblies .NET maliciosos |
| Microsoft-Windows-PowerShell | Ejecución de PowerShell, script block logging |
| Microsoft-Windows-DNS-Client | DNS tunneling, C2 |
| OpenSSH | Brute force y logins SSH |
| Microsoft-Windows-VPN-Client | VPN sospechosas |
| WinRM | Ejecución remota, lateral movement |
| Microsoft-Windows-TerminalServices-LocalSessionManager | Sesiones RDP |
| Microsoft-Windows-CodeIntegrity | Drivers o código sin firma |
| Microsoft-Windows-Security-Mitigations | Bypass de mitigaciones |
| Microsoft-Antimalware-Service / -Protection | AV deshabilitado o evadido |
| **Microsoft-Windows-Threat-Intelligence** | Restringido: requiere un proceso **PPL** (Protected Process Light), que exige un driver ELAM firmado por Microsoft |

## Metodología Paso a Paso

### Detección 1 - Parent-child anómalo (PPID spoofing)
1. Conocer las relaciones normales (ej. `spoolsv.exe` no debería crear `cmd.exe` ni `whoami.exe`; `calc.exe` no crea `cmd.exe`).
2. Ataque: `psgetsystem` crea `cmd.exe` con `spoolsv.exe` como parent falso.
3. Sysmon 1 muestra `spoolsv.exe` como ParentImage (**engañado**).
4. SilkETW con `Microsoft-Windows-Kernel-Process` muestra que el creador real fue `powershell.exe`.

### Detección 2 - Carga maliciosa de assemblies .NET (BYOL)
- **LotL** (Living off the Land) usa herramientas nativas. **BYOL** (Bring Your Own Land, término de Mandiant) usa assemblies .NET propios ejecutados en memoria. Ej.: `execute-assembly` de Cobalt Strike, Seatbelt.
- Sysmon 7: carga de `clr.dll` y `mscoree.dll` en procesos inesperados. Genera mucho volumen y no dice qué assembly se cargó.
- SilkETW con `Microsoft-Windows-DotNETRuntime` y keywords `0x2038` da el nombre del assembly y de sus métodos (`ManagedInteropMethodName`, etc.).
  - `0x2038` = JitKeyword (métodos compilados en runtime) + InteropKeyword (managed llamando a código nativo) + LoaderKeyword (carga de assemblies) + NGenKeyword (imágenes precompiladas).

## Cheat Sheet de Comandos

```cmd
:: Listar trace sessions activas (-ets es obligatorio)
logman.exe query -ets

:: Ver detalle de una session y sus providers (GUID, Level, KeywordsAny)
logman.exe query "EventLog-System" -ets

:: Listar todos los providers / filtrar
logman.exe query providers
logman.exe query providers | findstr "Winlogon"
logman.exe query providers | findstr "Process"

:: Keywords, levels y procesos que usan un provider
logman.exe query providers Microsoft-Windows-Winlogon
```

```powershell
# PPID spoofing: crear cmd.exe con spoolsv.exe como parent falso
powershell -ep bypass
Import-Module .\psgetsys.ps1
[MyProcess]::CreateProcessFromParent(<PID_spoolsv>,"C:\Windows\System32\cmd.exe","")
```

```cmd
:: SilkETW: Kernel-Process a JSON (parent real)
SilkETW.exe -t user -pn Microsoft-Windows-Kernel-Process -ot file -p C:\windows\temp\etw.json

:: SilkETW: DotNETRuntime con keywords Jit, Interop, Loader y NGen
SilkETW.exe -t user -pn Microsoft-Windows-DotNETRuntime -uk 0x2038 -ot file -p C:\windows\temp\etw.json

:: Emular la carga de un assembly .NET
.\Seatbelt.exe TokenPrivileges
```

## "Gotchas" y Troubleshooting

- Sin `-ets`, logman no encuentra las Event Tracing Sessions.
- Sysmon 1 se puede engañar con PPID spoofing; ETW Kernel-Process no.
- En el `etw.json` de DotNETRuntime, buscar los campos `ManagedInteropMethodName` y `FullyQualifiedAssemblyName`.
