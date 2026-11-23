---
tags:
  - pivoting
  - windows
  - netsh
---
## Conceptos Clave (TL;DR)

* **netsh interface portproxy** es una utilidad nativa de Windows para crear reenvíos de puerto sin subir herramientas externas (LOLBin).
* Permite que un pivote Windows reenvíe conexiones de un puerto local hacia un host:puerto de la red interna.
* Al ser nativa, es sigilosa (no hay binario sospechoso) y persiste hasta que se elimina la regla.
* Requiere privilegios de administrador en el pivote.

## Herramientas Clave

* **netsh** (nativo de Windows).

## Metodología Paso a Paso

### Fase 1: Verificar privilegios
Confirmar que se dispone de admin/SYSTEM en el pivote (necesario para portproxy).

### Fase 2: Crear la regla de portproxy
Definir el puerto de escucha en el pivote y el destino interno (host:puerto).

### Fase 3: Ajustar firewall y conectar
Abrir el puerto en el firewall de Windows si hace falta y conectar desde el atacante al pivote.

## Cheat Sheet de Comandos

```cmd
REM Crear reenvío: pivote:8080 -> target_interno:3389
netsh interface portproxy add v4tov4 listenport=8080 listenaddress=0.0.0.0 connectport=3389 connectaddress=10.10.20.50

REM Listar reglas activas
netsh interface portproxy show all

REM Permitir el puerto en el firewall de Windows
netsh advfirewall firewall add rule name="fwd8080" dir=in action=allow protocol=TCP localport=8080

REM Eliminar la regla al terminar
netsh interface portproxy delete v4tov4 listenport=8080 listenaddress=0.0.0.0
```

## "Gotchas" y Troubleshooting

* **Admin obligatorio**: `portproxy` falla sin privilegios elevados.
* **IP Helper service**: portproxy depende del servicio "IP Helper" (iphlpsvc); si está detenido, no funciona.
* **Limpieza/OPSEC**: La regla persiste a reinicios; eliminarla al terminar el engagement para no dejar backdoors de red.
* **Firewall**: Si no conectas desde el atacante, casi siempre es el Windows Firewall bloqueando el `listenport`; añadir la regla de entrada.
