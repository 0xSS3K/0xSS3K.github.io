---
tags:
  - dfir
  - diskforensics
  - mft
  - timeline
  - eztools
---
## Conceptos Clave (TL;DR)

- **Autopsy** (sobre Sleuth Kit): plataforma de disk forensics (file structure, hex viewer, web/email artifacts, deleted files, keyword search, timeline).
- **Eric Zimmerman tools (EZ Tools)**: suite de rapid triage. Se bajan con `Get-ZimmermanTools.ps1`.

## MAC(b) Times en NTFS

- **M** Modified (cambio de contenido), **A** Accessed (lectura), **C** Changed (cambio en el registro MFT), **b** Birth (creación).
- Residen en el `$MFT`, en dos atributos: **$STANDARD_INFORMATION** (lo que muestra el explorer, modificable por el usuario) y **$FILE_NAME** (solo el kernel lo modifica).

| Operación | Modified | Accessed | Birth |
|---|---|---|---|
| Create | Sí | Sí | Sí |
| Modify | Sí | No | No |
| Copy | No (heredado) | Sí | Sí |
| Access | No | No* | No |

- **Timestomping** (T1070.006): se detecta comparando `$STANDARD_INFORMATION` (tampereable) con `$FILE_NAME` (no). Si el STD_INFO difiere mucho del FILE_NAME, hubo manipulación.

## Herramientas y comandos (EZ Tools)

| Herramienta | Artefacto |
|---|---|
| MFTECmd / MFT Explorer | `$MFT`, `$Extend\$J` (USN Journal) |
| Timeline Explorer | Ver los CSV generados |
| EvtxECmd | Event logs a CSV |
| PECmd | Prefetch |
| AmcacheParser | Amcache.hve |
| RegRipper / Registry Explorer | Hives de registry (plugins) |
| EQL | Query sobre event logs (Sysmon) |

```powershell
# MFT a CSV y dump de un registro concreto
.\MFTECmd.exe -f 'D:\$MFT' --csv C:\out --csvf MFT.csv
.\MFTECmd.exe -f 'D:\$MFT' --de 0x16169        # dump de un record

# USN Journal
.\MFTECmd.exe -f 'D:\$Extend\$J' --csv C:\out --csvf MFT-J.csv

# Event logs: sincronizar maps y parsear
.\EvtxECmd.exe --sync
.\EvtxECmd.exe -f "...\Microsoft-Windows-Sysmon%4Operational.evtx" --csv C:\out --csvf log.csv

# Prefetch (uno o un directorio)
.\PECmd.exe -f D:\Windows\prefetch\DISCORD.EXE-7191FAD6.pf
.\PECmd.exe -d D:\Windows\prefetch --csv C:\out

# Amcache
.\AmcacheParser.exe -f "D:\Windows\AppCompat\Programs\AmCache.hve" --csv C:\out

# RegRipper
.\rip.exe -r "D:\Windows\System32\config\SYSTEM" -p compname    # plugins: timezone, nic2, bam...
.\rip.exe -r "D:\Users\X\NTUSER.DAT" -p recentdocs              # run, recentdocs...
```

```cmd
:: EQL sobre Sysmon JSON (ej. recon con net.exe)
eql query -f sysmon.json "EventId=1 and (Image='*net.exe' and (wildcard(CommandLine, '* user*', '*localgroup *', '*group *')))"
```

## Artefactos útiles

- **Zone.Identifier (ADS)**: de dónde se descargó un archivo. `Get-Content * -Stream Zone.Identifier`. Sirve para rastrear archivos renombrados.
- **Prefetch**: ejecución y "referenced files" (actividad sospechosa).
- **Shimcache / Amcache / BAM**: evidencia de ejecución de programas (path, hash, timestamps).
- **.apmx64**: capturas de API Monitor (detectar process injection).
