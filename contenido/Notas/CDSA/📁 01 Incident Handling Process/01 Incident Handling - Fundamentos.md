---
tags:
  - incidenthandling
  - fundamentos
  - nist
---
## Conceptos Clave (TL;DR)

- **Event**: cualquier acción en un sistema o red (enviar un email, un click, que el firewall permita una conexión).
- **Incident**: event con consecuencia negativa (caída de un sistema, acceso no autorizado a datos).
- **IT Security Incident**: event con intención clara de causar daño (robo de datos o fondos, acceso no autorizado, instalación de malware o RAT).
- **Incident Handling (IH)**: conjunto definido de procedimientos para gestionar y responder a incidentes de seguridad.
- El IH no se limita a intrusiones: también cubre insiders maliciosos, problemas de disponibilidad y pérdida de propiedad intelectual.
- Algunos eventos sospechosos se tratan como incidente hasta que se demuestre lo contrario.
- Referencia principal: **NIST SP 800-61** (Computer Security Incident Handling Guide).

## Equipo de IH

- Objetivo: minimizar el robo de información y la interrupción de servicios mediante **investigation** y **remediation**.
- **Prioritization**: los incidentes más severos reciben recursos de inmediato. Los menores igual requieren una investigación inicial para confirmar si son incidentes.
- **Incident Manager** (SOC manager, CISO/CIO o un proveedor externo de confianza):
  - Tiene mandato para exigir acciones a cualquier empleado.
  - Es el único punto de comunicación.
  - Hace seguimiento de las actividades y de su estado.

## Incidentes reales por vector

| Vector | Caso | Causa raíz |
|---|---|---|
| Leaked credentials | Colonial Pipeline | Password filtrada de una cuenta VPN inactiva **sin MFA** |
| Default/weak creds | Mirai (2016), LogicMonitor (2023) | IoT con `admin/admin`; el proveedor asignaba passwords débiles |
| Unpatched | Equifax 2017 (CVE-2017-5638, Apache Struts), WannaCry 2017 (EternalBlue, MS17-010) | Parche publicado y no aplicado |
| Insider | Cash App / Block (2021) | Abuso de acceso legítimo, poco monitoreo interno |
| Phishing/SE | US Interior Dept. (evil twin Wi-Fi), Twitter 2020 | Ingeniería social |
| Supply chain | SolarWinds Orion (2020) | Backdoor en el build y en los updates |

## Tipos de reportes

- **Incident-specific**: narran un ataque paso a paso, alineado con la Kill Chain y ATT&CK (Initial Access -> Impact). Ej.: The DFIR Report.
- **Global IR reports**: agregan cientos de incidentes para mostrar tendencias. Ej.: Unit 42 2025 (86% con business disruption).
