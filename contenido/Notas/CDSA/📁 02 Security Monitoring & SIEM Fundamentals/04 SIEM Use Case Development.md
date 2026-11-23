---
tags:
  - siem
  - usecases
  - detectionengineering
---
## Conceptos Clave (TL;DR)

- **Use case**: escenario concreto que el SIEM debe detectar. Puede ser simple (logins fallidos) o complejo (ransomware).
- Ejemplo: 10 fallos de autenticación de un usuario -> el SIEM los correlaciona en un solo evento -> alerta en la categoría "brute force".
- En el diseño se definen tres parámetros: **Condition**, **Aggregation** y **Priority**.
- Hay que medir **TTD** (Time to Detection) y **TTR** (Time to Response).

## Metodología Paso a Paso

### Lifecycle del use case

| # | Etapa | Detalle |
|---|---|---|
| 1 | Requirements | Propósito. Ej.: alertar con 10 fallos de login en 4 minutos |
| 2 | Data Points | Todos los lugares donde un usuario puede autenticarse (Windows, Linux, endpoints, servidores, apps) y qué fuentes lo loguean |
| 3 | Log Validation | Que los logs traigan user, timestamp, source, destination, hostname y app. Cubrir login local, web, app, VPN y OWA |
| 4 | Design & Implementation | Condition, Aggregation (para evitar FPs) y Priority (según los privilegios del usuario afectado) |
| 5 | Documentation | **SOP**: condiciones, agregaciones, prioridades, a qué equipos reportar y **escalation matrix** |
| 6 | Onboarding | Probar en desarrollo, cerrar gaps y FPs, y luego pasar a producción |
| 7 | Periodic Update / Fine-tuning | Feedback de los analistas y whitelisting |

### Cómo construir use cases
- Entender las necesidades y los riesgos.
- Definir prioridad e impacto, y mapear a la Kill Chain o a MITRE.
- Definir TTD y TTR.
- Escribir el SOP y el proceso de refinamiento de alertas.
- Tener un **IRP** (Incident Response Plan) para los true positives.
- Acordar **SLAs** y **OLAs** entre equipos.
- Mantener un proceso de auditoría, documentación del logging y una knowledge base.

### Ejemplo 1: MSBuild lanzado por Office (severidad HIGH)
- Riesgo: MSBuild compila o ejecuta código incrustado en un proyecto XML (LOLBin). Que lo lance Word, Excel o un navegador indica un posible compromiso.
- MITRE: TA0005 Defense Evasion -> `T1127` Trusted Developer Utilities Proxy Execution -> `T1127.001` MSBuild. También TA0002 Execution.
- La regla corre cada 5 minutos.
- SOP: revisar `process.name`, `process.parent.name`, `event.action`, host, usuario y su actividad en +/- 2 días; luego hablar con el usuario y revisar los logs de sistema, AV y proxy.
- Tuning: excluir los parent processes legítimos (los developers sí usan MSBuild).

### Ejemplo 2: MSBuild con conexiones de red (severidad MEDIUM)
- MSBuild.exe conectándose hacia afuera. Puede ser legítimo (IPs de Microsoft para updates), así que da más FPs si no hay buena threat intel.
- El SOP se centra en `event.action`, la IP de destino y su reputación.

## "Gotchas" y Troubleshooting

- La severidad depende de la probabilidad de FP: el mismo binario puede dar una regla HIGH o una MEDIUM según el comportamiento que se detecte.
