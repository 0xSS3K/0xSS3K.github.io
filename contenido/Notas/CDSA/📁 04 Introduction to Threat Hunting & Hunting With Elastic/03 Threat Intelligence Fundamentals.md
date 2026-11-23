---
tags:
  - cti
  - threatintel
---
## Conceptos Clave (TL;DR)

- **CTI** (Cyber Threat Intelligence): lleva la defensa de reactiva a **proactiva** y provee insights al SOC.
- Cuatro principios: **Relevance**, **Timeliness**, **Actionability** y **Accuracy**. Si hay dudas sobre la exactitud, se marca con un nivel de confianza.
- CTI es **predictiva** (dónde, cuándo, cómo y para qué atacará el adversario). Threat hunting es **reactivo y proactivo**. Se retroalimentan, pero no se sustituyen.
- Tres tipos: **Strategic**, **Operational** y **Tactical**.

## Principios de la CTI

| Principio | Significado |
|---|---|
| Relevance | Que aplique a nuestra organización (una vulnerabilidad en software que no usamos es menos urgente) |
| Timeliness | El valor decae con el tiempo; los indicadores viejos pierden relevancia |
| Actionability | Debe derivar en una acción. Si no, es un "self-licking ice cream cone" |
| Accuracy | Verificar antes de difundir; si no es seguro, indicar la confianza |

## Tipos de inteligencia

| Tipo | Audiencia | Responde | Ejemplo |
|---|---|---|---|
| Strategic | C-suite, VPs | **Who? Why?** | Informe sobre APT28: campañas, motivaciones, objetivos y evolución |
| Operational | Mandos medios | **How? Where?** | Campaña de REvil: acceso inicial, lateral movement, ejecución del ransomware |
| Tactical | Defensores (SOC) | Acción inmediata | IPs, dominios, hashes, rutas, registry keys, mutex de REvil |

- Se representan como un Venn: se solapan, y lo táctico alimenta lo operacional y lo estratégico.

## Metodología Paso a Paso (leer un reporte táctico)

1. **Alcance y narrativa**: de qué trata y si es relevante para nuestra organización.
2. **Identificar y clasificar IOCs**:
   - Red: IPs, dominios.
   - Host: hashes, registry.
   - Email: remitentes, asuntos.
   - Otros: mutex, hashes de certificados SSL, llamadas a APIs, User-Agents, headers y patrones DNS.
   - Enriquecer con geolocalización, WHOIS y dominios asociados.
3. **Lifecycle del ataque**: TTPs mapeadas a ATT&CK para anticipar el siguiente paso.
4. **Validar IOCs**: contrastar con VirusTotal y AlienVault OTX. Considerar su antigüedad, que una IP de cloud puede ser compartida, la fiabilidad de la fuente, whitelists previas y la tasa de FPs.
5. **Integrar a la infraestructura**: firewall, EDR, IDS/IPS, gateway de email. Si bloquear afecta al negocio, alertar en lugar de bloquear. Pasar por change management.
6. **Hunting proactivo**: buscar los IOCs **y las TTPs** (ej. Emotet usa PowerShell, así que buscar PowerShell sospechoso aunque no coincida con ningún IOC).
7. **Monitoreo continuo y compartir**: los hits disparan el IR. Compartir los IOCs nuevos con ISACs/ISAOs.

## "Gotchas" y Troubleshooting

- Entregar una IP sin contexto al SOC **no** es útil.
- Ante un incidente, el equipo de CTI debe **contactar al incident handler** y **aportar más IOCs y TTPs asociados**, no IOCs sin verificar.
- Bien curada, la CTI aporta **insight sobre las operaciones del adversario**.
