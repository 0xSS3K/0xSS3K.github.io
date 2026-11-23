---
tags:
  - pivoting
  - defense
  - detection
---
## Conceptos Clave (TL;DR)

* El pivoting deja señales detectables: conexiones salientes anómalas, protocolos usados fuera de lo normal (DNS/ICMP con payload), y hosts que de repente actúan como routers.
* Defensa en profundidad: **segmentación de red** (VLANs/ACLs), **egress filtering** estricto y monitorización de tráfico este-oeste.
* Detección: IDS/IPS que inspeccionen volumen y entropía de DNS/ICMP, y correlación de conexiones internas inusuales.
* El principio de mínimo privilegio y la segmentación limitan el alcance de un pivote aunque el host caiga.

## Herramientas Clave

* **IDS/IPS (Suricata/Snort/Zeek)**: Detección de túneles y tráfico anómalo.
* **Firewalls con egress filtering**: Bloquear salidas no autorizadas.
* **EDR**: Detectar binarios de tunneling (chisel, plink, socat) y portproxy.

## Metodología Paso a Paso (lado defensivo)

### Fase 1: Segmentar
Separar redes por función con ACLs; impedir que un host de una VLAN alcance libremente otras.

### Fase 2: Filtrar egress
Permitir solo el tráfico saliente necesario; bloquear DNS/ICMP arbitrario hacia Internet y proxys no corporativos.

### Fase 3: Monitorizar y alertar
Vigilar DNS/ICMP con payload inusual, conexiones internas atípicas y la aparición de reglas `netsh portproxy` o procesos de tunneling.

## Cheat Sheet de Comandos

```bash
# (Defensa) indicadores a cazar
# - netsh interface portproxy show all        -> reenvíos sospechosos en Windows
# - procesos: chisel, plink, socat, ptunnel, dnscat2
# - DNS con subdominios largos/aleatorios (tunneling)
# - ICMP echo con payload grande/variable

# Ejemplo: detectar portproxy en hosts Windows (auditoría)
netsh interface portproxy show all

# Ejemplo: buscar binarios de tunneling conocidos
Get-Process | ?{$_.Path -match 'chisel|plink|socat|ptunnel'}   # PowerShell
```

## "Gotchas" y Troubleshooting

* **Egress filtering es clave**: La mayoría de técnicas (chisel/dnscat2/ptunnel) existen precisamente para abusar de un egress permisivo; restringirlo corta muchas de golpe.
* **DNS/ICMP no son inocuos**: Permitir DNS/ICMP arbitrario hacia fuera habilita tunneling; limitar a resolvers corporativos y monitorizar.
* **Segmentación > detección**: Aunque falle la detección, una buena segmentación impide que el pivote alcance sistemas críticos.
* **Limpieza del atacante**: Desde el lado ofensivo, recordar borrar reglas `portproxy`/túneles al cerrar el engagement (OPSEC y evitar backdoors).
