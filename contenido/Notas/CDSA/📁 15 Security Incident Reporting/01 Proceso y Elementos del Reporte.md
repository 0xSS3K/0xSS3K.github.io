---
tags:
  - reporting
  - incidenthandling
---
## Conceptos Clave (TL;DR)

- El reporte de incidentes conecta la detección con la remediación y sirve de repositorio de lessons learned para stakeholders técnicos y no técnicos.
- Fuentes de identificación: security tools (IDS/IPS, EDR, SIEM, AV, NetFlow), observación humana, notificación de terceros.
- Un incidente puede cambiar de categoría y severidad a medida que llega más información.

## Categorización y severidad

| Tipos | Severidad |
|---|---|
| Malware, Phishing, DDoS, Unauthorised Access, Data Leakage, Physical Breach | P1 Critical (inmediato), P2 High, P3 Medium, P4 Low |

## Proceso de reporte (7 pasos)

1. **Initial Detection & Acknowledgement**.
2. **Preliminary Analysis** (scope, categoría, severidad).
3. **Incident Logging** (JIRA, TheHive; todo lo observado, con timestamps).
4. **Notification of Relevant Parties** (internas: IT, legal, PR, exec; externas: clientes, partners, reguladores).
5. **Detailed Investigation & Reporting** (análisis técnico, días a años).
6. **Final Report Creation**.
7. **Feedback Loop** (post-incident).

## Elementos de un buen reporte

### Executive Summary (para no técnicos)
Incident ID, Incident Overview (tipo, fecha/hora, duración, sistemas afectados, estado), Key Findings (root cause, CVE, datos comprometidos), Immediate Actions, Stakeholder Impact.

### Technical Analysis
- **Affected Systems & Data** (volumen exfiltrado si se sabe).
- **Evidence Sources & Analysis** (con screenshots; hashear archivos para integridad).
- **IOCs** (para hunting y atribución).
- **Root Cause Analysis**.
- **Technical Timeline**: recon -> initial compromise -> C2 -> enumeration -> lateral movement -> data access/exfil -> malware (injection, persistence) -> containment -> eradication -> recovery.
- **Nature of the Attack** (TTPs).

### Impact Analysis
Daño a datos, operaciones y reputación; pérdidas financieras, multas regulatorias.

### Response and Recovery Analysis
- Immediate Response: revocación de acceso (identificación, timeframe, método, impacto), containment (short/long-term).
- Eradication: malware removal (identificación, técnica, verificación), system patching (CVE, patch management, fallback).
- Recovery: data restoration (validar backups, restaurar, integridad), system validation.
- Post-Incident: monitoring reforzado, lessons learned (gap analysis, recomendaciones, estrategia futura).

### Diagramas
- **Incident Flowchart** (progresión del ataque).
- **Affected Systems Map** (topología con nodos comprometidos).
- **Attack Vector Diagram** (navegación y post-explotación del atacante).

### Appendices
Log files, network diagrams, forensic evidence, code snippets, IR checklist, communication records, docs legales/regulatorios, glosario.

## Best Practices

- Siempre root cause analysis.
- Compartir detalles no sensibles con la comunidad.
- Updates regulares a stakeholders.
- Revisión por un tercero.
