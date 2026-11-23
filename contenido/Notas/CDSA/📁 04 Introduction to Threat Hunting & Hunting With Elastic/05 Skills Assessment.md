---
tags:
  - threathunting
  - elastic
  - kql
  - skillsassessment
---
## Conceptos Clave (TL;DR)

- Stuxbot, ronda 2. Nuevos TTPs:
  1. Deja herramientas en `C:\Users\Public` (**T1570** Lateral Tool Transfer).
  2. Persiste con **Run keys** (**T1547.001**).
  3. Se mueve lateralmente a los DCs con **PowerShell Remoting** (WinRM).

## Metodología Paso a Paso

| Hunt | Evento | Campos |
|---|---|---|
| 1 - Tools en `C:\Users\Public` | Sysmon 11 (FileCreate) | `file.path`, `file.name`, `user.name` |
| 2 - Run keys | Sysmon 13 (Registry value set) | `registry.path`, `registry.value`, `process.name` |
| 3 - PowerShell Remoting hacia DC1 | Sysmon 1/3 en DC1 con `wsmprovhost.exe` (proceso host de PS Remoting), conexiones a 5985/5986, 4624 tipo 3 | `host.hostname`, `winlog.user.name`, `process.parent.name` |

## Cheat Sheet de Comandos

```text
# Hunt 1: archivos creados en C:\Users\Public
event.code:11 AND file.path:*Users\\Public*

# Hunt 2: persistencia por Run keys (ordenar por @timestamp ascendente para ver la primera)
event.code:13 AND registry.path:*CurrentVersion\\Run*

# Hunt 3: PowerShell Remoting (WinRM) hacia DC1
host.hostname:DC1 AND process.parent.name:"wsmprovhost.exe"
host.hostname:DC1 AND process.name:"wsmprovhost.exe"
event.code:3 AND destination.port:(5985 OR 5986)
```

## "Gotchas" y Troubleshooting

- En KQL, las barras invertidas de las rutas se escapan (`\\`) o se reemplazan por wildcards (`*Public*`).
- En un hunt por "la primera acción", ordenar la tabla por `@timestamp` en orden ascendente.
- PS Remoting en el destino se ve como `wsmprovhost.exe`; el usuario aparece en `winlog.user.name` o `user.name`.
