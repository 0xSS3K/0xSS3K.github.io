---
tags:
  - windows
  - eventlogs
  - eventviewer
---
## Conceptos Clave (TL;DR)

- Logs por defecto: `Application`, `Security`, `Setup`, `System` y `Forwarded Events` (logs reenviados desde otras máquinas).
- Event Viewer puede abrir archivos `.evtx` guardados (aparecen en "Saved Logs").
- El **Logon ID** permite correlacionar todos los eventos de una misma sesión.
- Clave para la detección: conocer qué es "normal" en el entorno y correlacionar con otras fuentes.

## Anatomía de un evento

| Campo | Descripción |
|---|---|
| Log Name | Application, System, Security... |
| Source | Software que generó el evento |
| Event ID | Identificador del tipo de evento |
| Task Category | Propósito o categoría del evento |
| Level | Information, Warning, Error, Critical, Verbose |
| Keywords | Flags para filtrar (ej. "Audit Success", "Audit Failure" en Security) |
| User | Cuenta logueada cuando ocurrió |
| OpCode | Operación específica reportada |
| Logged | Fecha y hora |
| Computer | Host |
| XML Data | Todo lo anterior más los datos extra (EventData) |

## Metodología Paso a Paso

### Investigar un 4624 y correlacionar por Logon ID
1. Abrir el 4624 y anotar el **Logon ID** y el **Logon Type** (ej. Service = lo inició SYSTEM para un servicio).
2. `Filter Current Log -> XML -> Edit query manually` y filtrar por `SubjectLogonId`.
3. Leer la secuencia de eventos. Ejemplo del módulo: 4907 (cambio de SACL), luego 4624, luego 4672 (special logon).
4. En el **4907** revisar `ProcessName` (ej. `SetupHost.exe`), `ObjectName` y `OldSd`/`NewSd` (security descriptors en SDDL).
5. En el **4672** revisar los privilegios asignados al token (ej. `SeDebugPrivilege` permite manipular la memoria de otros procesos).

- **SACL** (System Access Control List): define qué intentos de acceso a un objeto se auditan. Cada ACE puede auditar éxitos, fallos o ambos.

## Event IDs útiles

### System
| ID | Evento |
|---|---|
| 1074 | Shutdown/restart (cuándo y por qué) |
| 6005 | Event Log service iniciado (boot) |
| 6006 | Event Log service detenido (apagado; si es inesperado, puede ser para ocultar actividad) |
| 6013 | Uptime diario (un uptime corto indica un reinicio) |
| 7040 | Cambio del startup type de un servicio |
| 7045 | Servicio instalado (típico de malware) |

### Security
| ID | Evento |
|---|---|
| 1102 | Audit log borrado |
| 4624 / 4625 | Logon exitoso / fallido |
| 4648 | Logon con credenciales explícitas (posible lateral movement) |
| 4656 | Handle a un objeto solicitado |
| 4672 | Special privileges asignados a un nuevo logon (admin) |
| 4698 / 4702 | Scheduled task creada / actualizada |
| 4700 / 4701 | Scheduled task habilitada / deshabilitada |
| 4719 | Audit policy del sistema cambiada |
| 4738 | Cuenta de usuario modificada |
| 4771 | Kerberos pre-auth fallida (brute force Kerberos) |
| 4776 | El DC validó credenciales (NTLM); muchos fallos = brute force |
| 4907 | Cambio en la configuración de auditoría (SACL) de un objeto |
| 5140 | Share accedido |
| 5142 | Share creado |
| 5145 | Chequeo de acceso a un share (mapeo de shares) |
| 5157 | WFP bloqueó una conexión |

### Defender
| ID | Evento |
|---|---|
| 1116 | Malware detectado |
| 1118 / 1119 / 1120 | Remediación iniciada / exitosa / fallida |
| 5001 | Cambio en la configuración de real-time protection |

## Cheat Sheet de Comandos

```bash
# RDP al lab
xfreerdp /u:Administrator /p:'HTB_@cad3my_lab_W1n10_r00t!@0' /v:<TARGET_IP> /dynamic-resolution
```

```xml
<!-- Event Viewer: Filter Current Log -> XML -> Edit query manually -->
<!-- Eventos de una sesión concreta (Logon ID) -->
<QueryList>
  <Query Id="0" Path="Security">
    <Select Path="Security">*[EventData[Data[@Name='SubjectLogonId']='0x3E7']]</Select>
  </Query>
</QueryList>

<!-- Cambios de SACL (4907) sobre un archivo concreto -->
<QueryList>
  <Query Id="0" Path="Security">
    <Select Path="Security">*[System[(EventID=4907)]] and *[EventData[Data[@Name='ObjectName']='C:\Windows\Microsoft.NET\Framework64\v4.0.30319\WPF\wpfgfx_v0400.dll']]</Select>
  </Query>
</QueryList>
```

## "Gotchas" y Troubleshooting

- Si no sabes cómo armar el XML, aplica un filtro automático en la pestaña Filter y luego mira cómo queda en la pestaña XML.
- Un proceso con nombre legítimo (`SetupHost.exe`) puede ser malware que lo suplanta: revisar la ruta y la firma.
- `SubjectLogonId 0x3E7` corresponde a SYSTEM.
