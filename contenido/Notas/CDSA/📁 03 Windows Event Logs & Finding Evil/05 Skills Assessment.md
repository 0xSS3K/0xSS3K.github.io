---
tags:
  - sysmon
  - eventlogs
  - skillsassessment
---
## Conceptos Clave (TL;DR)

- Analizar los `.evtx` en `C:\Logs\*` (DLLHijack, PowershellExec, Dump, StrangePPID) aplicando las detecciones del módulo.

## Metodología Paso a Paso

| Carpeta | Qué buscar | Evento |
|---|---|---|
| `C:\Logs\DLLHijack` | Proceso que carga una DLL no firmada o desde una ruta no estándar | Sysmon 7 (`Signed: false`, `ImageLoaded` fuera de System32) |
| `C:\Logs\PowershellExec` | Proceso no .NET que carga `clr.dll`/`clrjit.dll` (unmanaged PowerShell) y quién lo inyectó | Sysmon 7 + Sysmon 8 (CreateRemoteThread) o 10 (`SourceImage`) |
| `C:\Logs\Dump` | Proceso que accede a `lsass.exe`; después, si hubo un logon sospechoso | Sysmon 10 (`TargetImage` lsass) + Security 4624 posteriores |
| `C:\Logs\StrangePPID` | Proceso con un parent-child anómalo usado para ejecutar código temporalmente | Sysmon 1 (`ParentImage` vs `Image`) |

## Cheat Sheet de Comandos

```powershell
# Sysmon 7 con DLLs no firmadas
Get-WinEvent -Path C:\Logs\DLLHijack\*.evtx -FilterXPath "*[System[EventID=7]] and *[EventData[Data[@Name='Signed']='false']]" | Format-List TimeCreated,Message

# Carga de clr.dll o clrjit.dll
Get-WinEvent -Path C:\Logs\PowershellExec\*.evtx -FilterXPath "*[System[EventID=7]]" | Where-Object {$_.Message -match 'clr(jit)?\.dll'} | Format-List TimeCreated,Message

# Inyección: CreateRemoteThread (8) o ProcessAccess (10)
Get-WinEvent -Path C:\Logs\PowershellExec\*.evtx -FilterXPath "*[System[EventID=8 or EventID=10]]" | Format-List TimeCreated,Message

# Acceso a LSASS
Get-WinEvent -Path C:\Logs\Dump\*.evtx -FilterXPath "*[System[EventID=10]]" | Where-Object {$_.Message -like "*lsass.exe*"} | Format-List TimeCreated,Message

# Árbol de procesos (Sysmon 1): parent e hijo
Get-WinEvent -Path C:\Logs\StrangePPID\*.evtx -FilterXPath "*[System[EventID=1]]" | ForEach-Object {
  $x=[xml]$_.ToXml(); $d=$x.Event.EventData.Data
  [pscustomobject]@{Time=$_.TimeCreated; Parent=($d|?{$_.Name -eq 'ParentImage'}).'#text'; Image=($d|?{$_.Name -eq 'Image'}).'#text'; Cmd=($d|?{$_.Name -eq 'CommandLine'}).'#text'}
} | Format-Table -AutoSize
```

## "Gotchas" y Troubleshooting

- Si `-Path` con wildcard falla, recorrer los archivos con `Get-ChildItem ... | ForEach-Object { Get-WinEvent -Path $_.FullName }`.
- También se pueden abrir los `.evtx` directamente en Event Viewer (Open Saved Log) y usar Filter/Find.
