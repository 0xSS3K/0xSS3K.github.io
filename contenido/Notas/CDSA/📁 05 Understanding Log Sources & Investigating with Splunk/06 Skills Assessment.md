---
tags:
  - splunk
  - skillsassessment
---
## Conceptos Clave (TL;DR)

- Continuación de "Intrusion Detection With Splunk": completar la cadena de ataque. Encontrar quién creó los remote threads en `rundll32.exe` y el proceso que inició la infección.

## Metodología Paso a Paso

1. Inyección en rundll32: **Sysmon 8** (CreateRemoteThread) con `TargetImage` rundll32 -> ver el `SourceImage`.
2. Subir por el árbol de procesos: tomar el `SourceImage` o `ParentImage` y buscar su propio Sysmon 1, para ver quién lo creó y con qué `CommandLine`.
3. Repetir hasta el primer proceso anómalo (descarga, ejecución desde una ruta de usuario, adjunto).
4. Correlacionar con Sysmon 3/22 (C2) y Sysmon 11 (archivos dropeados).

## Cheat Sheet de Comandos

```text
# Quién creó threads remotos en rundll32
index="main" EventCode=8 TargetImage="*rundll32.exe" | stats count by SourceImage, ComputerName

# Subir por el árbol: quién creó X
index="main" EventCode=1 Image="*<proceso>.exe" | table _time, ComputerName, ParentImage, ParentCommandLine, Image, CommandLine

# Hijos de un proceso
index="main" EventCode=1 ParentImage="*<proceso>.exe" | table _time, ComputerName, Image, CommandLine

# Todo lo que hizo un proceso (por ProcessGuid)
index="main" ProcessGuid="{...}" | table _time, EventCode, Image, TargetFilename, DestinationIp, QueryName
```
