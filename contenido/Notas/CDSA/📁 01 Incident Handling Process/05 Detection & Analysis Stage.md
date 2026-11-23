---
tags:
  - incidenthandling
  - detection
  - ioc
  - timeline
---
## Conceptos Clave (TL;DR)

- Fuentes de detección: empleados, alertas (EDR, IDS, FW, SIEM), threat hunting y **terceros** (un vendor puede avisar de un compromiso).
- Niveles de detección: perímetro (FW, NIDS, DMZ) -> red interna (FW local, HIDS) -> endpoint (AV, EDR) -> aplicación (logs de app y servicios).
- Antes de escalar se hace una **investigación inicial** para tener contexto.
- La investigación es un ciclo: **IOCs -> nuevos leads y sistemas -> recolección y análisis -> IOCs**.
- Hay que entender **cómo** ocurrió el incidente. Si no, el atacante puede repetir el mismo camino aunque se reconstruyan los sistemas.
- Confidencialidad: need-to-know (el atacante puede ser un empleado).

## Metodología Paso a Paso

### Fase 1 - Investigación inicial (contexto)
- Fecha y hora del reporte, y quién lo detectó.
- Cómo se detectó y qué fue (phishing, caída, etc.).
- Sistemas impactados, quién accedió a ellos y qué acciones se tomaron. ¿Sigue activo?
- Por sistema: ubicación, SO, IP, hostname, owner, propósito y estado.
- Si hay malware: IPs, hora, tipo y muestras con hashes.
- El contexto cambia la decisión: no es lo mismo la laptop del CEO que la de un intern. Siempre registrar la **zona horaria**.

### Fase 2 - Timeline
- Se ordena por la hora en que **ocurrió** el evento, no por cuándo se descubrió. Se centra en la actividad del atacante.

| Date | Time of the event | Hostname | Event description | Data source |
|---|---|---|---|---|
| 09/09/2021 | 13:31 CET | SQLServer01 | Hacker tool 'Mimikatz' was detected | Antivirus Software |

### Fase 3 - Severidad y alcance
- ¿Impacto? ¿Requisitos de explotación? ¿Afecta a sistemas business-critical?
- ¿Remediación sugerida? ¿Cuántos sistemas?
- ¿Se usa in the wild? ¿Tiene capacidad de worm? (estas dos indican sofisticación)
- Si el impacto es alto, se atiende de inmediato. Si hay muchos sistemas, se escala.

### Fase 4 - IOCs
- **IOC**: signo de que ocurrió un incidente (IP, hash, nombre de archivo).
- Formatos: **OpenIOC**, **YARA**, **STIX** (JSON, intercambio de CTI; lo publica CISA). Tool: Mandiant IOC Editor.
- Buscar IOCs a escala en Windows con **WMI** o **PowerShell**.
- Descartar falsos positivos (IOC demasiado genérico). Si hay muchos hits, priorizar los que aporten más leads.

### Fase 5 - Recolección y análisis
- **Live response** (lo más común): recolectar un set predefinido de datos con el sistema encendido.
- Apagar el sistema pierde los artefactos que solo están en RAM.
- Mínima interacción con el sistema para no alterar la evidencia.
- Lo más común es malware analysis y disk forensics; memory forensics es clave en ataques avanzados.
- Mantener la **chain of custody** para que la evidencia sea admisible en juicio.
- Agregar cada lead validado al timeline.

## Herramientas Clave

| Herramienta | Propósito |
|---|---|
| TheHive | Asignarse la alerta -> crear el case -> documentar -> cerrar. Los IOCs se cargan como **observables** (ip, hash, domain, filename...) con el toggle "Is IOC" y tags TLP/PAP |
| Elastic Attack Discovery | Usa LLMs para agrupar alertas en una "attack story" con mapeo a ATT&CK |

## Cheat Sheet de Comandos

```json
// Objeto STIX "file" (formato de IOCs de CISA)
{
  "type": "file",
  "hashes": { "MD5": "...", "SHA-1": "...", "SHA-256": "...", "SSDEEP": "..." },
  "name": "osvmhdfl.dll",
  "extensions": { "windows-pebinary-ext": { "pe_type": "dll", "sections": [ { "name": ".text", "entropy": 4.53 } ] } }
}
```

## "Gotchas" y Troubleshooting

- **No cachear credenciales privilegiadas** en hosts comprometidos. Usar WinRM o logon type 3 (Network), que no las cachean. **PsExec con credenciales explícitas sí las cachea**; PsExec con la sesión actual, no.
- Un hash MD5 de un archivo malicioso es un **IOC**.
- El movimiento lateral hacia sistemas de otro departamento **sí** se escala internamente.
- No obsesionarse con un solo hallazgo (por ejemplo una tool conocida): lleva a conclusiones prematuras.
