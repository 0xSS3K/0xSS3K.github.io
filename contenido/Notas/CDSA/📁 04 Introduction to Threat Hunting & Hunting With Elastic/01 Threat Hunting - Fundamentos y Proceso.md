---
tags:
  - threathunting
  - fundamentos
---
## Conceptos Clave (TL;DR)

- **Dwell time**: tiempo entre el compromiso y su detección. Suele ser de semanas o meses.
- **Threat hunting**: práctica activa, liderada por humanos y basada en hipótesis, que busca amenazas que evadieron las defensas. Objetivo: **reducir el dwell time** y detectar al atacante en la fase más temprana de la kill chain.
- Es **proactivo** (hipótesis, TTPs, threat intel) **y reactivo** (buscar en toda la red artefactos de un incidente ya verificado).
- Threat hunting e incident response **pueden ejecutarse en paralelo**. Integrarlos o no es una decisión de cada organización; no funcionan siempre por separado.
- Las hipótesis deben ser **testeables**.

## Relación con Incident Handling

| Fase de IH | Rol del hunter |
|---|---|
| Preparation | Rules of engagement y protocolos de cuándo y cómo intervenir |
| Detection & Analysis | Validar si los IOCs son realmente un incidente y encontrar artefactos que se pasaron por alto |
| Containment, Eradication & Recovery | Depende de la organización (no es universal) |
| Post-Incident | Recomendaciones para mejorar la postura de seguridad |

## Equipo de threat hunting

- Threat Hunter (rol central).
- Threat Intelligence Analyst.
- Incident Responders.
- Forensics Experts (DFIR, malware, RE).
- Data Analysts/Scientists (estadística, ML).
- Security Engineers/Architects.
- Network Security Analyst.
- SOC Manager.

## Cuándo hacer hunting

- Cuando aparece información nueva sobre un adversario o una vulnerabilidad de algo que usamos.
- Cuando se publican IOCs nuevos de un adversario que ataca a organizaciones como la nuestra.
- Cuando se detectan varias anomalías de red a la vez.
- Durante un incidente, para encontrar otros sistemas comprometidos.
- De forma periódica y proactiva.

## Risk assessment y threat hunting

- Risk assessment: identificar activos, amenazas y vulnerabilidades, determinar el riesgo y definir la mitigación.
- Aporta al hunting:
  - Priorizar las **crown jewels**.
  - Entender el threat landscape para formar hipótesis.
  - Señalar las vulnerabilidades donde buscar explotación.
  - Saber qué threat intel aplicar.
  - Refinar los IR plans y mejorar los controles.

## Metodología Paso a Paso (proceso de hunting)

1. **Setting the Stage**: objetivos según el threat landscape, el negocio y la threat intel. Habilitar logging y configurar SIEM, EDR e IDS. Estudiar los perfiles de los actores.
2. **Formulating Hypotheses**: predicciones testeables a partir de threat intel, alertas o intuición. Ej.: "Un APT explota una vulnerabilidad conocida del web server para levantar un C2".
3. **Designing the Hunt**: fuentes de datos, queries, herramientas e IOCs y patrones a buscar.
4. **Data Gathering & Examination**: recolectar y analizar logs, tráfico y endpoints. Es iterativo: la hipótesis se ajusta.
5. **Evaluating Findings & Testing Hypotheses**: confirmar o descartar, alcance, sistemas afectados e impacto.
6. **Mitigating Threats**: aislar, remover malware, parchear, cambiar configuraciones.
7. **After the Hunt**: documentar, actualizar la threat intel, mejorar detecciones y playbooks.
8. **Continuous Learning**: cada ciclo alimenta al siguiente.

Ejemplo, Emotet: hipótesis "Emotet usa cuentas de email comprometidas para enviar Word con macros" -> analizar logs de email, tráfico y endpoints -> buscar asuntos y adjuntos típicos y conexiones a C2 conocidos -> aislar y limpiar -> bloquear los C2 y compartir los IOCs.
