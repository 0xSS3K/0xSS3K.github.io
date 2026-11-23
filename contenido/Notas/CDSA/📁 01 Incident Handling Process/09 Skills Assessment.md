---
tags:
  - incidenthandling
  - skillsassessment
  - thehive
---
## Conceptos Clave (TL;DR)

- Triage de las alertas de Insight Nexus en TheHive: crear un case, vincular las alertas, enriquecer con VirusTotal y mapear a MITRE.
- Decodificar PowerShell desde `logs-wazuh.zip` con CyberChef para extraer IOCs y el usuario.

## Herramientas Clave

| Herramienta | Propósito |
|---|---|
| TheHive (`http://<TARGET_IP>:9000`) | Cases, alertas, observables, comentarios |
| VirusTotal | IP: pestañas Relations (Files Referring) y Details (Whois) |
| CyberChef | `From Base64` + `Decode text (UTF-16LE)` para `-enc` de PowerShell |

## Metodología Paso a Paso

### Fase 1 - Triage en TheHive
1. Crear un case y vincular todas las alertas `[InsightNexus]`.
2. Enriquecer: buscar las IPs de los comentarios en VirusTotal y agregar el resultado como comentario.
3. Validar el `netstat` que está en los comentarios de una alerta: el host sigue conectando hacia afuera después del recovery (ej. `:4444` ESTABLISHED, puerto típico de shell o C2).

### Fase 2 - Mapeo MITRE del escenario
- Adjunto -> downloader escribe un `.exe` en `%AppData%` -> Run key -> carga `VaultCli.dll` -> exfiltra credenciales.

| Actividad | Técnica |
|---|---|
| Descarga de tools desde el C2 | `T1105` Ingress Tool Transfer |
| Run key | `T1547.001` Registry Run Keys |
| VaultCli.dll (Windows Credential Manager) | `T1555.004` |
| Mimikatz / LSASS | `T1003.001` |

### Fase 3 - Logs de Wazuh
- Buscar `powershell` con `-enc` o `-EncodedCommand`, decodificar y sacar la IP. El usuario está en el campo de usuario del evento (`domain\user`).

## Cheat Sheet de Comandos

```bash
# Buscar PowerShell codificado en los logs exportados
unzip logs-wazuh.zip -d logs
grep -riE 'powershell.*(-enc|-e |EncodedCommand)' logs

# Decodificar -EncodedCommand (Base64 de UTF-16LE)
echo '<BASE64>' | base64 -d | iconv -f UTF-16LE -t UTF-8
```
