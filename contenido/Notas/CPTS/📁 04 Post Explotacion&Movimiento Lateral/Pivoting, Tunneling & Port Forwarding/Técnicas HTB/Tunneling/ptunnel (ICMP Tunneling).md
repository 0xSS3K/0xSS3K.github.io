---
tags:
  - pivoting
  - icmp
  - tunneling
---
## Conceptos Clave (TL;DR)

* **ptunnel-ng** encapsula una conexión TCP (y un SOCKS) dentro de paquetes **ICMP echo request/reply**, útil cuando sólo se permite tráfico ICMP (ping) de salida.
* Explota entornos donde el egress TCP está bloqueado pero el `ping` a Internet funciona.
* Consta de un proxy del lado servidor (pivote con salida ICMP) y un cliente (atacante) que expone un puerto local tunelizado.
* Muy evasivo frente a firewalls que no inspeccionan el payload ICMP, aunque IDS modernos pueden detectar ICMP anómalo.

## Herramientas Clave

* **ptunnel-ng** (servidor y cliente).
* **proxychains / ssh**: Para usar el puerto tunelizado.

## Metodología Paso a Paso

### Fase 1: Servidor en el pivote
Ejecutar ptunnel-ng en modo servidor en el host con salida ICMP.

### Fase 2: Cliente en el atacante
Lanzar el cliente apuntando al pivote y exponiendo un puerto local que viaja por ICMP.

### Fase 3: Usar el túnel
Conectar (p.ej. SSH) al puerto local, que se tuneliza por ICMP hasta el destino.

## Cheat Sheet de Comandos

```bash
# SERVIDOR (pivote con salida ICMP)
sudo ptunnel-ng -r<PIVOTE_IP> -R22

# CLIENTE (atacante): expone local 2222 -> por ICMP -> pivote:22
sudo ptunnel-ng -p<PIVOTE_IP> -l2222 -r<DEST_IP> -R22

# Usar el puerto tunelizado (p.ej. SSH + dynamic SOCKS encima)
ssh -p2222 -D 9050 user@127.0.0.1
# luego proxychains sobre 9050 para llegar a la red interna
```

## "Gotchas" y Troubleshooting

* **root/sudo**: ICMP raw sockets requieren privilegios elevados en ambos extremos.
* **Último recurso**: Es lento y llamativo; sólo tiene sentido cuando TCP/DNS saliente está bloqueado pero ICMP no.
* **Encadenar SSH**: Lo habitual es tunelizar SSH por ICMP y montar encima un `-D` (SOCKS) para operar cómodo con proxychains.
* **IDS**: Un volumen alto de ICMP con payload es detectable; usarlo con moderación.
