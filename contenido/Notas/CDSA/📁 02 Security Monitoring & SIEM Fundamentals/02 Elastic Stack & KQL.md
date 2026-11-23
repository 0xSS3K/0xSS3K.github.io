---
tags:
  - siem
  - elastic
  - kibana
  - kql
---
## Conceptos Clave (TL;DR)

- **Elastic Stack**: Elasticsearch + Logstash + Kibana + Beats.
- Flujo: `Beats -> Logstash -> Elasticsearch -> Kibana` o `Beats -> Elasticsearch -> Kibana`. En entornos grandes se agregan Kafka, RabbitMQ o Redis como buffer, y nginx para seguridad.
- El analista trabaja en **Kibana** con **KQL** (Kibana Query Language), usando pares `field:value`.
- Preferir los campos **ECS** (`event.code`) a los de Winlogbeat (`winlog.event_id`).

## Herramientas Clave

| Componente | Función |
|---|---|
| Elasticsearch | Motor de búsqueda distribuido basado en JSON con API REST: indexa, almacena y consulta |
| Logstash | Input (archivo, TCP, syslog) -> filter (transforma y enriquece) -> output (a Elasticsearch) |
| Kibana | Visualización, Discover, dashboards |
| Beats | Shippers livianos instalados en los hosts (Winlogbeat, Filebeat) |

## Metodología Paso a Paso

### Identificar campos y valores disponibles
1. **Free text** en Discover: buscar `"4625"` y ver qué campos aparecen (`event.code`, `winlog.event_id`, `@timestamp`). Para el valor de cuenta deshabilitada, buscar `"0xC0000072"` y encontrar `winlog.event_data.SubStatus`.
2. **Documentación**: ECS reference, ECS event fields, Winlogbeat fields (winlog, ECS, security module) y Filebeat fields.

- `event.code` es ECS; `winlog.event_id` es de Winlogbeat.
- `@timestamp` es la hora del evento original, distinta de `event.created`.

### Por qué usar ECS
- Vista unificada de todas las fuentes con los mismos nombres de campo.
- Queries más simples.
- Mejor correlación (misma IP en red, firewall y endpoint).
- Visualizaciones consistentes y compatibilidad con Elastic Security y ML.

## Cheat Sheet de Comandos

```text
# Estructura básica: field:value
event.code:4625

# Free text (en todos los campos)
"svc-sql1"

# Operadores lógicos: AND, OR, NOT, paréntesis
event.code:4625 AND winlog.event_data.SubStatus:0xC0000072

# Comparación: :  :>  :>=  :<  :<=  :!
event.code:4625 AND winlog.event_data.SubStatus:0xC0000072 AND @timestamp >= "2023-03-03T00:00:00.000Z" AND @timestamp <= "2023-03-06T23:59:59.999Z"

# Wildcards
event.code:4625 AND user.name: admin*
event.code:4625 AND user.name: *admin*

# Excluir cuentas de equipo (terminan en $)
NOT user.name: *$ AND winlog.channel.keyword: Security

# Service accounts (svc-*) con RDP exitoso
event.code:4624 AND winlog.logon.type:"RemoteInteractive" AND user.name: svc-*
```

## "Gotchas" y Troubleshooting

- **Time picker**: siempre poner "Last 15 years" (o un rango absoluto) y Apply. Si no, no aparecen datos.
- Index pattern de los labs: `windows*`.
- SubStatus `0xC0000072` en un 4625 significa cuenta deshabilitada. Si aparece, alguien conoce las credenciales de esa cuenta.
- En KQL **no** se usa `.keyword`; en agregaciones y visualizaciones **sí**.
- Kibana tarda de 3 a 5 minutos en levantar tras el spawn: `http://<TARGET_IP>:5601`.
