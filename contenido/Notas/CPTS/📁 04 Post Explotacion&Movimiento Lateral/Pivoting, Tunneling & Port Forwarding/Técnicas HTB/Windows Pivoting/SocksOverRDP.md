---
tags:
  - pivoting
  - windows
  - rdp
---
## Conceptos Clave (TL;DR)

* **SocksOverRDP** tuneliza un proxy SOCKS a través de un **canal virtual de RDP**, aprovechando una sesión RDP ya establecida hacia el pivote.
* Útil cuando RDP está permitido hacia el pivote pero otros puertos están filtrados: el SOCKS viaja dentro del propio protocolo RDP.
* Consta de dos partes: un plugin del lado cliente (`SocksOverRDP-Plugin.dll`) y un servidor (`SocksOverRDPx64.exe`) que se ejecuta en el pivote.
* Una vez levantado, se usa con proxychains desde el atacante como cualquier SOCKS.

## Herramientas Clave

* **SocksOverRDP-Plugin.dll** (cliente, se registra con regsvr32).
* **SocksOverRDPx64.exe** (servidor, en el pivote).
* **mstsc.exe** (cliente RDP de Windows) y **proxychains**.

## Metodología Paso a Paso

### Fase 1: Registrar el plugin en el cliente
En la máquina Windows desde la que haces RDP, registrar la DLL del plugin.

### Fase 2: Ejecutar el servidor en el pivote
Subir y ejecutar `SocksOverRDPx64.exe` en el host al que te conectas por RDP.

### Fase 3: Usar el SOCKS
El plugin abre un SOCKS local (por defecto 127.0.0.1:1080); apuntar proxychains ahí.

## Cheat Sheet de Comandos

```cmd
REM 1) En el cliente RDP (Windows): registrar el plugin
regsvr32.exe SocksOverRDP-Plugin.dll

REM 2) Conectar por RDP al pivote (mstsc) — aparece aviso del plugin cargado

REM 3) En el PIVOTE: ejecutar el servidor
SocksOverRDPx64.exe
```

```bash
# 4) En el atacante: proxychains apuntando al SOCKS local del plugin
# /etc/proxychains.conf -> socks5 127.0.0.1 1080
proxychains nmap -sT -Pn 10.10.20.50
```

## "Gotchas" y Troubleshooting

* **Cadena de pivotes**: Permite encadenar: se puede ejecutar el server en un segundo pivote RDP para saltar otro segmento.
* **Arquitectura**: Usar el binario acorde (x64/x86) al pivote; mezclar arquitecturas falla.
* **Canal RDP**: Si el plugin no carga, verificar que el cliente RDP permite canales virtuales (RDP nativo de Windows sí).
* **Sigilo**: El tráfico va dentro de RDP (3389), ideal cuando es el único puerto permitido hacia el pivote.
