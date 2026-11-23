---
tags:
  - fundamentos
  - pentest
  - methodology
---
## Conceptos Clave (TL;DR)

* Vocabulario base del pentest: **shell**, **payload**, **foothold**, **privilege escalation**, **pivoting**, **CVE/CVSS**, **hash**, **IOC**.
* El flujo mental básico de una máquina: **enumerar → encontrar vector → explotar (foothold) → escalar privilegios → saquear/pivotar**.
* La **enumeración** es la fase que más determina el éxito; la mayoría de los atascos se resuelven volviendo a enumerar.
* Distinguir **acceso inicial** (usuario sin privilegios) de **compromiso total** (root/SYSTEM/Domain Admin) orienta el objetivo de cada fase.

## Herramientas Clave

* **nmap** (enumeración), **gobuster/ffuf** (web), **searchsploit** (exploits), **nc** (shells), **linpeas/winpeas** (privesc).

## Metodología Paso a Paso

### Fase 1: Enumeración de servicios
Escanear puertos/servicios y versiones; por cada servicio abierto, enumerar en profundidad.

### Fase 2: Web enumeration (si aplica)
Descubrir directorios, tecnologías y vulnerabilidades web.

### Fase 3: Public exploits y foothold
Buscar exploits para las versiones encontradas y obtener una shell.

### Fase 4: Privilege escalation
Enumerar el sistema (linpeas/winpeas), identificar el vector y escalar a root/SYSTEM.

## Cheat Sheet de Comandos

```bash
# Enumeración inicial
nmap -sV -sC -p- <IP> -oA nmap/full
# Web
gobuster dir -u http://<IP> -w /usr/share/wordlists/dirb/common.txt
ffuf -u http://<IP>/FUZZ -w /usr/share/seclists/Discovery/Web-Content/common.txt
# Exploits
searchsploit <servicio> <versión>
# Shell
nc -lvnp 443
# PrivEsc
./linpeas.sh ; .\winPEASx64.exe

# Glosario rápido
# foothold  -> primer acceso (usuario normal)
# privesc   -> escalada a root/SYSTEM
# pivoting  -> saltar a otra red vía host comprometido
# payload   -> código que da la shell/acceso
# IOC       -> Indicator of Compromise
```

## "Gotchas" y Troubleshooting

* **Atascado = enumera más**: El 90% de los bloqueos se resuelven enumerando mejor (puertos altos, vhosts, archivos ocultos), no con un exploit nuevo.
* **Versión exacta**: Anotar la versión precisa de cada servicio; es la clave para buscar el exploit correcto.
* **Nota de profundización**: Cada tema aquí resumido tiene su módulo dedicado en estas notas (Recon, Shells & Payloads, PrivEx, Pivoting, etc.).
* **Shell estable**: Tras el foothold, estabilizar la shell (TTY) antes de seguir.
