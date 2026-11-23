---
tags:
  - incidenthandling
  - nist
---
## Conceptos Clave (TL;DR)

- Etapas según NIST: `Preparation -> Detection & Analysis -> Containment, Eradication & Recovery -> Post-Incident Activity`.
- Es **cíclico**: cuando aparece evidencia nueva se vuelve a etapas anteriores.
- No corresponde 1:1 con la Cyber Kill Chain.
- Las dos actividades principales son **investigar** y **recuperar** (no "reportar").
- Los handlers pasan la mayor parte del tiempo en Preparation y en Detection & Analysis. Siempre debe quedar gente ahí, aunque haya un incidente activo.

## Metodología Paso a Paso

### Investigación
- Encontrar al **patient zero** y armar el **timeline** del incidente.
- Identificar qué **tools y malware** usó el adversario.
- **Documentar** los sistemas comprometidos y lo que hizo el atacante.

### Recuperación
- Crear e implementar un **recovery plan** para que el negocio vuelva a operar con normalidad.

### Cierre
- Reporte con la causa y el costo del incidente, más las actividades de **lessons learned**.

## "Gotchas" y Troubleshooting

- No saltarse etapas ni dejarlas a medias. Con 10 máquinas infectadas, contener 5 y erradicar mientras las otras 5 siguen infectadas le avisa al atacante de que fue detectado.
- "IH contains two main activities: investigating and reporting" es **False**.
