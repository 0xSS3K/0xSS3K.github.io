---
tags:
  - idsips
  - snort
  - rules
---
## Conceptos Clave (TL;DR)

- Snort 3: IDS/IPS/sniffer/packet logger. Modos: **passive** (default con `-r`/`-i`) e **inline** (`-Q`, requiere un DAQ que lo soporte como afpacket).
- Arquitectura: Packet Decoder -> **Preprocessors** (http, port_scan, arp_spoof...) -> **Detection Engine** (reglas) -> Logging/Alerting + Output modules.
- Config: `snort.lua` y `snort_defaults.lua`. Los módulos se activan como tablas Lua. **LibDAQ** = capa de adquisición de datos.

## Reglas

- Igual estructura que Suricata (header + options). Se cargan incluyéndolas en el módulo `ips` de `snort.lua` o por CLI (`-R archivo` / `--rule-path dir`).
- Keywords de contenido tipo Snort: `content`, `depth`, `distance`, `within`, `fast_pattern`, `pcre`, `flow`, `dsize`, `detection_filter`, y sticky buffers HTTP (`http_method`, `http_uri`, `http_client_body`, `http_header`).

## Cheat Sheet de Comandos

```bash
# Ayuda de módulos y config
snort --help-modules
snort --help-config arp_spoof
snort --list-plugins | grep logger

# Validar config
snort -c /root/snorty/etc/snort/snort.lua --daq-dir /usr/local/lib/daq

# Ejecutar sobre PCAP / interfaz
sudo snort -c snort.lua --daq-dir /usr/local/lib/daq -r icmp.pcap
sudo snort -c snort.lua --daq-dir /usr/local/lib/daq -i ens160

# Con reglas externas y alertas cmg (fast + payload + headers)
sudo snort -c snort.lua --daq-dir /usr/local/lib/daq -R local.rules -r file.pcap -A cmg
```

- Tipos de alerta (`-A`): `cmg` (= fast -d -e), `u2`/`unified2` (binario), `csv`, `fast`, `full`, `json`.

## Ejemplos de detección

| Amenaza | Clave de la regla |
|---|---|
| Ursnif | `/images/` en depth 12, `_2F` y `_2B`, User-Agent MSIE 8.0, sin Accept/Cookie/Referer (ineficiente: no usa sticky buffers) |
| Cerber | UDP `dsize:9`, `hi` + 7 hex chars (PCRE), detection_filter por source |
| Patchwork | POST, URI `.php?profile=`, body `ddager=` y `&r1=`, sin Accept/Referer; variante SSL con CN del certificado |

## "Gotchas" y Troubleshooting

- Preprocessors y outputs se configuran todos en `snort.lua`.
- Snort rules y Suricata rules son muy parecidas, pero hay diferencias (doc: suricata.io/.../differences-from-snort).
