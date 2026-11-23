---
tags:
  - idsips
  - suricata
  - rules
  - ja3
---
## Conceptos Clave (TL;DR)

- Suricata (OISF). 4 modos: **IDS** (observa), **IPS** (inline, bloquea), **IDPS** (observa pero manda RST), **NSM** (solo logging).
- Inputs: offline (PCAP), live (LibPCAP, **AF_PACKET** mejor en Linux, **NFQ** inline con iptables).
- Output principal: **EVE** (`eve.json`, JSON). También `fast.log` (alertas) y `stats.log`.
- Reglas en `/etc/suricata/rules/`; las propias en `local.rules` (hay que agregarlo a `rule-files:` en `suricata.yaml`).

## Anatomía de una regla

```
action protocol from_ip port -> to_ip port (msg:"..."; content:"..."; sid:10000001; rev:1;)
```

| Parte | Elementos |
|---|---|
| Header | `action` (alert, log, pass, drop, reject), `protocol` (tcp, udp, http, tls, dns...), IPs/puertos con `$HOME_NET`/`$EXTERNAL_NET`, dirección `->` / `<>` |
| Message & content | `msg`, `content`, `flow` (established, to_server/from_client), `dsize`, sticky buffers (`http.uri`, `http.accept`...) |
| Opciones | `nocase`, `offset`, `depth`, `distance`, `within`, `pcre`, `fast_pattern`, `detection_filter` |
| Metadata | `sid`, `rev`, `reference` |

- Hex en content: `|3a 20|` = `": "`, `|0d 0a|` = `\r\n`.
- `pcre:"/.../FLAGS"`: `i` case-insensitive, `R` relativo, `!` invierte. No basar una regla solo en PCRE.
- `detection_filter: track by_src, count N, seconds M` -> solo alerta tras N coincidencias en M segundos.

## Tráfico cifrado (TLS)

- Inspeccionar los campos **no cifrados** del certificado SSL/TLS (issuer, subject, CN, OIDs) y el **JA3 hash** (fingerprint del Client Hello).
```text
ja3.hash; content:"473cd7cb9faa642487833865d516e578";   # ej. Sliver C2
```
- OIDs útiles en certificados: `55 04 06` countryName, `55 04 07` localityName, `55 04 0a` organizationName, `55 04 03` commonName.

## Cheat Sheet de Comandos

```bash
# Ejecutar sobre un PCAP (genera eve.json, fast.log, stats.log)
suricata -r suspicious.pcap
suricata -r suspicious.pcap -k none -l .      # -k none: sin checksum, -l: dir de logs

# Live
sudo suricata --pcap=ens160 -vv
sudo suricata -i ens160           # AF_PACKET (recomendado -i)
sudo suricata --af-packet=ens160
# Inline NFQ
sudo iptables -I FORWARD -j NFQUEUE
sudo suricata -q 0

# Replay de tráfico
sudo tcpreplay -i ens160 suspicious.pcap

# Validar config
sudo suricata -T -c /etc/suricata/suricata.yaml

# Live rule reload (detect-engine: reload: true en yaml)
sudo kill -usr2 $(pidof suricata)

# Actualizar reglas
sudo suricata-update
sudo suricata-update list-sources
sudo suricata-update enable-source et/open

# JA3 hash de un PCAP
ja3 -a --json sliverenc.pcap
```

```bash
# Leer EVE con jq
cat /var/log/suricata/eve.json | jq -c 'select(.event_type == "alert")'
cat /var/log/suricata/eve.json | jq -c 'select(.event_type == "dns")' | head -1 | jq .
```

### File extraction
```yaml
# en suricata.yaml
file-store:
  version: 2
  enabled: yes
  force-filestore: yes
```
```text
# regla en local.rules
alert http any any -> any any (msg:"FILE store all"; filestore; sid:2; rev:1;)
```
- Los archivos se guardan en `filestore/` con nombre = SHA256, en subcarpetas de los 2 primeros chars del hash. Inspeccionar con `xxd` (ej. header `MZ`/`PE` = ejecutable Windows).

## Ejemplos de detección (C2 / malware)

| Amenaza | Clave de la regla |
|---|---|
| PowerShell Empire | URIs `login/process.php`/`admin/get.php`/`news.php`, cookie `session=` base64, User-Agent Mozilla/5.0 (Windows NT 6.1), sin Referer/Cache/Accept |
| Covenant | content `<title>Hello World!</title>` + detection_filter; o `dsize:312` (analytics) |
| Sliver | PCRE sobre URIs PHP; Set-Cookie con valor de 32 chars; JA3 en TLS |
| Dridex | bytes del certificado SSL (OIDs del subject), ref. abuse.ch |

## "Gotchas" y Troubleshooting

- `flow_id` correlaciona todos los eventos de un mismo flujo; `pcap_cnt` da el orden del paquete.
- `fast.log`: formato `fecha [**] [gid:sid:rev] msg [**] [Priority: N] {proto} src -> dst`.
- Las versiones cambian keywords: consultar la doc de la versión instalada.
