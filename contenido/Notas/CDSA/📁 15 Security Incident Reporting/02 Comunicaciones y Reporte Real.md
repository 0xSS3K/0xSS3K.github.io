---
tags:
  - reporting
  - comunicaciones
  - casopractico
---
## Conceptos Clave (TL;DR)

- Comunicación efectiva = confianza de stakeholders, coordinación/eficiencia y compliance regulatorio.
- Internas (notificación inmediata, updates regulares, feedback loop) y externas (afectados, public statement sin jerga, reguladores como el ICO con sus plazos).

## Dimensiones de los canales de comunicación

Seguridad:
- **Encryption** end-to-end.
- **Authentication/Authorization** (MFA).
- **Data integrity** (hashing criptográfico).
- **Ephemeral communications** (mensajes autodestructivos para lo sensible).
- **Air-gapped** si se sospecha que el canal principal está comprometido.

Regulatorio:
- Data privacy laws (GDPR).
- Breach notification mandates (plazos).
- Record-keeping (equilibrio con lo ephemeral).
- Cross-border (data sovereignty).
- Chain of custody (para que la evidencia sea admisible).

## Caso real (SampleCorp, INC2019-0422-022, P2 High, Resolved)

- **Acceso inicial**: atacante conecta su equipo a un puerto Ethernet (sin network access controls) y recibe IP interna (`192.168.220.66`, el C2).
- **WKST01**: compromiso por un `cv.pdf` abierto con un Acrobat Reader desactualizado (Thunderbird -> Adobe Reader 10 -> comandos maliciosos). `cmd.exe`/`powershell.exe` spawneados desde `wmiprvse.exe`. PowerShell con **doble encoding** (bypass) -> decodificado -> ligado a **Metasploit** (confirmado en VirusTotal: `metacoder`, `shikata`).
- **HR01**: buffer overflow en una app propietaria en el puerto `31337`; el shellcode (analizado con `scdbg`) conecta de vuelta al atacante en `4444`. Base de datos sin cifrar con SSNs.
- **IOCs**: C2 `192.168.220.66`; `cv.pdf` SHA256 `ef59d70...`.
- **Root cause**: sin network access controls, Acrobat Reader desactualizado, buffer overflow en app propietaria, mala segmentación, falta de awareness de phishing.
- **Respuesta**: VLAN segmentation para aislar, host security solution para recolectar datos, firewall bloquea el C2, reset de credenciales, revocación de API keys, malware removal + verificación heurística, parches (staged), restore desde backups validados (integridad SHA-256).
- **Lessons learned**: network access controls, email filtering, segmentación, zero-trust, security awareness training.

## "Gotchas" y Troubleshooting

- El Executive Summary suele ser lo único que leen muchos stakeholders: tiene que ser claro y sin jerga.
- Cada afirmación técnica debe respaldarse con evidencia (hashes, screenshots, logs).
