---
tags:
  - nta
  - wireshark
  - rdp
  - casopractico
---
## Conceptos Clave (TL;DR)

- Caso del módulo: tráfico sospechoso desde el host de Bob. Un **Netcat shell en texto plano** sobre el puerto **4444** revela comandos de recon (`whoami`, `ipconfig`, `dir`) y la creación de un usuario `hacker` agregado al grupo `administrators` con `net`.
- Luego se captura **RDP** desde el host de Bob a otro host. Se descifra con la clave RSA del servidor.

## Metodología Paso a Paso (workflow sobre un PCAP)

1. **Conversations** (Statistics): cuántas conversaciones y entre quiénes.
2. **Protocol Hierarchy**: qué protocolos predominan.
3. Descartar lo benigno: filtrar UDP/ARP primero (`!udp && !arp` deja solo lo demás).
4. Revisar las sesiones TCP: three-way handshake al inicio; ausencia de teardown (FIN) o Reset puede indicar sesión aún activa.
5. **Follow TCP Stream** de la conversación sospechosa para verla en texto plano.
6. Documentar timestamps, puertos, hosts, comandos y paquetes. Resumir para la decisión de IR.

Señales a buscar: puertos no estándar (4444), tráfico en texto plano o credenciales, comandos `net user` / `net localgroup`, host-to-host inusual.

## Descifrar RDP con Wireshark

- RDP usa TLS sobre el puerto **3389**, así que `rdp` muestra poco; verificar con `tcp.port == 3389`.
- Con la clave privada RSA del servidor se descifra:
  1. Edit -> Preferences -> Protocols -> **TLS**.
  2. "RSA keys list" -> Edit -> +.
  3. IP del servidor RDP, puerto `3389`, protocol `tpkt` (o vacío), y el archivo `server.key`.
  4. Guardar y refrescar el PCAP.
- Tras descifrar: filtrar `rdp`, seguir streams, exportar objetos. El usuario del login aparece como "Ignored Unknown Record" en el ASCII.

## "Gotchas" y Troubleshooting

- La clave privada se puede extraer del certificado RDP del servidor con OpenSSL.
- Esto aplica a cualquier protocolo cifrado si se tiene la clave de la sesión.
