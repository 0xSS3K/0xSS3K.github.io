---
tags:
  - pivoting
  - ssh
  - sshuttle
---
## Conceptos Clave (TL;DR)

* **sshuttle** convierte una conexión SSH en una especie de VPN "a nivel de ruta": enruta automáticamente subredes internas a través del pivote sin configurar proxychains.
* Funciona sobre SSH estándar; solo necesita acceso SSH al pivote y Python en el pivote.
* Ventaja: las herramientas se usan **directamente** contra las IPs internas (sin `proxychains`), porque sshuttle manipula las rutas locales.
* Ideal para enumeración cómoda de una subred interna completa a través de un único pivote Linux.

## Herramientas Clave

* **sshuttle**: VPN-over-SSH a nivel de rutas (se instala en el atacante).

## Metodología Paso a Paso

### Fase 1: Confirmar acceso SSH
Tener credenciales/clave SSH válidas hacia el pivote y Python disponible en él.

### Fase 2: Levantar sshuttle
Indicar el pivote y la(s) subred(es) internas a enrutar.

### Fase 3: Operar directo
Usar nmap/herramientas contra las IPs internas como si fueran locales.

## Cheat Sheet de Comandos

```bash
# Enrutar la subred interna 10.10.20.0/24 a través del pivote
sshuttle -r user@<PIVOTE_IP> 10.10.20.0/24

# Con clave privada y resolución DNS remota
sshuttle -r user@<PIVOTE_IP> --dns 10.10.20.0/24 -e "ssh -i id_rsa"

# Varias subredes
sshuttle -r user@<PIVOTE_IP> 10.10.20.0/24 172.16.5.0/24

# Ahora las herramientas van directas (sin proxychains)
nmap -sV 10.10.20.50
xfreerdp /v:10.10.20.50
```

## "Gotchas" y Troubleshooting

* **Sin proxychains**: A diferencia de SOCKS, con sshuttle las herramientas apuntan directo a la IP interna; más cómodo para escaneos.
* **Requiere Python en el pivote**: sshuttle sube un pequeño script Python al pivote; si no hay Python, no funciona (usar SOCKS/chisel).
* **Solo pivotes Linux/Unix**: No sirve para pivotes Windows.
* **Privilegios locales**: En el atacante necesita sudo para manipular las rutas/iptables locales.
