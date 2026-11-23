---
tags:
  - incidenthandling
  - preparation
  - hardening
---
## Conceptos Clave (TL;DR)

- Preparation tiene 2 objetivos: (1) establecer la capacidad de IH y (2) proteger y prevenir.
- Prerrequisitos: equipo capacitado, usuarios entrenados, políticas y documentación claras, y herramientas.
- **Jump bag**: kit de herramientas siempre listo para "grab and go".
- La documentación y la comunicación del IH van **fuera de la infraestructura** de la organización: hay que asumir que el dominio está comprometido y que el email se puede leer.
- Las medidas de protección no son tarea del IH, pero hay que conocerlas para saber dónde buscar evidencia.

## Documentación y políticas

- Contactos y roles del equipo de IH.
- Contactos de legal/compliance, management, IT, prensa, law enforcement, ISPs, facility management y del IR externo.
- Incident response policy, plan y procedures.
- Política de information sharing.
- **Baselines** (golden image) para detectar desviaciones de configuración.
- Diagramas de red.
- Asset management database.
- Cuentas privilegiadas de uso bajo demanda: se habilitan al confirmar el incidente y se deshabilitan al terminar, con reset de password.
- Compras urgentes sin el procurement completo.
- Cheat sheets forenses.
- Notificaciones legales: por ejemplo, un breach de datos de clientes bajo GDPR tiene plazo de reporte.
- Durante el incidente, cada nota lleva timestamp, actividad, resultado y quién la hizo (who, what, when, where, why, how).

## Herramientas Clave (jump bag)

- Forensic workstation por cada miembro (sin AV).
- Adquisición y análisis de imágenes de disco.
- Captura y análisis de memoria.
- Live response.
- Análisis de logs.
- Captura y análisis de tráfico de red.
- Cables, switches, **write blockers**, discos para las imágenes, destornilladores y pinzas.
- Creador de **IOCs** y búsqueda de IOCs en toda la organización.
- Formularios de **chain of custody**.
- Software de cifrado.
- Sistema de tickets.
- Instalación segura para almacenar e investigar.
- Sistema de IH independiente.

## Medidas de protección

| Medida | Detalle |
|---|---|
| **DMARC** | Sobre SPF y DKIM. Rechaza emails que suplantan a nuestro dominio. Testear bien: puede bloquear correo legítimo. Filtrar el header DMARC de dominios ajenos genera FPs con servicios que envían "on behalf of" |
| Endpoint hardening | Baselines CIS y Microsoft |
| EDR | Que se integre con **AMSI** (visibilidad de scripts ofuscados antes de ejecutarse) |
| Network | Segmentación, nada interno expuesto salvo la DMZ, IDS/IPS con **SSL/TLS interception**, **802.1x** (en Entra ID, Conditional Access) |
| PIM / MFA | Robar credenciales privilegiadas es la escalada más común en AD. Usar passphrases y MFA en todo acceso admin |
| Vuln scanning | Remediar High y Critical. Si no se puede parchear, segmentar |
| User awareness | Pruebas sorpresa (phishing, USBs) |
| AD assessment | Mirar AD como un atacante para eliminar escaladas de un paso |
| Purple team | El red team informa al blue team: prueba logging, detección y playbooks |

Hardening de endpoints que funciona:
- Deshabilitar LLMNR/NetBIOS.
- LAPS y quitar admin a los usuarios normales.
- PowerShell en **ConstrainedLanguage** mode.
- ASR rules (Defender).
- Whitelisting, o al menos bloquear la ejecución desde Downloads, Desktop y AppData, y los scripts `.hta .vbs .cmd .bat .js`. Ojo con los **LOLBins**.
- Host firewall: bloquear workstation-to-workstation y el tráfico saliente de LOLBins.

## "Gotchas" y Troubleshooting

- "Password1!" o "Summer2021!" cumplen la complejidad, pero se adivinan fácil (están en las wordlists).
- Las baselines permiten detectar cambios sospechosos respecto del golden image (True).
- Mecanismo contra phishing que suplanta a nuestro dominio: **DMARC**.
