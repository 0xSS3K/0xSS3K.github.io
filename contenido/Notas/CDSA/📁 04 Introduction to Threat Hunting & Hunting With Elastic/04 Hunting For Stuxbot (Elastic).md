---
tags:
  - threathunting
  - elastic
  - kql
  - sysmon
  - zeek
---
## Conceptos Clave (TL;DR)

- Reporte de TI "Stuxbot": cibercriminales oportunistas, con fines de espionaje, contra Windows.
- Cadena de ataque: phishing con link a `invoice.one` (OneNote con un botón "HIDDEN") -> batch embebido -> PowerShell desde Pastebin (stage 0) -> RAT modular (screenshots, Mimikatz, CMD). Persistencia con un EXE en disco. Lateral movement con **PsExec** (firmado por Microsoft) y **WinRM**.
- Hipótesis del hunt: un phishing exitoso entregó un OneNote malicioso.
- Datos: `windows*` (Security, Sysmon, PowerShell) y `zeek*` (red).

## IOCs del reporte

```text
OneNote:  https://transfer.sh/get/kNxU7/invoice.one   https://mega.io/dl9o1Dz/invoice.one
Staging:  https://pastebin.com/raw/AvHtdKb2   https://pastebin.com/raw/gj58DKz
C2:       91.90.213.14:443   103.248.70.64:443   141.98.6.59:443
SHA256:   226A723FFB4A91D9950A8B266167C5B354AB0DB1DC225578494917FE53867EF2
          C346077DAD0342592DB753FE2AB36D2F9F1C76E55CF8556FE5CDA92897E99C7E
          018D37CBD3878258C29DB3BC3F2988B6AE688843801B9ABC28E6151141AB66D4
```

## Metodología Paso a Paso

### Preparación
- `http://<TARGET_IP>:5601` -> Discover -> Last 15 years.
- Zona horaria: `http://<TARGET_IP>:5601/app/management/kibana/settings` -> `Europe/Copenhagen`.

### Fase 1 - Descarga del OneNote
- Sysmon 15 (FileCreateStreamHash, descarga desde el navegador): `msedge.exe` lo guardó en Downloads de **Bob** el 26/03/2023 22:05:47.
- Sysmon 11 lo corrobora (el nombre lleva `:Zone.Identifier`). Host **WS001**, IP `192.168.28.130`.
- Sysmon 3 no muestra conexiones del navegador (excluidas por la config), así que se usa **Zeek DNS** entre 22:05:00 y 22:05:48: Gmail -> `file.io` (IPs `34.197.10.85`, `3.213.216.16`) -> SmartScreen.

### Fase 2 - Ejecución
- `ONENOTE.EXE` abre `invoice.one` unos 6 segundos después.
- `ONENOTE.EXE` -> `cmd.exe` ejecuta `invoice.bat` desde una ruta temporal.
- `invoice.bat` -> `powershell.exe`, que descarga y ejecuta un script desde Pastebin.

### Fase 3 - Actividad del PowerShell (por PID)
- Crea archivos y hace queries DNS (Sysmon 22) a **ngrok** (C2 sobre 443).
- Dropea `default.exe` (persistencia) y al final resuelve y se conecta a **DC1**.
- En Zeek, el C2 `18.158.249.75` sigue al día siguiente; luego la IP de ngrok cambia (`dns.answers.data`) y la actividad continúa.

### Fase 4 - default.exe y post-explotación
- `default.exe` se ejecutó: DNS a ngrok, conexiones al C2, y subió `svchost.exe` (falso), `SharpHound.exe`, `payload.exe` y un VBS.
- `SharpHound.exe` se ejecutó dos veces (mapeo de AD).
- El hash de `default.exe` coincide con el reporte y aparece en **WS001 y PKI**. En PKI su parent es **PSEXESVC** (lateral movement por PsExec) y el usuario es **svc-sql1**, que está comprometido.
- Logons tipo 3 desde WS001: 2 fallos contra administrator y luego muchos éxitos con svc-sql1 el día 28 (brute force con un script de PowerShell).

## Cheat Sheet de Comandos

```text
# Descarga desde el navegador (Sysmon 15) y creación del archivo (Sysmon 11)
event.code:15 AND file.name:*invoice.one
event.code:11 AND file.name:invoice.one*

# IP del host
event.code:3 AND host.hostname:WS001

# DNS desde el host (Zeek), filtrando el ruido con los "top values"
source.ip:192.168.28.130 AND dns.question.name:*

# Ejecución del OneNote y sus procesos hijos
event.code:1 AND process.command_line:*invoice.one*
event.code:1 AND process.parent.name:"ONENOTE.EXE"
event.code:1 AND process.parent.command_line:*invoice.bat*

# Toda la actividad de un proceso
process.pid:"9944" and process.name:"powershell.exe"

# Ejecución de los binarios dropeados
process.name:"default.exe"
process.name:"SharpHound.exe"

# El hash en todo el entorno
process.hash.sha256:018d37cbd3878258c29db3bc3f2988b6ae688843801b9abc28e6151141ab66d4

# Logons de red desde el host comprometido (brute force)
(event.code:4624 OR event.code:4625) AND winlog.event_data.LogonType:3 AND source.ip:192.168.28.130

# DNS de ngrok y la IP resuelta
dns.question.name:*ngrok*
```

## "Gotchas" y Troubleshooting

- Si Sysmon excluye las conexiones del navegador, usar **Zeek** (DNS y conn) para ver la red.
- Columnas útiles en Discover: `process.name`, `process.args`, `process.pid`, `event.code`, `file.path`, `dns.question.name`, `destination.ip`, `host.hostname`, `user.name`.
- Al buscar por proceso, quitar el filtro de tiempo acotado y volver a "Last 15 years".
- Los tiempos irregulares entre acciones sugieren un operador humano y no un script.
- Para el código de PowerShell cargado en memoria, revisar los PowerShell logs (Script Block, Event ID 4104) en `windows*`.
