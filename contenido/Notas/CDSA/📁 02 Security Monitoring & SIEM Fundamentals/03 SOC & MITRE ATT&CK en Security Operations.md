---
tags:
  - soc
  - mitre
---
## Conceptos Clave (TL;DR)

- **SOC**: equipo que monitorea y evalúa la seguridad de forma continua. Detecta, analiza, responde, reporta y previene incidentes.
- Se ocupa de la **operación diaria**, no de diseñar la estrategia ni la arquitectura.
- Usa SIEM, IDS/IPS, EDR, threat intel y threat hunting. Trabaja junto al equipo de IR.
- **Tiers**: T1 (monitoreo y triage), T2 (análisis profundo y tuning), T3 (incidentes complejos y hunting proactivo).

## Roles del SOC

| Rol | Función |
|---|---|
| SOC Director | Estrategia, presupuesto, staffing |
| SOC Manager | Operación diaria y coordinación de IR |
| Tier 1 | "First responders": monitorean alertas, hacen el triage inicial y escalan |
| Tier 2 | Análisis profundo de lo escalado, patrones, mitigación, tuning para reducir FPs |
| Tier 3 | Incidentes complejos, threat hunting, estrategias avanzadas de detección |
| Detection Engineer | Crea y mantiene reglas y firmas (SIEM, IDS, EDR) y cubre gaps de detección |
| Incident Responder | Incidentes activos: forense, contención, remediación |
| Threat Intelligence Analyst | Recolecta, analiza y difunde threat intel |
| Security Engineer | Despliega y mantiene las herramientas |
| Compliance & Governance | Cumplimiento normativo y auditorías |
| Security Awareness Coordinator | Programas de training |

## Evolución del SOC

| Etapa | Características |
|---|---|
| SOC 1.0 | Foco en red y perímetro; herramientas sin integrar y alertas sin correlacionar |
| SOC 2.0 | Basado en inteligencia: telemetría, threat intel, network flow, anomalías y análisis L7 para ataques "low and slow". **Proactivo**: vulnerability management, configuration management, riesgo dinámico y forense post-evento |
| Cognitive SOC | Sistemas de aprendizaje que suplen la falta de experiencia; une a negocio y seguridad; procedimientos de IR estandarizados |

## MITRE ATT&CK en Security Operations

| Uso | Para qué |
|---|---|
| Detection & Response | Planes de detección basados en TTPs conocidas |
| Security Evaluation & Gap Analysis | Ver fortalezas y debilidades, priorizar inversión en controles |
| SOC Maturity Assessment | Medir la capacidad de detectar, responder y mitigar cada TTP |
| Threat Intelligence | Lenguaje común para describir al adversario |
| CTI Enrichment | Contexto de TTPs, objetivos e IOCs |
| Behavioral Analytics | Mapear TTPs a comportamientos anómalos |
| Red Teaming / Pentesting | Emular técnicas reales |
| Training | Formación de profesionales |

## "Gotchas" y Troubleshooting

- "SOC 2.0 follows a proactive defense approach" es **True**.
