---
tags:
  - nta
  - wireshark
  - tshark
---
## Conceptos Clave (TL;DR)

- **Wireshark**: analizador gráfico; deep packet inspection, follow streams, export objects, descifrado (TLS, Kerberos, WPA...).
- **TShark**: versión de terminal; **Termshark**: TUI tipo Wireshark.
- Tres paneles: **Packet List** (resumen), **Packet Details** (capas, en orden inverso), **Packet Bytes** (hex+ASCII).
- Capture filters (BPF, antes de capturar, descartan) vs Display filters (sintaxis propia de Wireshark, durante/después, no borran).

## TShark

| Switch | Efecto |
|---|---|
| -D / -L | Lista interfaces / link-layers |
| -i | Interfaz |
| -f | Capture filter (libpcap) |
| -c / -a | Stop condition / autostop (duración, tamaño, n paquetes) |
| -r / -w | Leer / escribir (pcapng) |
| -P | Imprime resumen mientras escribe |
| -x | Hex + ASCII |

```bash
which tshark
tshark -D
sudo tshark -i eth0 -w /tmp/test.pcap
sudo tshark -i eth0 -f "host 172.16.146.2"
```

## Display filters

| Filtro | Efecto |
|---|---|
| ip.addr == X | Host (es un OR origen/destino) |
| ip.addr == X/24 | Red |
| ip.src == X / ip.dst == X | Origen / destino |
| dns / tcp / ftp / arp / http | Por protocolo |
| tcp.port == N | Puerto TCP |
| tcp.port != N | Excluye puerto |
| and / or / not | Lógicos |
| tcp.stream eq N | Un stream TCP concreto |
| http && image-jfif | HTTP con imágenes JPEG |
| ftp / ftp.request.command / ftp-data | FTP: todo / comandos (21) / datos (20) |

## Metodología Paso a Paso

### Follow stream y extracción de archivos
1. Filtrar por el protocolo (ej. `http`).
2. Right-click en un paquete -> Follow -> TCP Stream (aplica `tcp.stream eq N`).
3. Para imágenes: filtrar `http && image-jfif` (JFIF = JPEG) y `File -> Export Objects -> HTTP`.
4. Para FTP: `ftp` -> `ftp.request.command` (ver USER/PASS/RETR) -> `ftp-data`, seguir el stream TCP, "Show and save data as" -> **Raw** -> guardar con el nombre original -> validar el tipo de archivo.

### Plugins útiles
- **Statistics**: top talkers, conversations, protocol hierarchy.
- **Analyze**: follow streams, expert info, preparar filtros.

## "Gotchas" y Troubleshooting

- Filtrar por `http` no es lo mismo que por `port 80`: el primero busca marcadores del protocolo (GET/POST), el segundo todo el puerto.
- Wireshark sufre con PCAPs grandes; conviene partirlos.
- Un display filter correcto deja la barra en verde.
