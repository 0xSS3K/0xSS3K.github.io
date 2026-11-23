---
tags:
  - threathunting
  - cti
  - glosario
---
## Conceptos Clave (TL;DR)

| Término | Definición |
|---|---|
| Adversary | Entidad que busca entrar a la organización para cumplir sus objetivos (dinero, información, IP). Tipos: cyber criminals, insiders, hacktivists, state-sponsored |
| APT | Grupo organizado o estatal con muchos recursos que opera durante largos periodos. "Advanced" se refiere a la planificación, no necesariamente a la técnica; "Persistent", a su persistencia y recursos |
| TTPs | **Tactics** = el por qué (objetivo); **Techniques** = el cómo (método general); **Procedures** = la receta paso a paso |
| Indicator | Dato técnico más **contexto**. Sin contexto vale poco |
| Threat | **Intent + Capability + Opportunity** |
| Campaign | Conjunto de incidentes con TTPs y objetivos similares |
| IOC | Artefacto de una intrusión: hashes, IPs, URLs, dominios, nombres de archivo |

## Pyramid of Pain (David Bianco)

| Nivel | Indicador | Por qué |
|---|---|---|
| 1 | Hash values | Cambiar un byte cambia el hash |
| 2 | IP addresses | Spoofing, VPN, proxies, TOR |
| 3 | Domain names | DGAs, dynamic DNS |
| 4 | Network/Host artifacts | Network: patrones de tráfico, headers, User-Agents, uso raro de protocolos. Host: registry, rutas, procesos, DLLs, memoria. Difíciles de cambiar sin afectar la operación |
| 5 | Tools | Malware, exploits, frameworks C2 (los avanzados usan tools propias) |
| 6 | TTPs | Lo más valioso y lo más caro de cambiar para el atacante |

## Diamond Model of Intrusion Analysis

- Autores: Caltagirone, Pendergast y Betz.
- Cuatro vértices conectados en ambos sentidos: **Adversary**, **Capability** (TTPs, malware), **Infrastructure** (servers, dominios, IPs, botnets) y **Victim**.
- Ejemplo: un grupo criminal (adversary) usa spear-phishing con un banking trojan (capability), enviado desde una botnet (infrastructure), contra un banco (victim).
- Diferencia con la Kill Chain: la Kill Chain describe las **etapas** del ataque; el Diamond Model describe los **componentes** y cómo se relacionan. Se complementan.
