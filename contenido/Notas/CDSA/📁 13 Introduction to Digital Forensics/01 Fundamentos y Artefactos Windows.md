---
tags:
  - dfir
  - forensics
  - windows
  - artifacts
---
## Conceptos Clave (TL;DR)

- **Digital forensics**: recolección, preservación, análisis y presentación de evidencia digital. Mantener integridad y **chain of custody**.
- Proceso: Identification -> Collection -> Examination -> Analysis -> Presentation.
- Pasos de una investigación: imagen forense -> documentar estado -> identificar y preservar evidencia -> analizar -> timeline -> IOCs -> reporte.
- Orden de volatilidad: primero RAM (volátil), luego disco.

## Artefactos NTFS

| Artefacto | Qué aporta |
|---|---|
| $MFT (Master File Table) | Metadata de todos los archivos/dirs; sobrevive al borrado |
| File metadata (MAC times) | Timelines |
| USN Journal ($Extend\$J) | Cambios, borrados, renombres de archivos |
| LNK files | Archivos/programas abiertos recientemente |
| Prefetch | Ejecución de aplicaciones |
| Registry hives | Config y persistencia |
| Shellbags | Carpetas navegadas |
| ADS (Alternate Data Streams) | Datos ocultos (ej. Zone.Identifier) |
| Volume Shadow Copies | Snapshots en el tiempo |
| Recycle Bin / Thumbnail cache | Archivos borrados / vistos |

## Artefactos de ejecución

| Artefacto | Ubicación |
|---|---|
| Prefetch | `C:\Windows\Prefetch` |
| Shimcache | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\AppCompatCache` |
| Amcache | `C:\Windows\AppCompat\Programs\Amcache.hve` |
| UserAssist | `HKCU\...\Explorer\UserAssist` |
| RunMRU | `HKCU\...\Explorer\RunMRU` |
| Jump Lists / Recent | `%AppData%\Microsoft\Windows\Recent` |
| BAM | `HKLM\SYSTEM\ControlSet001\Services\bam\State\UserSettings\{SID}` |

## Artefactos de persistencia

- **Run/RunOnce**: `HK(CU|LM)\Software\Microsoft\Windows\CurrentVersion\Run(Once)`.
- **Winlogon**: `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Winlogon` (y `\Shell`).
- **Startup folders** (User Shell Folders / Shell Folders).
- **Scheduled Tasks**: `C:\Windows\System32\Tasks` (XML).
- **Services**: `HKLM\System\CurrentControlSet\Services`.

## Otros

- **Event Logs**: `C:\Windows\System32\winevt\logs`.
- **Browser forensics**: history, cookies, cache, downloads, autofill, passwords.
- **SRUM** (System Resource Usage Monitor, Win8+): `C:\Windows\System32\sru\sru.db` (SQLite). Perfila apps, consumo de recursos y permite reconstruir timelines por usuario.
