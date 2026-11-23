---
tags:
  - splunk
  - spl
  - siem
---
## Conceptos Clave (TL;DR)

- **Splunk**: plataforma para ingerir, indexar, analizar y visualizar machine data. Funciona como SIEM y para hunting.
- **SPL** (Search Processing Language): más de 100 comandos encadenados con `|`. El comando `search` va implícito al inicio.
- Acceso del lab: `http://<TARGET_IP>:8000` -> app **Search & Reporting**. Siempre ajustar el time picker (All time).

## Arquitectura

| Componente | Función |
|---|---|
| Universal Forwarder (UF) | Agente liviano que reenvía datos sin procesarlos |
| Heavy Forwarder (HF) | Parsea antes de reenviar, enruta por source o tipo, puede indexar localmente (FW, APIs) |
| HTTP Event Collector (HEC) | Recibe datos de apps directamente al indexer (token, JSON o raw) |
| Indexers | Reciben, organizan y almacenan en índices (directorios por antigüedad); resuelven las búsquedas |
| Search Heads | Coordinan las búsquedas e interfaz de usuario; **Knowledge Objects** (extraen campos sin tocar el índice), reportes, dashboards |
| Deployment Server | Distribuye configuraciones y apps a los forwarders |
| Cluster Master | Coordina indexers en cluster (replicación) |
| License Master | Licencias |

- **Apps**: soluciones completas (Splunkbase). **Technology Add-ons (TA)**: capa de recolección con extracción de campos (props y transforms).
- **Knowledge Objects**: fields, tags, event types, lookups, macros, data models, alerts.

## Cheat Sheet de Comandos

### Búsqueda básica
```text
search index="main" "UNKNOWN"
index="main" "*UNKNOWN*"
index="main" EventCode!=1
index="main" earliest=-7d EventCode!=1
```

### Comandos principales
```text
# fields: incluir o excluir campos
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | fields - User

# table / rename / dedup / sort
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | table _time, host, Image
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | rename Image as Process
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | dedup Image
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | sort - _time

# stats (filas por combinación) vs chart (una columna por valor)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=3 | stats count by _time, Image
index="main" sourcetype="WinEventLog:Sysmon" EventCode=3 | chart count by _time, Image

# eval: crear o redefinir campos
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | eval Process_Path=lower(Image)

# rex: extraer con regex (max_match=0 = todas las coincidencias). Los GUIDs de 4662 no se extraen solos
index="main" EventCode=4662 | rex max_match=0 "[^%](?<guid>{.*})" | table guid
```

### Lookups
```text
# malware_lookup.csv: columnas filename,is_malware (Settings -> Lookups -> Lookup table files)
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | rex field=Image "(?P<filename>[^\\\]+)$" | eval filename=lower(filename) | lookup malware_lookup.csv filename OUTPUTNEW is_malware | table filename, is_malware

# Alternativa con split/mvindex y sin duplicados
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | eval filename=mvdedup(split(Image, "\\")) | eval filename=mvindex(filename, -1) | eval filename=lower(filename) | lookup malware_lookup.csv filename OUTPUTNEW is_malware | table filename, is_malware | dedup filename, is_malware

# Ver el contenido de un lookup
| inputlookup malware_lookup.csv
```

### transaction y subsearch
```text
# Proceso creado (1) y conexión de red (3) del mismo Image en menos de 1 minuto
index="main" sourcetype="WinEventLog:Sysmon" (EventCode=1 OR EventCode=3) | transaction Image startswith=eval(EventCode=1) endswith=eval(EventCode=3) maxspan=1m | table Image | dedup Image

# Procesos raros: excluir los 100 más comunes
index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 NOT [ search index="main" sourcetype="WinEventLog:Sysmon" EventCode=1 | top limit=100 Image | fields Image ] | table _time, Image, CommandLine, User, ComputerName
```

### Identificar los datos disponibles
```text
| eventcount summarize=false index=* | table index
| metadata type=sourcetypes
| metadata type=sourcetypes index=* | table sourcetype
| metadata type=sources index=* | table source
sourcetype="WinEventLog:Security" | table _raw
sourcetype="WinEventLog:Security" | table *
sourcetype="WinEventLog:Security" | fields Account_Name, EventCode | table Account_Name, EventCode
sourcetype="WinEventLog:Security" | fieldsummary
index=* sourcetype=* | fieldsummary | where count < 100 | table field, count, distinct_count
index=* sourcetype=* | bucket _time span=1d | stats count by _time, index, sourcetype | sort - _time
index=* sourcetype=* | rare limit=10 index, sourcetype
index="main" | rare limit=20 useother=f ParentImage
index=* | sistats count by index, sourcetype, source, host
```

### Consultas de práctica (labs)
```text
# Cuenta con más TGT/TGS requests (4768 TGT, 4769 TGS)
index=* (EventCode=4768 OR EventCode=4769) | stats count by Account_Name | sort - count

# Equipos distintos accedidos por SYSTEM en 4624
index=* EventCode=4624 Account_Name=SYSTEM | stats dc(ComputerName) as hosts

# Cuentas con toda su actividad de login en menos de 10 minutos
index=* EventCode=4624 | stats count, min(_time) as first, max(_time) as last by Account_Name | eval span=last-first | where span<600 | sort - count
```

## Metodología Paso a Paso (UI)

- **Data inputs**: Settings -> Data inputs (files, HEC, forwarders, scripts).
- **Modos de búsqueda**: **Fast** para escanear rápido, **Verbose** para ver todos los campos.
- **Fields** en la barra lateral: Selected Fields (host, source, sourcetype) e Interesting Fields (presentes en al menos el 20% de los eventos) -> All fields.
- **Data Models**: Settings -> Knowledge -> Data Models (si aparece vacío, ejecutar una búsqueda antes). **Pivot** para hacer reportes sin SPL.

## "Gotchas" y Troubleshooting

- `fieldsummary` solo considera los eventos del rango de tiempo elegido: usar un rango amplio.
- `table *` genera tablas enormes; es mejor `fields` y luego `table` con los campos concretos.
- En la regex de `rex` las barras invertidas se triplican (`[^\\\]+`).
