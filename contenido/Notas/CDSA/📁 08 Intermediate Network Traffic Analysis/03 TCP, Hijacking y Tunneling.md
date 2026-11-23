---
tags:
  - nta
  - tcp
  - tunneling
  - wireshark
---
## Conceptos Clave (TL;DR)

- Anomalías TCP a buscar: demasiados flags de un tipo, flags inusuales, un host a muchos puertos/hosts (scanning).
- RST injection / hijacking terminan o secuestran conexiones.
- **Tunneling** (ICMP, DNS, telnet, UDP) exfiltra datos escondidos en protocolos permitidos.

## Flags TCP

| Flag | Función |
|---|---|
| URG | Urgencia |
| ACK | Acuse de recibo |
| PSH | Entregar al app layer sin buffering |
| RST | Terminar la conexión |
| SYN | Iniciar la conexión |
| FIN | Finalizar la conexión |
| ECN | Congestión de red |

## Tipos de escaneo Nmap (por respuesta)

| Scan | Flags enviados | Puerto abierto | Puerto cerrado |
|---|---|---|---|
| SYN / SYN stealth | SYN | SYN-ACK (el atacante corta con RST) | RST |
| NULL | ninguno | sin respuesta | RST |
| ACK | ACK | sin respuesta o RST | RST |
| FIN | FIN | sin respuesta | RST |
| Xmas | todos (FIN, PSH, URG) | sin respuesta | RST |

```text
# Ej. contar ACKs en un SYN scan
tcp.flags.ack == 1
```

## RST Injection y Hijacking

- **RST attack**: el atacante spoofea la source de la víctima, pone el flag RST y el puerto en uso -> corta la conexión (DoS). Verificar por la **MAC** del transmisor: una MAC distinta a la registrada para esa IP delata el ataque.
- **Hijacking**: monitorea la conexión, predice el sequence number, inyecta paquetes con la source spoofeada y bloquea/retrasa los ACK de la víctima. Suele ir con ARP poisoning.

## Tunneling

### ICMP tunneling
- Datos en el campo data de ICMP. Un ICMP normal trae ~48 bytes; uno de 38000 bytes es sospechoso.
```text
icmp          # filtro en Wireshark
```
```bash
echo 'VGhpcyBpcyBhIHNlY3VyZSBrZXk6IEtleTEyMzQ1Njc4OQo=' | base64 -d
```
- Prevención: bloquear ICMP o inspeccionar/strippear el data.

### DNS, telnet y UDP tunneling
- Ver nota de Application Layer (DNS) y below. Telnet (23) en texto plano, pero puede ir en otro puerto (9999) o sobre IPv6.
```text
telnet
tcp.port == 9999
((ipv6.src_host == fe80::...) or (ipv6.dst_host == fe80::...)) and telnet
```
- UDP tunneling: sin handshake, se puede seguir el stream UDP en Wireshark. UDP legítimo: DNS, DHCP, SNMP, TFTP, streaming/VoIP.
