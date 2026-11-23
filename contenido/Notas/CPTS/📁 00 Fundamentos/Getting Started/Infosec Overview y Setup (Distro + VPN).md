---
tags:
  - fundamentos
  - pentest
---
## Conceptos Clave (TL;DR)

* La seguridad ofensiva busca encontrar y demostrar fallos antes que un atacante real; el pentester trabajo bajo autorización y con metodología.
* El entorno de trabajo estándar es una **distro de pentest** (Kali / Parrot) con el toolkit preinstalado; conviene mantenerla actualizada y organizada.
* El acceso a los laboratorios/redes del cliente suele ser por **VPN** (OpenVPN): descargar el `.ovpn` y conectarse antes de poder alcanzar los objetivos.
* Mantener la organización desde el inicio (directorios por objetivo, notas, logging) es parte del profesionalismo y facilita el reporte.

## Herramientas Clave

* **Kali / Parrot OS**: Distribución con herramientas de pentest.
* **OpenVPN**: Conexión a la red objetivo/lab.
* **tmux / Obsidian / CherryTree**: Organización de sesiones y notas.

## Metodología Paso a Paso

### Fase 1: Preparar la distro
Actualizar el sistema y verificar el toolkit (nmap, Burp, Metasploit, etc.).

### Fase 2: Conectar por VPN
Descargar el archivo de configuración y establecer la conexión; confirmar conectividad con el objetivo.

### Fase 3: Organizar el espacio de trabajo
Crear estructura de directorios por engagement y arrancar el sistema de notas/logging.

## Cheat Sheet de Comandos

```bash
# Actualizar la distro
sudo apt update && sudo apt full-upgrade -y

# Conectar a la VPN del lab/cliente
sudo openvpn user.ovpn
# verificar la interfaz tun y conectividad
ip a show tun0
ping -c2 <TARGET_IP>

# Estructura de trabajo recomendada por objetivo
mkdir -p ~/engagement/{scans,loot,exploits,notes,evidence}

# Sesión persistente
tmux new -s htb
```

## "Gotchas" y Troubleshooting

* **Sin tun0 no hay objetivo**: Si no puedes alcanzar las IPs, confirma que la VPN está conectada (`ip a show tun0`) antes de depurar otra cosa.
* **Distro actualizada**: Herramientas desactualizadas dan falsos negativos; actualizar antes de empezar.
* **Organización desde el minuto 1**: Guardar cada escaneo/evidencia en su sitio evita rehacer trabajo y agiliza el reporte.
* **Un objetivo, un directorio**: No mezclar loot/escaneos de distintos objetivos.
