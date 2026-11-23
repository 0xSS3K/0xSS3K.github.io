---
tags:
  - nmap
  - enum
---
## Conceptos Clave (TL;DR)

* El rendimiento de Nmap se ajusta para equilibrar **velocidad** vs **fiabilidad/sigilo**: escanear demasiado rápido produce falsos negativos; demasiado lento, pérdida de tiempo.
* Parámetros clave: **timing templates (`-T0`–`-T5`)**, **tasa de paquetes (`--min-rate`/`--max-rate`)**, **paralelismo de hosts (`--min-hostgroup`)** y **reintentos (`--max-retries`)**.
* Los tiempos de espera (`--host-timeout`, `--initial-rtt-timeout`, `--max-rtt-timeout`) controlan cuánto espera Nmap por respuestas en redes lentas.
* Regla práctica: en redes fiables subir la tasa; en redes con pérdida o filtrado, bajar reintentos no, subir timeouts sí.

## Herramientas Clave

* **nmap** con flags de temporización y tasa.

## Metodología Paso a Paso

### Fase 1: Elegir plantilla base
Partir de una plantilla de timing (`-T4` para redes rápidas, `-T2` para sigilo) y afinar desde ahí.

### Fase 2: Ajustar tasa y reintentos
Fijar `--min-rate` para garantizar un mínimo de paquetes/s; reducir `--max-retries` para no perder tiempo en puertos sin respuesta.

### Fase 3: Gestionar timeouts
En redes lentas/filtradas, aumentar `--host-timeout` y los RTT para no descartar hosts/puertos prematuramente.

## Cheat Sheet de Comandos

```bash
# Plantillas de timing (0=paranoico/lento ... 5=insane/rápido)
nmap <TARGET> -T4

# Forzar una tasa mínima de paquetes por segundo (acelera escaneos grandes)
nmap <TARGET> --min-rate 300

# Limitar reintentos por puerto (evita esperas largas en filtrados)
nmap <TARGET> --max-retries 1

# Timeout por host (abandona hosts muy lentos)
nmap <TARGET> --host-timeout 5m

# Ajustar tiempos de RTT en redes con latencia
nmap <TARGET> --initial-rtt-timeout 200ms --max-rtt-timeout 500ms

# Paralelizar grupos de hosts
nmap <RANGO> --min-hostgroup 64

# Combinación típica para rango grande y fiable
nmap <RANGO> -sS -T4 --min-rate 500 --max-retries 2 -oA fast_scan
```

## "Gotchas" y Troubleshooting

* **-T5 pierde puertos**: `-T5` es muy agresivo y puede marcar puertos abiertos como cerrados por timeouts; en evaluaciones serias usar `-T4` como máximo.
* **--min-rate vs red**: Forzar tasas altas en una red saturada causa descartes; si ves resultados inconsistentes, baja la tasa o repite el escaneo.
* **Reintentos**: `--max-retries 0/1` acelera mucho pero puede perder puertos con respuesta intermitente; equilibrar según la fiabilidad de la red.
* **IDS/IPS**: Timings altos disparan alertas; para sigilo, combinar con `-T1/-T2` y las técnicas de la nota de *Firewall & IDS-IPS Bypass*.
