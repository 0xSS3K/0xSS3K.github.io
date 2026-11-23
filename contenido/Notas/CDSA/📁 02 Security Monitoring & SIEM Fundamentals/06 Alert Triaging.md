---
tags:
  - soc
  - triage
  - escalation
---
## Conceptos Clave (TL;DR)

- **Alert triaging**: evaluar y priorizar las alertas para determinar su nivel de amenaza e impacto, y así asignar recursos.
- **Escalation**: notificar a supervisores, al IR team o a quien tenga autoridad, con la severidad, el impacto y los hallazgos.
- Antes de escalar, si hay duda de que sea actividad legítima, **consultar con IT Operations**.

## Metodología Paso a Paso

1. **Initial Alert Review**: metadata, timestamp, IP origen y destino, sistemas afectados, regla o firma que disparó. Revisar los logs asociados (red, sistema, app).
2. **Alert Classification**: severidad, impacto y urgencia según la clasificación de la organización.
3. **Alert Correlation**: cruzar con otras alertas, eventos e IOCs. Consultar el SIEM. Revisar threat intel feeds.
4. **Enrichment**: PCAPs, memory dumps, muestras de archivos. Threat intel externa y sandboxes (archivos, URLs, IPs). Revisar el host (conexiones, procesos, modificaciones de archivos).
5. **Risk Assessment**: valor del activo, sensibilidad de los datos, compliance, probabilidad de éxito y de movimiento lateral.
6. **Contextual Analysis**: criticidad del activo; si el alerta indica que un control (FW, IDS, EDR) falló o fue evadido; implicancias legales y regulatorias.
7. **Incident Response Planning**: si es significativo, documentar (detalles, sistemas, comportamiento, IOCs), asignar roles y coordinar con otros equipos.
8. **Consultation with IT Operations**: cambios recientes, mantenimientos, problemas conocidos o misconfigurations que expliquen un FP. Documentar lo que se obtenga.
9. **Response Execution**: si el contexto lo explica como no malicioso, cerrar sin escalar. Si no, seguir con la respuesta.
10. **Escalation**: triggers como compromiso de sistemas críticos, ataque en curso, técnicas sofisticadas, impacto amplio o insider. Entregar un resumen completo y documentar la comunicación. Puede escalar hacia afuera (law enforcement, CERT) por obligación legal.
11. **Continuous Monitoring**: seguir el avance y mantener comunicación con los equipos escalados.
12. **De-escalation**: cuando el riesgo está mitigado y contenido, notificar un resumen y las lessons learned.

## "Gotchas" y Troubleshooting

Criterio usado en el Skills Assessment (entorno con PAW, IT Ops de 4 personas, service accounts con `-svc`, root bloqueado remotamente):

| Visualización | Qué mirar |
|---|---|
| Failed logon (all users) | Anomalía relacionada con la cuenta `sql-svc1` |
| Failed logon (disabled user) | El usuario "Anni" intentó autenticarse con la cuenta deshabilitada |
| Failed logon (admin users) | ¿Todos los eventos ocurrieron en PAWs o en Domain Controllers? |
| RDP logon for service account | Las service accounts solo corren servicios locales; un RDP no encaja |
| User added/removed from local group | Un admin agregó un SID a Administrators: ¿consultar a IT Ops o escalar? |
| Admin logon not from PAW | Los admins solo deberían conectarse desde la PAW: ¿consultar a IT Ops o escalar? |
| SSH Logins | root no se usa y está bloqueado para acceso remoto |

- Las respuestas posibles en el lab son "Nothing suspicious", "Consult with IT Operations" y "Escalate to a Tier 2/3 analyst". Hay que razonar con el contexto del entorno.
