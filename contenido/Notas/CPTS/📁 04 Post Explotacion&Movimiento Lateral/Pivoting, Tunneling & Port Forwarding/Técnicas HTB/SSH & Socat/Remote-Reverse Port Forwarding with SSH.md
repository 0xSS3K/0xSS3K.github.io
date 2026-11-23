---
tags:
  - pivoting
  - ssh
---
## Conceptos Clave (TL;DR)

* El **remote/reverse port forwarding** (`ssh -R`) hace que un puerto del servidor SSH remoto reenvíe hacia un servicio accesible desde el cliente SSH.
* Se usa para "traer" un servicio de nuestra máquina (p.ej. un listener de Metasploit) hacia la red interna, de modo que un host interno pueda conectar de vuelta a nosotros a través del pivote.
* Es el inverso del local forwarding (`-L`): con `-R` el punto de escucha está en el extremo remoto.
* Caso típico: una reverse shell desde un host interno que no puede alcanzar nuestra IP directamente, pero sí al pivote.

## Herramientas Clave

* **ssh -R**: Remote port forwarding.
* **ssh -L**: Local port forwarding (comparación).

## Metodología Paso a Paso

### Fase 1: Preparar el listener local
Levantar en el atacante el servicio al que el host interno debe conectar (p.ej. handler de Metasploit en el 8000).

### Fase 2: Crear el forward remoto
Desde el pivote (o vía SSH al pivote), abrir un `-R` que escuche en un puerto del pivote y reenvíe a nuestro listener.

### Fase 3: Disparar la conexión
Configurar el payload del host interno para conectar al puerto del pivote, que será tunelizado hasta nuestro listener.

## Cheat Sheet de Comandos

```bash
# LOCAL forward (-L): accedemos a un servicio interno a través del pivote
#   atacante:1234 -> (pivote) -> target_interno:3306
ssh -L 1234:10.10.20.50:3306 user@pivote

# REMOTE/REVERSE forward (-R): exponemos NUESTRO servicio en el pivote
#   host_interno -> pivote:8000 -> atacante:8000 (listener msf)
ssh -R 8000:localhost:8000 user@pivote

# Combinado con un handler de Metasploit en el atacante (puerto 8000)
# set LHOST <pivote_interno_ip> ; set LPORT 8000
# El payload del target apunta a pivote:8000, que vuelve por el túnel al msf

# Flags útiles
#   -N  no ejecutar comando remoto (solo túnel)
#   -f  background
#   -v  depurar el forward
```

## "Gotchas" y Troubleshooting

* **GatewayPorts**: Para que el `-R` escuche en todas las interfaces del pivote (no solo localhost), el servidor SSH necesita `GatewayPorts yes`; si no, el host interno no podrá conectar al puerto reenviado.
* **-L vs -R**: `-L` = "quiero llegar a algo interno"; `-R` = "quiero que algo interno llegue a mí". Confundirlos es el error más común.
* **LHOST del payload**: Con `-R`, el `LHOST` del payload debe ser la IP interna del pivote (lo que el target ve), no la del atacante.
