---
tags:
  - nta
  - tcpdump
  - bpf
---
## Conceptos Clave (TL;DR)

- `tcpdump`: sniffer de línea de comandos (usa libpcap). Requiere `sudo`. Pone la interfaz en modo promiscuo.
- Las opciones se encadenan. Los filtros (BPF) se pueden aplicar al capturar (descartan tráfico) o al leer un `.pcap` (no modifican el archivo).

## Switches principales

| Switch | Efecto |
|---|---|
| -D | Lista interfaces disponibles |
| -i eth0 | Elige interfaz |
| -n / -nn | No resolver IPs / ni IPs ni puertos |
| -e | Incluye el header Ethernet (MACs) |
| -X / -XX | Hex + ASCII / también headers Ethernet |
| -v -vv -vvv | Más verbosidad |
| -c N | Captura N paquetes y sale |
| -s | Cuánto del paquete capturar |
| -S | Seq numbers absolutos (en vez de relativos) |
| -q | Menos info de protocolo |
| -A | Solo ASCII |
| -l | Line-buffer (para pipe a grep) |
| -r file.pcap | Lee de archivo |
| -w file.pcap | Escribe a archivo |

## Filtros BPF

| Filtro | Efecto |
|---|---|
| host X | Tráfico de/hacia el host (bidireccional) |
| src / dst | Modificador de origen/destino |
| net X.X.X.X/24 | Red (notación /) |
| proto | Protocolo (tcp[6], udp[17], icmp[1]) o nombre |
| port N | Puerto (bidireccional) |
| portrange 0-1024 | Rango de puertos |
| less / greater N | Tamaño en bytes (`<` / `>`) |
| and / && , or / \|\| , not / ! | Operadores lógicos |

## Cheat Sheet de Comandos

```bash
which tcpdump
sudo tcpdump --version

# Capturar en eth0 sin resolución, hex+ascii, primeros 100 paquetes
sudo tcpdump -i eth0 -nnX -c 100

# Combinación típica (verbose + hex con headers ethernet)
sudo tcpdump -i eth0 -nnvXX

# Escribir y leer
sudo tcpdump -i eth0 -w ~/output.pcap
sudo tcpdump -nnSXr ~/output.pcap     # leer con seq absolutos, hex+ascii

# Filtros
sudo tcpdump -i eth0 host 172.16.146.2
sudo tcpdump -i eth0 src host 172.16.146.2
sudo tcpdump -i eth0 dst net 172.16.146.0/24
sudo tcpdump -i eth0 tcp src port 80
sudo tcpdump -i eth0 udp              # o: proto 17
sudo tcpdump -i eth0 portrange 0-1024
sudo tcpdump -i eth0 greater 500
sudo tcpdump -i eth0 host 192.168.0.1 and port 23
sudo tcpdump -r sus.pcap icmp or host 172.16.146.1
sudo tcpdump -r sus.pcap not icmp

# Pipe a grep (buscar texto claro, ej. emails)
sudo tcpdump -Ar http.cap -l | grep 'mailto:*'

# Inspección de flags TCP: byte 13, 2do bit = SYN
sudo tcpdump -i eth0 'tcp[13] &2 != 0'
```

## Lectura del output

`Timestamp | Protocolo (IP) | src IP.port > dst IP.port | Flags | seq/ack | opciones | notas`

- `IP.port` -> el último campo tras el punto es el puerto (ej. `172.16.146.2.21`).

## "Gotchas" y Troubleshooting

- tcpdump **resuelve** IPs a hostnames por defecto; usar `-nn` para evitarlo.
- `port 80` muestra todo lo de ese puerto; `tcp port 80` acota a HTTP. DNS usa TCP y UDP en 53.
- Seq relativos (fáciles de leer) vs absolutos (`-S`, para cruzar con otros logs).
- `greater 500` sirve para cazar transferencias de archivos.
