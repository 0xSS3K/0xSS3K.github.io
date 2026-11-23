---
tags:
  - report
  - types
---

## Conceptos Clave (TL;DR)

- El **tipo de reporte** depende directamente del **tipo de assessment** ejecutado: Vulnerability Assessment, Penetration Test, o assessments inter-disciplinarios (Cloud, IoT, Web App, Hardware, Purple Team).
- Toda evaluación se clasifica por **perspectiva** (Internal vs External) y por **nivel de conocimiento previo**: Black Box (sin info), Grey Box (IPs/CIDR en scope), White Box (credenciales, código fuente, configs).
- El ciclo de vida del reporte es: **Draft Report → revisión con cliente → Final Report → (opcional) Post-Remediation Report → (opcional) Attestation Report**.
- Existen **deliverables adicionales** al reporte técnico: Slide Deck (ejecutivo/técnico), Spreadsheet of Findings (tabular, sin narrativa), y Vulnerability Notifications (alertas out-of-band para hallazgos críticos).

## Herramientas Clave

| Herramienta / Recurso | Propósito en este contexto |
|---|---|
| Have I Been Pwned (HIBP) | Verificar si emails corporativos aparecen en breaches conocidos (fase OSINT) |
| Shodan | Identificar recursos/activos expuestos públicamente (fase OSINT) |
| Intelx | Búsqueda de información filtrada/expuesta (fase OSINT) |
| Google Dorks | Buscar emails/documentos filtrados en sitios como Pastebin |

> Nota: el texto recalca que las herramientas OSINT son volátiles; no depender de una sola, correr varias y comparar resultados.

## Metodología Paso a Paso

### Fase 1 — Clasificar el tipo de Assessment (antes de iniciar)
Define qué se va a probar y cómo se va a reportar.
- **Vulnerability Assessment**: solo escaneo automatizado (auth o unauth), sin explotación. El objetivo es validar falsos positivos vs reales, no obtener foothold.
- **Penetration Test**: va más allá del escaneo, explota activamente. Puede ser:
  - **Black Box**: solo nombre de la empresa (external) o conexión de red (internal).
  - **Grey Box**: IPs/CIDR en scope.
  - **White Box**: credenciales, código fuente, configuraciones.
  - **Evasivo / Híbrido**: empieza sigiloso y aumenta "ruido" para medir tiempo de detección del Blue Team; una vez detectado, normalmente se pasa a modo non-evasive.
  - **Full Evasive**: se busca permanecer indetectado todo el engagement (simula APT); puede extenderse meses.
- **Internal vs External**: External = perspectiva de atacante anónimo en internet contra activos públicos. Internal = perspectiva desde dentro del firewall (anónimo o autenticado), enfocado en foothold + privesc horizontal/vertical + movimiento lateral + compromiso de AD.

### Fase 2 — Identificar si requiere enfoque Inter-Disciplinario
Determina si necesitas conocimiento especializado adicional al de network/app pentester:
- **Purple Team**: pentester + incident responder, valida si el SOC detecta correctamente el ataque simulado.
- **Cloud-Focused**: requiere conocimiento de arquitectura cloud para interpretar el abuso de secretos/keys, contenedores y serverless.
- **IoT Testing**: cubre 3 capas (network, cloud, application) + posible capa de hardware.
- **Web Application**: puede ser solo-app (auth/role-based) o app + infraestructura subyacente (requiere pivotar a AD/red).
- **Hardware Testing**: aplica a IoT, laptops, kiosks, ATMs. **Definir Rules of Engagement sobre testing destructivo ANTES de iniciar.**

### Fase 3 — Recolección OSINT (solo si aplica al scope, típicamente External)
Tipos de información a recolectar (cubierto en otros módulos, fuera de este alcance):
- Registros públicos DNS y de propiedad de dominio
- Direcciones de correo (cross-check en breach dumps)
- Subdominios
- Proveedores de terceros (third-party vendors)
- Dominios similares (typosquatting)
- Recursos cloud públicos

### Fase 4 — Ciclo de vida del documento (Reporting)
1. **Draft Report**: se entrega primero, se da tiempo al cliente para revisarlo solo, luego se agenda sesión de revisión conjunta (Q&A, management response, ajuste de lenguaje).
2. **Final Report**: se emite tras confirmar conformidad del cliente. Necesario porque muchas firmas de auditoría **no aceptan un draft** para cumplimiento.
3. **Post-Remediation Report** (si aplica, frecuente en compliance como PCI):
   - Reprobar ÚNICAMENTE los findings y hosts originales, NO repetir todo el assessment.
   - Definir un límite de tiempo razonable entre el assessment original y el retest.
   - Documentar explícitamente en el reporte cuánto tiempo pasó y que es un "point in time check" sobre los hosts/findings originales únicamente.
4. **Attestation Report/Letter** (si el cliente lo solicita para terceros/vendors):
   - NO incluye detalles técnicos, credenciales ni secretos.
   - Solo número de findings, enfoque usado y comentarios generales.
   - Extensión: 1-2 páginas.

### Fase 5 — Deliverables adicionales (paralelos al reporte)
- **Slide Deck**: ajustar lenguaje según audiencia (técnica vs ejecutiva). Usar anécdotas/casos reales del mismo sector del cliente para mantener atención (sin caer en fear-mongering).
- **Spreadsheet of Findings**: formato tabular de todos los campos del finding, sin narrativa/executive summary. Útil para que el cliente importe a su ticketing system. Usar pivot tables para priorizar por severidad/categoría.
- **Vulnerability Notification (out-of-band)**: emitir de inmediato cuando se descubre un hallazgo crítico explotable.
  - **Umbral mínimo obligatorio**: RCE no autenticado expuesto a internet, exposición de datos sensibles, o credenciales débiles/default que permitan lo anterior.
  - Definir con el cliente en el kickoff si quieren TODOS los High/Critical (o incluso Medium) reportados out-of-band.
  - Contenido: mínimo de "fluff", solo los detalles técnicos necesarios + evidencia reproducible por el equipo técnico del cliente.

## Cheat Sheet de Comandos

No aplica — el texto fuente corresponde a metodología de reporting/documentación y tipos de assessment, no contiene comandos técnicos, sintaxis de herramientas ni IPs/dominios de ejemplo.

## "Gotchas" y Troubleshooting

- **Draft vs Final**: algunas firmas de auditoría/compliance NO aceptan un Draft Report como evidencia válida; siempre se debe emitir un Final Report.
- **Post-Remediation — riesgo de "scope creep"**: si el retest se hace meses/años después, se pierde la comparación "apples to apples" porque el entorno cambió demasiado.
- **Post-Remediation — loop infinito**: si durante el retest se revisa todo el entorno (no solo los hosts originales) y se descubren nuevos hosts afectados, se puede caer en un ciclo sin fin de remediation testing.
- **Post-Remediation — alcance de vuln scans**: correr nuevos vulnerability scans grandes durante el retest descontrola el scope rápidamente (aparecerán hallazgos nuevos no relacionados).
- **Presión del cliente en remediación tardía**: si el tiempo entre assessment y retest se alarga, el cliente puede presionar para modificar severidades. Postura correcta: ser claro sobre límites éticos sin insinuar deshonestidad, y ofrecer alternativas (ej. plan de remediación documentado con fecha límite justificada, aceptado por muchos auditores en vez de "cerrar" el finding).
- **Evasive Testing**: una vez que el Blue Team detecta al equipo, normalmente el cliente solicita pasar a modo non-evasive para el resto del engagement — anticipar este cambio de fase.
- **Hardware Testing destructivo**: definir explícitamente en el Rules of Engagement si se permite testing destructivo (ej. desoldering de chips) ANTES de iniciar; el cliente puede esperar el dispositivo de vuelta funcional.
- **Attestation Report**: error común sería incluir detalles técnicos/credenciales — el propósito de este documento es exactamente lo opuesto (uso externo/vendors).
- **Spreadsheet of Findings**: no debe contener executive summary ni narrativas — es puramente tabular para tracking interno del cliente.
- **OSINT tooling**: el texto advierte explícitamente que el panorama de herramientas OSINT es volátil (cambia con el tiempo); no fiarse de un único tool/API.