---
tags:
  - idsips
  - nsm
  - fundamentos
---
## Conceptos Clave (TL;DR)

- **IDS**: monitorea y **alerta**, no bloquea. **IPS**: va inline (tras el firewall) y **bloquea** (drop, reset).
- Dos modos de detección: **signature-based** (patrones conocidos) y **anomaly-based** (desviaciones del baseline, más FPs). Se combinan.
- **HIDS/HIPS**: a nivel de host.
- Se ubican tras el firewall; el IPS necesita estar inline. El SIEM correlaciona sus logs.

## Comparación de las 3 herramientas

| | Suricata | Snort | Zeek |
|---|---|---|---|
| Tipo | IDS/IPS/NSM | IDS/IPS/sniffer | Network analyzer / NSM |
| Config | `suricata.yaml` | `snort.lua` (Snort 3) | Zeek scripts |
| Enfoque | Firmas + anomalías | Firmas + anomalías | Logs + scripting (behavioral) |
| Reglas | sintaxis propia (similar a Snort) | rule header + options | no usa firmas; genera logs |
| Multi-thread | Sí | - | Sí (cluster) |
