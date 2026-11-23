---
tags:
  - yara
  - threathunting
  - memory
  - etw
  - silketw
---
## Conceptos Clave (TL;DR)

- YARA se aplica sobre disco, procesos en ejecución, imágenes de memoria, datos de ETW (vía SilkETW) y datasets online (Unpac.Me).

## Cheat Sheet de Comandos

### Disco
```bash
# Linux
yara rules.yar /ruta/dir
# Windows (recursivo, -s muestra los strings que matchearon, ocultar errores)
yara64.exe -s C:\Rules\yara\regla.yar C:\Samples\ -r 2>nul
```

### Procesos en ejecución (Windows)
```powershell
# Escanear todos los procesos por PID
Get-Process | ForEach-Object { "PID "+$_.id; & "yara64.exe" "C:\Rules\yara\meterpreter_shellcode.yar" $_.id }
# Un PID concreto
yara64.exe C:\Rules\yara\meterpreter_shellcode.yar 9084 --print-strings
```

### Imágenes de memoria
```bash
# YARA directo sobre el dump
yara wannacry_memory.yar compromised_system.raw --print-strings

# Volatility (plugin yarascan)
# -U: patrón suelto en la CLI
vol.py -f compromised_system.raw yarascan -U "www.iuqerfsodp9ifja...com"
# -y: archivo de reglas .yar
vol.py -f compromised_system.raw yarascan -y wannacry_artifacts_memory.yar
```

### ETW con SilkETW (+ YARA)
```powershell
# Capturar eventos de un provider y aplicar reglas YARA de un directorio
.\SilkETW.exe -t user -pn Microsoft-Windows-PowerShell -ot file -p ./logs.json -l verbose -y C:\Rules\yara -yo Matches
.\SilkETW.exe -t user -pn Microsoft-Windows-DNS-Client -ot file -p ./dns.json -l verbose -y C:\Rules\yara -yo Matches
```
- Providers útiles: Kernel-Process (injection/hollowing), Kernel-File, Kernel-Network, Kernel-Registry, DNS-Client (DNS tunneling/C2), PowerShell, DotNETRuntime, SMBClient/SMBServer.

## "Gotchas" y Troubleshooting

- Escanear procesos del sistema falla sin privilegios ("can not attach to process (try running as root)"); usar admin/root.
- `GrantedAccess` tipo `0x1010` / `0x1410` en Sysmon 10 contra lsass.exe = credential dumping.
- Para los IOC de WannaCry en memoria, el proceso es `svchost.exe` (PID 1576 en el ejemplo).
