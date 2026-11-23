---
tags:
  - splunk
  - spl
  - zeek
  - detection
  - c2
---
## Conceptos Clave (TL;DR)

- Detección de ataques con **Zeek logs** en Splunk (sourcetypes `bro:conn:json`, `bro:http:json`, `bro:dns:json`, `bro:kerberos:json`, `bro:rdp:json`, `bro:smb_files:json`, `bro:dce_rpc:json`).
- **Custom Splunk apps**: Settings -> Create app (o carpeta en `$SPLUNK_HOME/etc/apps`), con dashboards y saved searches para agrupar las detecciones.

## Cheat Sheet de Comandos

### RDP brute force
```spl
index="rdp_bruteforce" sourcetype="bro:rdp:json"
| bin _time span=5m
| stats count values(cookie) by _time, id.orig_h, id.resp_h
| where count>30
```

### Beaconing (Cobalt Strike) - intervalos regulares
```spl
index="cobaltstrike_beacon" sourcetype="bro:http:json"
| sort 0 _time
| streamstats current=f last(_time) as prevtime by src, dest, dest_port
| eval timedelta = _time - prevtime
| eventstats avg(timedelta) as avg, count as total by src, dest, dest_port
| eval upper=avg*1.1
```

### Nmap port scanning (conn con orig_bytes=0 a muchos puertos)
```spl
index=... sourcetype="bro:conn:json" orig_bytes=0 dest_ip IN (192.168.0.0/16,172.16.0.0/12,10.0.0.0/8)
| bin span=5m _time
| stats dc(dest_port) as num_dest_port by _time, src_ip, dest_ip
| where num_dest_port >= 3
```

### Kerberos brute force y Kerberoasting
```spl
# Brute force: muchos errores en poca ventana
index="kerberos_bruteforce" sourcetype="bro:kerberos:json"
| bin _time span=5m
| stats count dc(client) as users values(error_msg) by _time, id.orig_h, id.resp_h
| where count>30

# Kerberoasting: TGS con cipher RC4 (SharpHound)
index="sharphound" sourcetype="bro:kerberos:json"
| table _time, id.orig_h, id.resp_h, request_type, cipher, forwardable, renewable, client, service
```

### Golden ticket (TGS sin AS-REQ previo)
```spl
index="golden_ticket_attack" sourcetype="bro:kerberos:json"
| where client!="-"
| bin _time span=1m
| stats values(request_type) as request_types dc(request_type) as unique by _time, id.orig_h, id.resp_h
| where request_types=="TGS" AND unique==1
```

### Cobalt Strike PSExec (SMB: servicio + ADMIN$ + 445)
```spl
index="cobalt_strike_psexec" sourcetype="bro:smb_files:json"
```

### Zerologon (DCE-RPC netlogon)
```spl
index="zerologon" endpoint="netlogon" sourcetype="bro:dce_rpc:json"
| bin _time span=1m
| where operation IN ("NetrServerReqChallenge","NetrServerAuthenticate3","NetrServerPasswordSet2")
| stats count dc(operation) as unique_operations by _time, id.orig_h, id.resp_h
| where unique_operations >= 2 AND count>100
```

### Exfiltración
```spl
# HTTP: mucho POST body a un destino
index="cobaltstrike_exfiltration_http" sourcetype="bro:http:json" method=POST
| stats sum(request_body_len) as TotalBytes by src, dest, dest_port
| eval TotalBytes = TotalBytes/1024/1024

# DNS: queries largas y muchas por día
index=dns_exf sourcetype="bro:dns:json"
| eval len_query=len(query)
| search len_query>=40 AND query!="*.ip6.arpa*" AND query!="*amazonaws.com*"
| bin _time span=24h
| stats count(query) as req_by_day by _time, id.orig_h, id.resp_h
| where req_by_day>60
```

### Ransomware (SMB file open/rename masivo, cambio de extensión)
```spl
# Muchos OPEN/RENAME en poca ventana
index="ransomware_open_rename_sodinokibi" sourcetype="bro:smb_files:json"
| where action IN ("SMB::FILE_OPEN","SMB::FILE_RENAME")
| bin _time span=5m
| stats count by _time, source, action
| where count>30

# Cambio de extensión de archivos
index="ransomware_new_file_extension..." sourcetype="bro:smb_files:json" action="SMB::FILE_RENAME"
| rex field="name" "\.(?<new_ext>[^\.]*$)"
| rex field="prev_name" "\.(?<old_ext>[^\.]*$)"
| where new_ext!=old_ext
```

## "Gotchas" y Troubleshooting

- Beaconing: la clave es la **regularidad** del intervalo (timedelta casi constante), no el volumen.
- Nmap: `orig_bytes=0` + muchos `dest_port` distintos desde un origen.
- Zerologon: ráfaga de `NetrServerAuthenticate3`/`NetrServerPasswordSet2` sobre netlogon.
