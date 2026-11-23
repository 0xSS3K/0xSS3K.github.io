---
tags:
  - pivoting
  - metasploit
  - meterpreter
---
## Conceptos Clave (TL;DR)

* Meterpreter integra pivoting sin herramientas externas: `run autoroute` añade rutas a redes internas a través de la sesión, y el tráfico de otros módulos MSF las usa automáticamente.
* `portfwd` crea reenvíos de puerto puntuales a través de la sesión (equivalente a `ssh -L`).
* El módulo `auxiliary/server/socks_proxy` levanta un SOCKS que, combinado con autoroute, permite usar herramientas externas (vía proxychains) contra la red interna.
* Es la vía natural de pivoting cuando ya se tiene una sesión Meterpreter en el pivote.

## Herramientas Clave

* **run autoroute / post/multi/manage/autoroute**: Rutas a redes internas.
* **portfwd**: Reenvío de puertos por la sesión.
* **auxiliary/server/socks_proxy** + **proxychains**: SOCKS para herramientas externas.

## Metodología Paso a Paso

### Fase 1: Añadir rutas
Con la sesión en el pivote, descubrir sus redes y añadir autoroute hacia el segmento interno.

### Fase 2: Port forward o SOCKS
Para un servicio puntual usar `portfwd`; para escaneo/herramientas amplias levantar el SOCKS y encadenar proxychains.

### Fase 3: Operar contra la red interna
Lanzar módulos MSF (usan las rutas) o herramientas externas vía proxychains.

## Cheat Sheet de Comandos

```bash
# Dentro de una sesión meterpreter
run autoroute -s 10.10.20.0/24          # añadir ruta a la red interna
run autoroute -p                        # ver rutas activas

# Alternativa como post-módulo
# use post/multi/manage/autoroute ; set SESSION 1 ; set SUBNET 10.10.20.0

# Port forward local (atacante:3300 -> target_interno:3389)
portfwd add -l 3300 -p 3389 -r 10.10.20.50
portfwd list

# SOCKS proxy para herramientas externas
# msf> use auxiliary/server/socks_proxy ; set SRVPORT 9050 ; set VERSION 4a ; run -j
# /etc/proxychains.conf -> socks4 127.0.0.1 9050
proxychains nmap -sT -Pn 10.10.20.50
```

## "Gotchas" y Troubleshooting

* **autoroute + módulos MSF**: Tras autoroute, los módulos de MSF alcanzan la red interna sin más; para herramientas de SO necesitas además el SOCKS + proxychains.
* **TCP connect scans**: A través de SOCKS solo funciona `nmap -sT -Pn` (no SYN ni ping); indicar `-Pn` para no descartar hosts.
* **portfwd vs SOCKS**: `portfwd` es ideal para 1-2 servicios; para enumeración amplia, el SOCKS escala mejor.
