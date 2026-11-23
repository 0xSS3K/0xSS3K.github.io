---
tags:
  - siem
  - fundamentos
---
## Conceptos Clave (TL;DR)

- **SIEM** (Security Information and Event Management): recolecta, normaliza y correlaciona logs de muchas fuentes para analizar alertas en tiempo real.
- Viene de unir **SIM** (almacenamiento, análisis y reporting de logs con threat intel) y **SEM** (consolidación, correlación y notificación de eventos de AV, FW, IDS, autenticación, SNMP traps, servidores y bases de datos). El término lo propuso Gartner en 2005.
- No reemplaza a IDS/IPS: consume sus logs y los correlaciona con los de otras fuentes. Su valor diferencial es identificar eventos de **alto riesgo**.
- Genera muchísimas alertas (de cientos a miles por hora), así que el **fine-tuning** es crítico.

## Flujo de datos en un SIEM

1. **Data ingestion / collection**: ingesta de logs de las distintas fuentes.
2. **Normalization & aggregation**: conversión a un formato común que entienda el correlation engine.
3. **Uso**: reglas de detección, dashboards, visualizaciones, alertas e incidentes.

## Requisitos de negocio / use cases

| Requisito | Detalle |
|---|---|
| Log aggregation & normalization | Visibilidad centralizada de firewalls, bases de datos y apps. Permite ver patrones y anomalías |
| Threat alerting | Analytics + threat intel para generar alertas en tiempo real |
| Contextualization & response | Filtrar alertas por actor, segmento afectado y tiempo, para reducir FPs y alert fatigue |
| Compliance | PCI DSS, HIPAA, GDPR, ISO. Reporting y auditoría automáticos, evidencia de retención de logs |

- Ejemplos de correlación: 5 logins fallidos en el firewall que bloquean la cuenta admin; un equipo que se conecta 100 veces en una hora a un sitio malicioso.
- Es obligatorio en sectores regulados (banca, finanzas, seguros, salud).
