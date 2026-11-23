---
tags:
  - sysmon
  - dllhijacking
  - lsass
  - mimikatz
  - detection
---
## Conceptos Clave (TL;DR)

- **Sysmon** (System Monitor): servicio y driver que registra en el Event Log actividad que el log Security no registra (procesos, red, carga de DLLs, acceso a procesos...).
- Log: `Applications and Services Logs -> Microsoft -> Windows -> Sysmon -> Operational`.
- Se configura con un XML. Configs de referencia: **SwiftOnSecurity/sysmon-config** (la que usa el módulo) y **olafhartong/sysmon-modular**.
- Detecciones del módulo:
  - DLL hijacking -> **Sysmon 7** (Image Loaded).
  - Unmanaged PowerShell / C# injection -> **Sysmon 7** con `clr.dll` y `clrjit.dll` en procesos que no son .NET.
  - Credential dumping -> **Sysmon 10** (ProcessAccess) con `TargetImage` = `lsass.exe`.

## Sysmon Event IDs principales

| ID | Evento |
|---|---|
| 1 | Process creation |
| 3 | Network connection |
| 7 | Image loaded (DLL) |
| 8 | CreateRemoteThread |
| 10 | ProcessAccess |
| 11 | FileCreate |
| 12 / 13 / 14 | Registry create-delete / value set / rename |
| 22 | DNS query |

## Herramientas Clave

| Herramienta | Propósito |
|---|---|
| Sysmon | Telemetría detallada de endpoint |
| Process Hacker | Ver árbol de procesos, módulos cargados, procesos .NET (managed, resaltados en verde) |
| Mimikatz | Emular credential dumping (`sekurlsa::logonpasswords`) |
| PSInject | Emular unmanaged PowerShell injection |
| Reflective DLL (Stephen Fewer) | Emular DLL hijacking |

## Metodología Paso a Paso

### Detección 1 - DLL Hijacking (Sysmon 7)
1. En `sysmonconfig-export.xml`, en la sección ImageLoad cambiar `onmatch="include"` por `onmatch="exclude"` para no excluir nada, y aplicar la config.
2. Ataque del ejemplo: renombrar `reflective_dll.x64.dll` a `WININET.dll`, copiar `calc.exe` desde System32 junto a esa DLL en una carpeta escribible (Desktop) y ejecutar `calc.exe`. Aparece un MessageBox en lugar de la calculadora.
3. Filtrar el log por Event ID 7 y buscar (Find) `calc.exe`.
4. IOCs:
   - `calc.exe` ejecutándose fuera de System32 o SysWOW64.
   - `WININET.dll` cargada fuera de System32 por `calc.exe`.
   - La DLL legítima está firmada por Microsoft; la maliciosa **no está firmada** (campos `Signed` y `Signature`).

### Detección 2 - Unmanaged PowerShell / C# injection (Sysmon 7)
- C# es código managed: lo ejecuta el **CLR** (Common Language Runtime). Un proceso managed carga `clr.dll` y `clrjit.dll`.
- Si esas DLLs aparecen en procesos que normalmente no son .NET (ej. `spoolsv.exe`), indica **execute-assembly** o **unmanaged PowerShell injection**.
- En Process Hacker, el proceso inyectado pasa de unmanaged a managed (verde) y en Modules aparecen las DLLs del runtime.

### Detección 3 - Credential dumping de LSASS (Sysmon 10)
- Mimikatz necesita `privilege::debug` (**SeDebugPrivilege**) y luego `sekurlsa::logonpasswords` lee la memoria de LSASS.
- IOCs en Sysmon 10:
  - `TargetImage: C:\Windows\system32\lsass.exe`.
  - `SourceImage` es un binario raro desde una ruta extraña (ej. `C:\Users\...\Downloads\AgentEXE.exe`).
  - `SourceUser` distinto de `TargetUser` (ej. waldo -> SYSTEM).
  - Solicitud de SeDebugPrivilege.

## Cheat Sheet de Comandos

```cmd
:: Instalar Sysmon con hashes MD5, SHA256 e IMPHASH, logueando la carga de módulos (-l) y las conexiones de red (-n)
sysmon.exe -i -accepteula -h md5,sha256,imphash -l -n

:: Aplicar o actualizar una config
sysmon.exe -c sysmonconfig-export.xml
```

```powershell
# Emular unmanaged PowerShell injection en otro proceso (ej. PID de spoolsv.exe)
powershell -ep bypass
Import-Module .\Invoke-PSInject.ps1
Invoke-PSInject -ProcId <PID_spoolsv> -PoshCode "V3JpdGUtSG9zdCAiSGVsbG8sIEd1cnU5OSEi"
```

```cmd
:: Emular credential dumping
mimikatz.exe
privilege::debug
sekurlsa::logonpasswords
```

## "Gotchas" y Troubleshooting

- La config por defecto de SwiftOnSecurity **no registra todos los ImageLoad**: hay que cambiar include por exclude para ver los Event ID 7.
- No alertar por cualquier `WININET.dll` fuera de System32, porque algunas apps traen su propia versión. Con `calc.exe` sí es seguro, porque el nombre de la DLL no se puede cambiar.
- Hay procesos legítimos que acceden a LSASS (AV, EDR, procesos de autenticación). Filtrar por `SourceImage` y por ruta.
- El hash de la DLL maliciosa aparece en el campo `Hashes` del evento 7 si Sysmon se instaló con `-h sha256`.
