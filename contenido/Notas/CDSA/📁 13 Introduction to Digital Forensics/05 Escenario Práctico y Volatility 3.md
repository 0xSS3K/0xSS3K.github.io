---
tags:
  - dfir
  - volatility3
  - casopractico
---
## Conceptos Clave (TL;DR)

- Escenario práctico integrando Autopsy (disco), Volatility 3 (memoria) y EZ Tools (triage).
- Caso con WannaCry: procesos `tasksche.exe`, `@WanaDecryptor@`, `taskhsvc.exe`; archivos `.WNCRYT`; dominio killswitch `iuqerfsodp9ifjaposdfjhgosurijfaewrwergwea.com`.

## Volatility 3 (sin profile)

```cmd
python vol.py -q -f PhysicalMemory.raw windows.info       # OS y kernel
python vol.py -q -f PhysicalMemory.raw windows.pslist
python vol.py -q -f PhysicalMemory.raw windows.pstree
python vol.py -q -f PhysicalMemory.raw windows.malfind    # código inyectado
python vol.py -q -f PhysicalMemory.raw windows.netscan
python vol.py -q -f PhysicalMemory.raw windows.cmdline
python vol.py -q -f PhysicalMemory.raw windows.dlllist --pid <PID>
python vol.py -q -f PhysicalMemory.raw windows.handles --pid <PID>
```

## Flujo de la investigación

1. Memoria (Volatility): `windows.info` para el perfil, `pslist`/`pstree` para procesos, `malfind` para inyección, `netscan` para C2.
2. Disco (Autopsy): data sources, web artifacts, deleted files, keyword search, timeline.
3. Triage (EZ Tools sobre la salida de KAPE): MFT, USN Journal, event logs (EvtxECmd), prefetch (PECmd), amcache, registry (RegRipper).
4. Correlacionar en Timeline Explorer y armar el timeline del incidente.

## "Gotchas" y Troubleshooting

- Relacionar parent-child (ej. parent de `@WanaDecryptor@`), handles abiertos (archivos `.WNCRYT`) y DLLs cargadas (`zlib1.dll`) permite atribuir actividad maliciosa.
- Comparar `pslist` vs `psscan` para detectar procesos ocultos.
