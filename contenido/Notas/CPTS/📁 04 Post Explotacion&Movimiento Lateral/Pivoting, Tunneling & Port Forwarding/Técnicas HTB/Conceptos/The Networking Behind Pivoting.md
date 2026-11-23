---
tags:
  - pivoting
  - networking
---
## Conceptos Clave (TL;DR)

* **Pivoting**: usar un host comprometido como punto de apoyo para alcanzar redes/segmentos a los que no tenemos acceso directo.
* **Port forwarding**: redirigir un puerto concreto de una red a otra a través del pivote.
* **Tunneling**: encapsular tráfico (a menudo de otro protocolo) dentro de un canal permitido (SSH, DNS, ICMP, HTTP) para atravesar filtros.
* La clave es identificar un host **dual-homed** (con varias interfaces/redes); sus tablas de rutas e interfaces revelan a qué segmentos internos da acceso.

## Herramientas Clave

* ** ip / ifconfig / route / arp**: Descubrir interfaces, redes y vecinos desde el pivote.
* **ping / nmap** (desde el pivote): Enumerar la red interna alcanzable.

## Metodología Paso a Paso

### Fase 1: Reconocer el pivote
Tras comprometer un host, enumerar sus interfaces y rutas para ver qué redes adicionales "ve".

### Fase 2: Enumerar la red interna
Desde el pivote, descubrir hosts vivos y servicios en el segmento interno (ARP, ping sweep, escaneo).

### Fase 3: Elegir técnica
Según lo que necesites (un puerto, acceso total, evadir egress) escoger port forwarding, SOCKS dinámico o tunneling sobre un protocolo permitido.

## Cheat Sheet de Comandos

```bash
# Descubrir interfaces y redes desde el pivote
ip a ; ip route ; arp -a
ifconfig ; route -n           # sistemas antiguos

# Terminología
#   Attacker -> Pivot (host comprometido, dual-homed) -> Target interno
#   Forward : puerto concreto A -> B
#   Dynamic (SOCKS): cualquier puerto/host a través del pivote
#   Tunnel : tráfico encapsulado en SSH/DNS/ICMP/HTTP

# Enumerar red interna desde el pivote (si hay herramientas)
for i in $(seq 1 254); do ping -c1 -W1 10.10.20.$i &>/dev/null && echo "10.10.20.$i up"; done
```

## "Gotchas" y Troubleshooting

* **Dual-homed**: Sin un host con acceso a dos redes, no hay pivote; confirmar con `ip a`/`ip route` que el objetivo ve el segmento interno.
* **Egress filtering**: Si el firewall solo permite salir por 53/80/443, elegir un tunneling acorde (DNS/HTTP) en vez de un puerto arbitrario.
* **Herramientas en el pivote**: A menudo falta nmap/ping; usar SOCKS + proxychains desde el atacante para escanear a través del pivote en lugar de instalar nada.
