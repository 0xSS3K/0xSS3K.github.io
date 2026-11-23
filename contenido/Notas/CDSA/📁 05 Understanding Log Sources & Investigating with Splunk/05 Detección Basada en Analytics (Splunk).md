---
tags:
  - splunk
  - spl
  - analytics
  - anomalydetection
---
## Conceptos Clave (TL;DR)

- Se perfila el comportamiento **normal** (baseline) y se buscan **desviaciones estadísticas** (avg + N * stdev).
- Comandos clave: `bin`/`bucket` (agrupar por tiempo), `stats`, `streamstats` (estadística móvil), `eventstats` (estadística global agregada a cada fila), `transaction`, `dc()` (distinct count), `len()` y `mvcount()`.
- Da falsos positivos: hay que calibrarlo y no usarlo como único enfoque.

## Cheat Sheet de Comandos

```text
# Outliers de conexiones de red por proceso (baseline móvil de 24 h)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=3 | bin _time span=1h | stats count as NetworkConnections by _time, Image | streamstats time_window=24h avg(NetworkConnections) as avg stdev(NetworkConnections) as stdev by Image | eval isOutlier=if(NetworkConnections > (avg + (0.5*stdev)), 1, 0) | search isOutlier=1

# Comandos anormalmente largos
index="main" sourcetype="WinEventLog:Sysmon" Image=*cmd.exe ParentImage!="*msiexec.exe" ParentImage!="*explorer.exe" | eval len=len(CommandLine) | table User, len, CommandLine | sort - len

# Actividad anormal de cmd.exe por hora
index="main" EventCode=1 (CommandLine="*cmd.exe*") | bucket _time span=1h | stats count as cmdCount by _time User CommandLine | eventstats avg(cmdCount) as avg stdev(cmdCount) as stdev | eval isOutlier=if(cmdCount > avg+1.5*stdev, 1, 0) | search isOutlier=1

# Procesos que cargan muchas DLLs distintas en una hora (excluyendo rutas benignas)
index="main" EventCode=7 NOT (Image="C:\\Windows\\System32*") NOT (Image="C:\\Program Files (x86)*") NOT (Image="C:\\Program Files*") NOT (Image="C:\\ProgramData*") NOT (Image="C:\\Users\\waldo\\AppData*") | bucket _time span=1h | stats dc(ImageLoaded) as unique_dlls_loaded by _time, Image | where unique_dlls_loaded > 3 | stats count by Image, unique_dlls_loaded | sort - unique_dlls_loaded

# Mismo proceso creado varias veces en el mismo equipo
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | transaction ComputerName, Image | where mvcount(ProcessGuid) > 1 | stats count by Image, ParentImage

# Profundizar en el par más frecuente (rundll32 hijo de svchost)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | transaction ComputerName, Image | where mvcount(ProcessGuid) > 1 | search Image="C:\\Windows\\System32\\rundll32.exe" ParentImage="C:\\Windows\\System32\\svchost.exe" | table CommandLine, ParentCommandLine

# Procesos que crean muchos threads remotos (Sysmon 8) por encima de avg + 2 stdev
index="main" EventCode=8 | stats count as threads by SourceImage | eventstats avg(threads) as avg stdev(threads) as stdev | eval isOutlier=if(threads > avg+2*stdev, 1, 0) | search isOutlier=1
```

## "Gotchas" y Troubleshooting

- `streamstats` calcula sobre una ventana móvil; `eventstats` calcula sobre todo el resultado.
- El multiplicador de stdev (0.5, 1.5, 2) controla la sensibilidad: más bajo da más FPs.
- Cargar muchas DLLs también es normal en software legítimo; siempre hace falta contexto.
