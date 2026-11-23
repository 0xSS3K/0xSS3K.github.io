---
tags:
  - sigma
  - detection
  - chainsaw
  - splunk
  - sysmon
---
## Conceptos Clave (TL;DR)

- **Sigma**: formato genérico (YAML) para reglas de detección sobre **logs**. Portable: se convierte a la query de cualquier SIEM con **sigmac** (obsoleto) o **pySigma**.
- Se aplica a event logs con **Chainsaw** o **Zircolite** (sin SIEM), o se traduce a Splunk/Elastic/QRadar.

## Estructura de una regla

```yaml
title: Potential LethalHTA Technique Execution
id: ed5d72a6-...            # UUID v4
status: test                # stable / test / experimental / deprecated / unsupported
description: ...
references:
    - https://...
author: ...
date: 2018/06/07
tags:
    - attack.defense_evasion
    - attack.t1218.005
logsource:
    category: process_creation    # firewall, web, antivirus, process_access...
    product: windows              # windows, apache, linux...
    service: security             # sshd, applocker, security...
detection:
    selection:
        ParentImage|endswith: '\svchost.exe'
        Image|endswith: '\mshta.exe'
    condition: selection
falsepositives:
    - Unknown
level: high
```

- **logsource**: `category` (grupo de productos), `product` (producto), `service` (subconjunto).
- **Value modifiers** (tras `|`, encadenables): `contains`, `all` (une con AND en vez de OR), `startswith`, `endswith`, `re:` (regex).
- **Maps** (clave/valor) se unen con AND; **lists** con OR.
- **Condition**: `selection`, `and`/`or`/`not`, `all of them`, `1 of selection*`, paréntesis, conteos (ej. más de 3 por Workstation).

## Ejemplos

| Detección | Clave |
|---|---|
| LSASS credential dumping | Sysmon 10 (`process_access`): `TargetImage endswith \lsass.exe` + `GrantedAccess endswith 0x1010` (PROCESS_VM_READ 0x10 + QUERY_INFORMATION 0x400). Robusta: filtrar SourceImage benignos y rutas sospechosas (`\Temp\`, `\Users\Public\`, `\AppData\`) |
| Failed NTLM logins (brute force) | Security EventID **4776** (NTLM validation; Error Code != 0x0 = fallo), contar TargetUserName por Workstation > 3 |
| PowerShell command line larga | 4688 + NewProcessName endswith powershell/pwsh/cmd + `CommandLine|re: '.{1000,}'` |
| LethalHTA | ParentImage svchost.exe spawnea mshta.exe |
| LSASS dump via comsvcs/rundll32 | SourceImage rundll32.exe + CallTrace contiene comsvcs.dll |

## Cheat Sheet de Comandos

```powershell
# sigmac: traducir a PowerShell, Splunk, etc.
python sigmac -t powershell C:\Rules\sigma\regla.yml
python sigmac -t splunk C:\Rules\sigma\regla.yml -c .\config\splunk-windows.yml

# Ejecutar la query PowerShell traducida sobre un .evtx
Get-WinEvent -Path C:\Events\lab.evtx | where {($_.ID -eq "10" -and $_.message -match "lsass.exe" -and $_.message -match "0x1010")} | select TimeCreated,Id,Message
```

```powershell
# Chainsaw: aplicar reglas Sigma a event logs
.\chainsaw.exe hunt C:\Events\lab.evtx -s C:\Rules\sigma\regla.yml --mapping .\mappings\sigma-event-logs-all.yml
.\chainsaw.exe -h          # dump / hunt / lint / search / analyse
.\chainsaw.exe search -t 'Event.System.EventID: =4104' evtx/
```

## "Gotchas" y Troubleshooting

- **El mapping de Chainsaw es clave**: si un campo (ej. `NewProcessName`) no está en el mapping, la regla no matchea aunque sea correcta. Agregarlo al `.yml` de mapping.
- Al traducir con sigmac casi siempre hay que ajustar el config file para que la query sea usable en el SIEM.
- Sysmon event IDs para Sigma: 1 (process creation), 3 (network), 10 (process access), 11 (file creation), 13 (registry).
