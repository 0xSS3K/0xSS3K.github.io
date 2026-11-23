---
tags:
  - incidenthandling
  - containment
  - recovery
---
## Conceptos Clave (TL;DR)

- Se entra a esta etapa con la investigación terminada y el impacto entendido.
- El containment se **coordina en todos los sistemas a la vez**. Contener por partes alerta al atacante.
- **Short-term**: mínima huella, ganar tiempo y preservar evidencia. **Long-term**: cambios persistentes.
- **Eradication**: eliminar la causa raíz y los restos del ataque.
- **Recovery**: volver a producción con monitoreo intenso.

## Metodología Paso a Paso

### Containment

| Tipo | Ejemplos |
|---|---|
| Short-term | Aislar en una VLAN, desconectar el cable, redirigir el DNS del C2 a un sistema propio o inexistente (sinkhole) |
| Long-term | Cambiar passwords, reglas de firewall, HIDS, **aplicar parches**, apagar sistemas |

- En el short-term se toman **imágenes forenses**, porque el sistema sigue casi intacto (sub-stage de backup).
- Si hay que apagar un sistema, comunicarlo al negocio y pedir permiso.

### Eradication
- Remover el malware, reconstruir sistemas y restaurar desde backup.
- Parches adicionales y hardening, también en el resto de la red.

### Recovery
- El negocio verifica los sistemas y estos vuelven a producción.
- Monitorear de cerca:
  - Logons inusuales (cuentas que nunca se habían logueado ahí).
  - Procesos inusuales.
  - Cambios en el registry en ubicaciones típicas de malware.
- En incidentes grandes puede tardar meses: primero quick wins, luego cambios de largo plazo.

## "Gotchas" y Troubleshooting

- **Aplicar un parche es long-term containment**, no short-term.
- Que un sistema esté parcheado no significa que el incidente terminó.
- Si en recovery siguen apareciendo IOCs, se vuelve a **Investigation**.
