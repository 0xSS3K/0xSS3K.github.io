---
tags:
  - nta
  - ip
  - ddos
  - wireshark
---
## Conceptos Clave (TL;DR)

- El IP layer no detecta pérdidas ni manipulación (eso lo hacen transporte/aplicación). Campos abusables: Length, Total Length, **Fragment Offset**, Source/Destination IP, **TTL**.
- La defensa general: que el IDS/IPS/Firewall actúe como el host destino (reensamblar antes de inspeccionar).

## Fragmentación

Usos maliciosos:
- **Evasión de IDS/IPS/Firewall** si no reensamblan los fragmentos.
- **Resource exhaustion** con MTU muy pequeñas.
- **DoS** con paquetes > 65535 bytes (ping of death).

```bash
nmap -f 10 <host>    # fragmenta con MTU 10
```
- IOC más claro: un host a muchos puertos, con muchos **RST** desde la víctima en los puertos cerrados. Si Wireshark no reensambla, cambiarlo en Preferences -> IPv4.

## Source / Destination IP Spoofing

Regla: la IP source siempre debe pertenecer a la subnet (entrante y saliente).

| Ataque | Mecánica |
|---|---|
| Decoy scanning | Source falsa para evadir FW; los RST de puertos cerrados siguen yendo al atacante real |
| Random source DDoS | Muchas sources aleatorias al mismo puerto para agotar recursos |
| LAND | Source = destination (mismo host) |
| SMURF | ICMP request a muchos hosts con source = víctima; todos responden a la víctima |
| IV generation | WEP: reinyectar paquetes (muchos repetidos) |

IOCs de random source / LAND:
- Un solo puerto usado desde hosts aleatorios.
- Base port incremental sin randomización.
- Campos Length idénticos.

SMURF: exceso de ICMP replies de muchos hosts hacia una sola víctima.

## TTL Attacks

- El atacante pone un TTL muy bajo (1, 2, 3) para que el paquete expire antes de llegar al FW/IDS, evadiendo el control pero llegando (o no) al host.
- Al expirar, los routers devuelven ICMP Time Exceeded al source.
- Detección: en Wireshark abrir la pestaña IPv4 y mirar el TTL; un SYN/ACK desde un puerto de servicio tras tráfico con TTL bajo indica evasión exitosa.
- Mitigar: descartar/filtrar paquetes con TTL demasiado bajo.
