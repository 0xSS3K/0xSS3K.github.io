---
tags:
  - nmap
  - enum
---
## Conceptos Clave (TL;DR)

* Guardar los resultados de cada escaneo es parte de la metodología: sirven de evidencia, permiten reanalizar sin relanzar y alimentan otras herramientas.
* Nmap soporta tres formatos de salida principales: **Normal (`-oN`)**, **Grepable (`-oG`)** y **XML (`-oX`)**; `-oA` genera los tres a la vez con un mismo nombre base.
* El XML es el más útil para post-procesado: se convierte a HTML con `xsltproc` o se importa en Metasploit y otras herramientas.
* El grepable (`-oG`) facilita extraer rápidamente hosts/puertos con `grep`/`awk` en la línea de comandos.

## Herramientas Clave

* **nmap -oA/-oN/-oG/-oX**: Opciones de guardado.
* **xsltproc**: Convierte el XML de Nmap en un informe HTML navegable.
* **grep / awk / cut**: Extracción rápida desde la salida grepable.

## Metodología Paso a Paso

### Fase 1: Elegir formato
Para trabajo manual, `-oA` (los tres) es lo más práctico: deja `.nmap`, `.gnmap` y `.xml`.

### Fase 2: Guardar durante el escaneo
Añadir la opción de salida con un nombre base descriptivo (por objetivo/fase).

### Fase 3: Post-procesar
Convertir el XML a HTML para el informe o filtrar el grepable para obtener listas de hosts/puertos.

## Cheat Sheet de Comandos

```bash
# Guardar en los tres formatos a la vez (base de nombre "target")
nmap <TARGET_IP> -sV -oA target

# Formatos individuales
nmap <TARGET_IP> -oN scan.nmap     # normal (legible)
nmap <TARGET_IP> -oG scan.gnmap    # grepable
nmap <TARGET_IP> -oX scan.xml       # XML

# Convertir XML a informe HTML
xsltproc scan.xml -o scan.html

# Extraer hosts con puerto 445 abierto desde el grepable
grep "445/open" scan.gnmap | awk '{print $2}'

# Listar sólo hosts "up"
grep "Status: Up" scan.gnmap | cut -d' ' -f2
```

## "Gotchas" y Troubleshooting

* **`-oA` siempre**: En un engagement, guardar los tres formatos evita tener que repetir escaneos (ruidosos y lentos) para obtener otro formato.
* **XML + xsltproc**: Si `xsltproc` no está, instalarlo; el HTML resultante es ideal como anexo de evidencia en el reporte.
* **Grepable en desuso**: El formato `-oG` está "obsoleto" oficialmente pero sigue siendo el más cómodo para one-liners; el XML es el camino "moderno" para parseo.
