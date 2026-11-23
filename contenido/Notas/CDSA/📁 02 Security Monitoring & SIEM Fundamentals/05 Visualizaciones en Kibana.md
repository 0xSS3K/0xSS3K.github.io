---
tags:
  - siem
  - kibana
  - dashboards
---
## Conceptos Clave (TL;DR)

- Un **dashboard** es un contenedor de visualizaciones.
- Todas las visualizaciones del módulo son de tipo **Table**: filtro por Event ID -> index `windows*` -> Rows con los campos `.keyword` -> Metric **Count**.
- Para agregaciones (Rows) se usan los campos `.keyword`; en la barra KQL, los campos normales.

## Metodología Paso a Paso

### Crear una visualización
1. `http://<TARGET_IP>:5601` -> menú -> **Dashboard** -> Create new dashboard -> **Create visualization**.
2. Time picker: **Last 15 years** -> Apply.
3. **Filter**: Event ID (`event.code`) y las condiciones extra.
4. **Index pattern**: `windows*`.
5. Verificar que el campo existe con el buscador de campos (ej. `user.name.keyword`).
6. Tipo: **Table** -> **Rows** (Top values del campo) -> **Metrics**: Count.
7. Save and return -> **Save** el dashboard.

### Visualizaciones del módulo

| Visualización | Filtro / Query | Rows |
|---|---|---|
| Failed logon (all users) | `event.code: 4625` + KQL `NOT user.name: *$ AND winlog.channel.keyword: Security` | `user.name.keyword`, `host.hostname.keyword`, `winlog.logon.type.keyword` |
| Failed logon (disabled users) | `event.code: 4625` + `winlog.event_data.SubStatus: 0xC0000072` | `user.name.keyword`, `host.hostname.keyword` |
| RDP exitoso de service accounts | `event.code: 4624` + `winlog.logon.type: RemoteInteractive` + KQL `user.name: svc-*` | `user.name.keyword`, `host.hostname.keyword`, `related.ip.keyword` (IP de origen) |
| Usuario agregado o quitado del grupo local Administrators | `event.code: 4732 OR 4733` + `group.name: Administrators` | `winlog.event_data.MemberSid.keyword`, `group.name.keyword`, `event.action.keyword`, `host.name.keyword` |

### Refinar una visualización
- Editar: lápiz del dashboard -> engranaje de la visualización -> **Edit lens**.
- Renombrar columnas (Name), ordenar resultados, agregar el logon type.
- Excluir hosts o usuarios con filtros negativos (NOT is).
- Excluir cuentas de equipo con KQL `NOT user.name: *$`.

## Cheat Sheet de Comandos

```text
# Excluir cuentas de equipo y quedarse solo con el canal Security
NOT user.name: *$ AND winlog.channel.keyword: Security

# Service accounts (convención del lab: empiezan con svc-)
user.name: svc-*

# Usuarios con "admin" en cualquier parte del nombre
user.name: *admin*
```

## "Gotchas" y Troubleshooting

- Las cuentas de servicio **nunca** deberían usarse para RDP, así que una de ellas haciendo RDP es sospechosa. Además suelen tener privilegios altos.
- Un usuario deshabilitado nunca logra loguearse. Si se usa con la password correcta, el 4625 trae SubStatus `0xC0000072`.
- Con agregaciones por tiempo, usar un **rango absoluto** (ej. 1 al 31 de enero). Si no, el bucket muestra intervalos semanales en lugar de diarios.
- Logon type `RemoteInteractive` = 10 = RDP.
