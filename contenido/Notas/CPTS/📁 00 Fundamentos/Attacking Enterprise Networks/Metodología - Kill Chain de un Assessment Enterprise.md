---
tags:
  - methodology
  - pentest
  - enterprise
---
## Conceptos Clave (TL;DR)

* Este módulo es un **capstone**: integra todo el path en un assessment completo de red empresarial, desde el recon externo hasta el compromiso del dominio y el reporte.
* La cadena típica: **recon externo → explotación de servicio/web → acceso inicial → persistencia → enumeración interna → escalada → movimiento lateral → compromiso de AD → post-explotación → cierre**.
* La clave no es una técnica concreta sino **encadenar** hallazgos: cada acceso alimenta la siguiente fase (el loop iterativo de enumerar-explotar-escalar-pivotar).
* Documentar la ruta de ataque completa (attack path) es tan importante como lograrla, para el reporte y la reproducibilidad.

## Herramientas Clave

* **Todo el arsenal del path**: nmap/ffuf (recon), exploits/web (acceso), chisel/ligolo (pivoting), BloodHound/netexec (AD), mimikatz/impacket (credenciales).

## Metodología Paso a Paso

### Fase 1: External Information Gathering
Recon de la superficie externa: dominios, subdominios, servicios expuestos, web.

### Fase 2: Service/Web Exploitation → Initial Access
Explotar el vector externo (web/servicio) para obtener el primer foothold.

### Fase 3: Persistence & Internal Recon
Asegurar acceso y enumerar la red interna desde el pivote (hosts, AD, shares).

### Fase 4: PrivEsc & Lateral Movement
Escalar privilegios local, cosechar credenciales y moverse lateralmente hacia objetivos internos.

### Fase 5: AD Compromise & Post-Exploitation
Comprometer el dominio (Kerberoasting, ACLs, DCSync) y demostrar impacto.

### Fase 6: Engagement Closeout
Limpiar artefactos, documentar el attack path completo y redactar el reporte con hallazgos y remediación.

## Cheat Sheet de Comandos

```text
# Mapa mental del attack path (encadenar módulos del path)
External recon      -> Info Gathering Web + Footprinting
Foothold            -> Web Attacks / Attacking Common Apps / Services
Pivot               -> Pivoting, Tunneling & Port Forwarding
Internal enum       -> AD Enumeration & Attacks + NetExec
PrivEsc             -> Linux/Windows Privilege Escalation
Credentials         -> Password Attacks
Domain compromise   -> Kerberoasting / ACL Abuse / DCSync
Report              -> Documentation & Reporting

# Registrar el attack path (para el reporte)
# host/usuario -> técnica -> evidencia -> siguiente acceso
```

## "Gotchas" y Troubleshooting

* **Encadenar, no aislar**: El valor del capstone es conectar técnicas; cada credencial/host abre nuevas rutas — reenumerar siempre tras un nuevo acceso.
* **Documentación continua**: Anotar comandos, evidencias y el attack path a medida que avanzas; reconstruirlo al final pierde detalles.
* **Scope y OPSEC**: Aunque sea un lab, practicar el mindset real: no salir del scope, limpiar artefactos y medir impacto sin causar daño.
* **Referencias**: Cada fase remite a su módulo dedicado en estas notas; este documento es el "pegamento" metodológico, no un sustituto de ellos.
