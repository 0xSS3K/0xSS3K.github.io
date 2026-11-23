---
tags:
  - incidenthandling
  - killchain
  - mitre
  - thehive
---
## Conceptos Clave (TL;DR)

- **Cyber Kill Chain**, 7 fases: `Recon -> Weaponize -> Delivery -> Exploitation -> Installation -> C2 -> Actions on Objectives`.
- No es lineal: tras Installation el atacante vuelve a Recon para moverse lateralmente.
- Objetivo del defensor: cortar la cadena en la fase más temprana posible.
- **MITRE ATT&CK**: Tactic (objetivo) -> Technique (`T1003`) -> Sub-technique (`T1003.001`). Reportar con la sub-technique da más precisión.
- **Pyramid of Pain**: hash < IP < domain < artifacts < tools < TTPs. Las detecciones por TTP son las más difíciles de evadir.

## Fases de la Cyber Kill Chain

| # | Fase | Qué ocurre |
|---|---|---|
| 1 | Recon | Elige el objetivo y recopila información. **Pasivo**: LinkedIn, Instagram, ofertas de empleo (revelan AV, SO, tecnologías). **Activo**: escaneo de puertos, servicios y webs |
| 2 | Weaponize | **Se desarrolla el malware** y se embebe en un exploit o payload: liviano, que evada el AV/EDR, con persistencia y capacidad de cargar módulos |
| 3 | Delivery | Phishing (adjunto o link), web clonada, llamada, USB. Formatos típicos: `.bat .cmd .vbs .js .hta` |
| 4 | Exploitation | Se dispara el exploit o payload y se ejecuta código |
| 5 | Installation | Corre el stager. **Droppers** (instalan malware), **backdoors** (acceso persistente), **rootkits** (se ocultan) |
| 6 | C2 | Acceso remoto. Los grupos avanzados mantienen varias variantes de malware para volver si se contiene una |
| 7 | Action | Exfiltración, máximo privilegio, ransomware |

## MITRE ATT&CK

| Nivel | Qué es | Ejemplo |
|---|---|---|
| Tactic | Objetivo de alto nivel (columna de la matriz) | Initial Access, Persistence, Privilege Escalation |
| Technique | Método concreto | `T1105` Ingress Tool Transfer (wget, curl), `T1021` Remote Services (SSH, RDP, SMB) |
| Sub-technique | Implementación específica | `T1003.001` LSASS Memory, `T1021.002` SMB/Windows Admin Shares |

Usos para el analista: mapear eventos para entender la intención y el próximo paso, priorizar alertas sobre activos de alto valor y elegir la mitigación o contención.

### Ejemplo de mapeo (LockBit vía Confluence)

| Tactic | Technique | ID |
|---|---|---|
| Initial Access | Exploit Public-Facing Application | `T1190` |
| Execution | PowerShell | `T1059.001` |
| Persistence | Windows Service | `T1543.003` |
| Credential Access | LSASS Memory | `T1003.001` |
| Lateral Movement | RDP | `T1021.001` |
| Impact | Data Encrypted for Impact | `T1486` |

## Pyramid of Pain

| Indicador | Costo para el atacante |
|---|---|
| Hash values | Trivial |
| IP addresses | Easy |
| Domain names | Simple |
| Network/Host artifacts (registry keys, mutex, filenames; ej. `T1547.001` Run Keys) | Annoying |
| Tools | Challenging |
| TTPs (ej. PowerShell `T1059`, process injection `T1055`) | Tough |

- Bloquear la IP de un C2 (`T1071`) solo frena un poco al atacante, que cambia de servidor.

## Herramientas Clave

| Herramienta | Propósito |
|---|---|
| TheHive | Case management: centraliza alertas, crea cases, vincula alertas e importa las TTPs de ATT&CK. Lab en `http://<TARGET_IP>:9000` (`htb-analyst` / `P3n#31337@LOG`) |
| attack.mitre.org | Consultar los IDs de técnicas y sub-técnicas |

## "Gotchas" y Troubleshooting

- El malware se **desarrolla** en Weaponize, no en Delivery ni en Installation.
- En TheHive las alertas de Wazuh traen el rule ID (ej. `92105` "suspicious access to Windows admin shares") y en los tags la técnica MITRE.
