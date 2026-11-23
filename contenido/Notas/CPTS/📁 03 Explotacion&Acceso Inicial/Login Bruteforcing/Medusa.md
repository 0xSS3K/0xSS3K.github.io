---
tags:
  - bruteforce
  - medusa
---
## Conceptos Clave (TL;DR)

* **Medusa** es un brute-forcer de login paralelo, modular y rápido; alternativa a Hydra con sintaxis algo distinta.
* Soporta múltiples protocolos mediante módulos (`ssh`, `ftp`, `smbnt`, `http`, `rdp`, `mysql`, etc.).
* Su paralelismo se controla a dos niveles: hilos por host (`-t`) e hilos por lista de hosts (`-T`).
* Útil cuando Hydra falla con un protocolo concreto o para contrastar resultados (distinta implementación = distinto comportamiento).

## Herramientas Clave

* **medusa**: Motor de brute forcing modular.
* **medusa -d**: Lista los módulos disponibles.

## Metodología Paso a Paso

### Fase 1: Elegir módulo y objetivo
Identificar el protocolo y comprobar que Medusa tiene módulo (`medusa -d`).

### Fase 2: Construir el ataque
Definir host (`-h`), usuario/lista (`-u`/`-U`), contraseña/lista (`-p`/`-P`) y módulo (`-M`).

### Fase 3: Ajustar paralelismo
Controlar hilos (`-t`) para equilibrar velocidad y riesgo de lockout/detección.

## Cheat Sheet de Comandos

```bash
# Listar módulos
medusa -d

# SSH con usuario fijo y diccionario de contraseñas
medusa -h <TARGET_IP> -u admin -P /usr/share/wordlists/rockyou.txt -M ssh

# FTP con listas de usuarios y contraseñas
medusa -h <TARGET_IP> -U users.txt -P passwords.txt -M ftp

# Varios hosts desde fichero
medusa -H hosts.txt -U users.txt -P passwords.txt -M ssh -t 4

# HTTP form / basic auth (módulo http)
medusa -h <TARGET_IP> -u admin -P passwords.txt -M http -m DIR:/admin -T 10

# Opciones útiles
#   -t N   hilos por host
#   -T N   hilos por conjunto de hosts
#   -f     detenerse al primer acierto por host
#   -b     modo silencioso (menos output)
```

## "Gotchas" y Troubleshooting

* **`-f` para parar al acertar**: Sin `-f`, Medusa sigue probando aunque ya tenga la credencial válida.
* **Módulo correcto**: SMB moderno usa `smbnt`; usar el módulo equivocado da falsos negativos. Verifica con `medusa -d`.
* **Medusa vs Hydra**: Si uno falla con un servicio (parsing de la respuesta, versión del protocolo), probar el otro antes de descartar que haya credenciales débiles.
* **Lockout**: Igual que con Hydra, vigilar la política de bloqueo; bajar `-t` reduce el riesgo.
