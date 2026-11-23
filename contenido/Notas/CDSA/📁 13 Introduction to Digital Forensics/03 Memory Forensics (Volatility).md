---
tags:
  - dfir
  - memoryforensics
  - volatility
---
## Conceptos Clave (TL;DR)

- Memory forensics = análisis de la RAM: conexiones, procesos, DLLs, drivers, handles, registry en memoria, credenciales, malware.
- Metodología SANS (6 pasos): identificar y verificar procesos -> DLLs/handles -> actividad de red -> code injection -> rootkits -> extraer lo sospechoso.
- **Volatility** es la herramienta. v2 necesita **profile**; v3 lo autodetecta.

## Plugins (Volatility v2)

| Plugin | Uso |
|---|---|
| imageinfo | Sugerir el profile |
| pslist | Procesos activos (lista EPROCESS enlazada) |
| psscan | Procesos por pool scanning (encuentra los **ocultos/unlinked por rootkits**) |
| pstree | Árbol de procesos |
| netscan / connscan | Conexiones (connscan: también terminadas) |
| malfind | Código inyectado (PAGE_EXECUTE_READWRITE) |
| handles | Handles (`--object-type=Key/File/Process`) |
| svcscan | Servicios |
| dlllist | DLLs cargadas por un proceso |
| hivelist | Hives de registry en memoria |
| cmdline | Argumentos de línea de comandos |
| yarascan | Escanear con reglas YARA (`-U` patrón, `-y` archivo) |

## Cheat Sheet de Comandos

```bash
# Volatility 2
vol.py -f mem.vmem imageinfo
vol.py -f mem.vmem --profile=Win7SP1x64 pslist
vol.py -f mem.vmem --profile=Win7SP1x64 psscan      # detecta procesos ocultos por rootkit
vol.py -f mem.vmem --profile=Win7SP1x64 netscan
vol.py -f mem.vmem --profile=Win7SP1x64 malfind --pid=608
vol.py -f mem.vmem --profile=Win7SP1x64 handles -p 1512 --object-type=File
vol.py -f mem.vmem --profile=Win7SP1x64 svcscan
vol.py -f mem.vmem --profile=Win7SP1x64 dlllist -p 1512
vol.py -f mem.vmem --profile=Win7SP1x64 hivelist

# Volatility 3 (sin profile)
python vol.py -q -f PhysicalMemory.raw windows.info
python vol.py -q -f PhysicalMemory.raw windows.pslist
python vol.py -q -f PhysicalMemory.raw windows.malfind
python vol.py -q -f PhysicalMemory.raw windows.netscan
```

## Rootkits (DKOM)

- **EPROCESS**: estructura de cada proceso; `ActiveProcessLinks` es una lista doblemente enlazada (**flink** = siguiente, **blink** = anterior).
- **DKOM** (Direct Kernel Object Manipulation): el rootkit desenlaza su proceso de la lista para ocultarlo de `pslist`.
- **psscan** no depende de la lista enlazada, así que encuentra el proceso oculto (ej. `test.exe` que no aparece en pslist pero sí en psscan).

## Análisis con strings

```bash
# IPv4
strings mem.vmem | grep -E "\b([0-9]{1,3}\.){3}[0-9]{1,3}\b"
# Emails
strings mem.vmem | grep -oE "\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}\b"
# cmd/powershell/bash
strings mem.vmem | grep -E "(cmd|powershell|bash)[^\s]+"
```
