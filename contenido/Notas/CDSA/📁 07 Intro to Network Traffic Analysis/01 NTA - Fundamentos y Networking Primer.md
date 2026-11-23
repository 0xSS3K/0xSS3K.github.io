---
tags:
  - nta
  - networking
  - fundamentos
---
## Conceptos Clave (TL;DR)

- **NTA** (Network Traffic Analysis): examinar el tráfico para fijar un baseline, detectar anomalías y responder a amenazas.
- El atacante tiene que comunicarse con la red: conocer el tráfico normal permite aislar lo malicioso.
- **BPF** (Berkeley Packet Filter) es la sintaxis de filtrado común a tcpdump, tshark y Wireshark.
- Captura **pasiva** (copiar sin interactuar, requiere mirrored port) vs **activa/in-line** (tap o host con 2 NICs).

## Workflow de NTA

1. **Ingest**: capturar (con capture filters si ya se sabe qué se busca).
2. **Reduce noise**: filtrar broadcast/multicast y lo irrelevante.
3. **Analyze & explore**: hosts, protocolos, flags TCP. ¿Cifrado o texto plano? ¿Accesos indebidos? ¿Hosts que no suelen hablar entre sí?
4. **Detect & alert**: errores, dispositivos que no responden, apoyarse en IDS/IPS.
5. **Fix & monitor**: tras corregir, seguir monitoreando.

## Tipos de análisis (modelo del módulo)

| Tipo | Pregunta |
|---|---|
| Descriptive | ¿Cuál es el problema? Scope, objetivo, target (red/host/protocolo) |
| Diagnostic | Capturar, filtrar y entender el tráfico; buscar la causa |
| Predictive | Notas, comparar con baseline y con IOCs conocidos |
| Prescriptive | Qué acciones tomar y lessons learned |

## Modelos OSI / TCP-IP

| Trait | OSI | TCP-IP |
|---|---|---|
| Capas | 7 | 4 |
| Flexibilidad | Estricto | Flexible |

- Encapsulación: cada capa envuelve a la anterior y agrega su header. Wireshark muestra el PDU en orden inverso (lower layers arriba).

## Direccionamiento

| Mecanismo | Capa | Formato |
|---|---|---|
| MAC | Layer 2 (data-link) | 48 bits, 6 octetos, hex |
| IPv4 | Layer 3 (network) / L2 internet en TCP-IP | 32 bits, 4 octetos, decimal (0-255) |
| IPv6 | Layer 3 | 128 bits, 16 octetos, hex. Tipos: Unicast, Anycast, Multicast (no hay Broadcast) |

## TCP vs UDP

| | TCP | UDP |
|---|---|---|
| Transmisión | Connection-oriented | Connectionless (fire and forget) |
| Establecimiento | Three-way handshake | No verifica al destino |
| Entrega | Stream, con seq/ack | Paquete a paquete, sin control |
| Velocidad | Más lento, más overhead | Rápido, no fiable |

- **Three-way handshake**: `SYN` -> `SYN, ACK` -> `ACK`.
- **Teardown**: `FIN, ACK` -> `FIN, ACK` -> `ACK`.

## Protocolos de aplicación (capas 5-7)

| Protocolo | Puerto | Notas |
|---|---|---|
| HTTP | 80 / 8000 TCP | Texto plano. Métodos: GET y HEAD (required), POST, PUT, DELETE, TRACE, OPTIONS, CONNECT (optional) |
| HTTPS | 443 / 8443 TCP | HTTP sobre TLS/SSL. Tras el handshake todo es "TLS Application Data" |
| FTP | 20 (datos) y 21 (control) TCP | Modos active (PORT) y passive (PASV). Comandos: USER, PASS, LIST, CWD, RETR, QUIT |
| SMB | 445 TCP (139 NetBIOS) | Windows. Muchos auth failures seguidos = sospechoso; host-to-host sobre 445 es raro |
