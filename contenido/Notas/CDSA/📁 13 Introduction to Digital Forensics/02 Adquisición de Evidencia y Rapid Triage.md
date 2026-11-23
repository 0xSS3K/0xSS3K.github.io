---
tags:
  - dfir
  - acquisition
  - kape
  - velociraptor
---
## Conceptos Clave (TL;DR)

- Adquisición: imaging forense (disco), host-based/rapid triage, y evidencia de red.
- **Montar imágenes en read-only** para preservar la evidencia.
- Volátil (RAM) vs no volátil (registry, event logs, prefetch, amcache, logs de apps).

## Herramientas Clave

| Tipo | Herramientas |
|---|---|
| Disk imaging | FTK Imager, AFF4 Imager, dd/dcfldd |
| Montar imagen | Arsenal Image Mounter (read-only) |
| Memory | WinPmem, DumpIt, MemDump, Belkasoft RAM Capturer, Magnet RAM Capture, LiME (Linux) |
| Rapid triage | KAPE, Velociraptor (remoto, a escala) |

## Cheat Sheet de Comandos

```cmd
:: FTK Imager: File -> Create Disk Image -> Physical/Logical -> tipo (E01) -> verificar

:: WinPmem (memoria, como admin)
winpmem_mini_x64_rc2.exe memdump.raw
```

- **VM memory**: suspender la VM y tomar el archivo `.vmem` de su directorio.
- **KAPE** (Kroll Artifact Parser and Extractor): `Targets` (qué artefactos copiar, `.tkape`) + `Modules` (qué procesar). Compound targets como `!SANS_Triage` / `KapeTriage`. GUI `gkape.exe`, CLI `kape.exe`. Copia preservando metadata.

```cmd
kape.exe --tsource D: --tdest C:\salida --target !SANS_Triage
```

- **Velociraptor** (remoto, con VQL): Hunts con `Windows.KapeFiles.Targets` (lógica de KAPE en YAML) para triage, o `Windows.Memory.Acquisition` para dump de RAM (`PhysicalMemory.raw`).

## Evidencia de red (repaso)

- PCAP (Wireshark/tcpdump), IDS/IPS, NetFlow/sFlow (flow data, vista de alto nivel), logs de firewall.
