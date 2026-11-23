---
tags:
  - idsips
  - zeek
  - logs
  - detection
---
## Conceptos Clave (TL;DR)

- Zeek (antes Bro): analizador de tráfico que genera **logs** ricos, no firmas. Permite detección por comportamiento con su lenguaje de scripting.
- Arquitectura: **event engine** (convierte paquetes en eventos neutrales, ej. `http_request`) + **script interpreter** (event handlers = Zeek scripts con la política).
- En análisis offline de un PCAP, los logs se crean en el directorio actual. Comprime con gzip cada hora (usar `gzcat`, `zgrep`).
- `zeek-cut` extrae columnas de los logs.

## Logs principales

| Log | Contenido |
|---|---|
| conn.log | Conexiones IP/TCP/UDP/ICMP (orig_bytes, resp_bytes, duration, history) |
| dns.log | Queries y respuestas DNS |
| http.log | host, uri, referrer, user_agent, status_code |
| ftp.log / smtp.log | FTP / SMTP |
| files.log | Archivos transferidos (cualquier protocolo) |
| x509.log / ssl.log | Certificados y sesiones TLS |
| smb_files.log / smb_mapping.log / dce_rpc.log | SMB y RPC |

## Cheat Sheet de Comandos

```bash
# Ejecutar sobre un PCAP (-C ignora checksums)
/usr/local/zeek/bin/zeek -C -r psempire.pcap

# Beaconing: ver conexiones repetidas al mismo destino en conn.log
cat conn.log

# DNS exfiltration: subdominios por query
cat dns.log | /usr/local/zeek/bin/zeek-cut query | cut -d . -f1-7

# TLS exfiltration: sumar bytes enviados por par origen/destino
cat conn.log | /usr/local/zeek/bin/zeek-cut id.orig_h id.resp_h orig_bytes | sort | grep -v -e '^$' | grep -v '-' | datamash -g 1,2 sum 3 | sort -k 3 -rn | head -10
```

## Ejemplos de detección

| Amenaza | Log / señal |
|---|---|
| Beaconing (PS Empire) | conn.log: conexiones a la misma IP cada ~5 s |
| DNS exfiltration | dns.log: muchísimos subdominios de un mismo dominio (ej. letsgohunt.online) |
| TLS exfiltration | conn.log: gran volumen de orig_bytes a un destino |
| PsExec | smb_files.log (`PSEXESVC.exe` en `ADMIN$`), smb_mapping.log (`IPC$` PIPE), dce_rpc.log (`svcctl` CreateServiceW/StartServiceW) |
| PrintNightmare | dce_rpc.log (funciones del spooler) |
| Gootkit (SSL) | x509.log: CN `My Company Ltd.` (certificado self-signed sospechoso) |

## "Gotchas" y Troubleshooting

- Zeek analiza el protocolo **independientemente del puerto** (HTTP en un puerto raro igual se registra en http.log).
- Para certificados maliciosos, revisar el campo del subject/CN en **x509.log**.
