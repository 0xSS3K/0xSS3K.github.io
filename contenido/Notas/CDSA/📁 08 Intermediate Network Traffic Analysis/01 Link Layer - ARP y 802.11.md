---
tags:
  - nta
  - arp
  - wifi
  - wireshark
---
## Conceptos Clave (TL;DR)

- Ataques de capa de enlace: **ARP spoofing/poisoning**, **ARP scanning**, **802.11 deauth**, **rogue AP / evil-twin**.
- ARP no tiene autenticación: el atacante envía ARP replies falsos para mapear su MAC a la IP del gateway (y de la víctima) y hacer MITM o DoS.
- Prevención ARP: static ARP entries y port security en switches.
- Capturar 802.11 requiere **monitor mode**.

## ARP Spoofing / Poisoning

Señales:
- Una IP mapeada a **dos MACs distintas** (Wireshark marca `duplicate address detected`).
- Un host que difunde muchos ARP requests/replies.
- Si el atacante reenvía el tráfico (MITM): transmisiones casi simétricas víctima->atacante->router. Si no reenvía: conexiones TCP que se caen (DoS).

```text
# Filtros Wireshark
arp.opcode            # 1 = request, 2 = reply
arp.opcode == 1
arp.duplicate-address-detected && arp.opcode == 2
# Historial de IPs de una MAC sospechosa (ver si cambió de IP)
(arp.opcode) && ((eth.src == 08:00:27:53:0c:ba) || (eth.dst == 08:00:27:53:0c:ba))
eth.addr == 50:eb:f6:ec:0e:7f or eth.addr == 08:00:27:53:0c:ba
```
```bash
arp -a | grep 08:00:27:53:0c:ba    # validar en Linux
```

## ARP Scanning y DoS

- **Scanning**: ARP requests broadcast a IPs secuenciales (.1, .2, .3) o a hosts inexistentes; volumen alto desde un host (típico de Nmap).
- **DoS**: el atacante declara nuevas MACs para todas las IPs vivas, corrompiendo la caché del router y de las víctimas (ej. duplicar `192.168.10.1`).

## 802.11 Deauthentication

- El atacante falsifica un frame de deauth desde el BSSID legítimo para desconectar clientes (capturar el handshake WPA, DoS, forzar reconexión). Herramientas: aireplay-ng, mdk4 (reason code 7 por defecto).

```bash
# Monitor mode
sudo airmon-ng start wlan0
# o: ifconfig wlan0 down; iwconfig wlan0 mode monitor; ifconfig wlan0 up
sudo airodump-ng -c 4 --bssid F8:14:FE:4D:E6:F1 wlan0 -w raw
```
```text
# Frames de management (type 00): subtype 12 = deauth
(wlan.bssid == <BSSID>) and (wlan.fc.type == 00) and (wlan.fc.type_subtype == 12)
# Con reason code 7 (tools por defecto)
... and (wlan.fixed.reason_code == 7)
# Association requests (subtypes 0, 1, 11)
(wlan.bssid == <BSSID>) and (wlan.fc.type == 00) and (wlan.fc.type_subtype == 0) or ... == 1 or ... == 11
```
- Actor avanzado: rota los reason codes para evadir el WIDS. Mitigar con **802.11w (MFP)**, **WPA3-SAE** y reglas del WIDS/WIPS.

## Rogue AP y Evil-Twin

- **Rogue AP**: conectado a nuestra red, para saltarse controles de perímetro.
- **Evil-Twin**: AP standalone (no conectado a la red) con el mismo ESSID, para MITM y robo de credenciales (hostile portal).

```bash
sudo airodump-ng -c 4 --essid HTB-Wireless wlan0 -w raw   # mismo ESSID, distinto BSSID = evil-twin
```
```text
# Beacon frames (subtype 8)
(wlan.fc.type == 00) and (wlan.fc.type_subtype == 8)
# Tráfico del evil-twin
(wlan.bssid == F8:14:FE:4D:E6:F2)
```
- Diferenciar por el **RSN** (Robust Security Network) del beacon: el evil-twin suele no tenerlo o le falta la info vendor-specific.
- Si un cliente manda ARP requests desde el evil-twin, está comprometido: registrar su MAC y hostname, resetear su password.
