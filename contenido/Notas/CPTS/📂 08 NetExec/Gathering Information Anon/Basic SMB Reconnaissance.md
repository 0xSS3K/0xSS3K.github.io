---
tags:
  - "#windows"
  - "#active"
  - "#SMB"
  - "#reconocimiento"
  - "#netexec"
  - "#enum"
---
## Uso

El primer paso al comprometer una red Windows es el reconocimiento SMB. NetExec permite identificar hosts activos, versiones de SO, nombre de dominio, firmas SMB y si el host es un controlador de dominio, todo sin necesidad de credenciales.

Casos de uso principales:

- Descubrir hosts con SMB expuesto en la red
- Identificar versión del sistema operativo y nombre de dominio
- Comprobar si SMB signing está habilitado (relevante para ataques relay)
- Obtener el nombre NetBIOS y hostname del objetivo

---

## Cheat Sheet

```bash
# Escanear un host único
nxc smb <IP>

# Escanear un rango de red
nxc smb <IP>/24

# Escanear desde un archivo de IPs
nxc smb targets.txt

# Mostrar solo hosts con SMB signing deshabilitado (candidatos para relay)
nxc smb <IP>/24 --gen-relay-list relay_targets.txt

# Obtener información del dominio
nxc smb <IP> --domain

# Verbose para más detalle
nxc smb <IP> -v

# Ver información del SO
nxc smb <IP>/24 --no-bruteforce
```

Salida típica de `nxc smb <IP>`:

```
SMB   192.168.1.10   445   DC01   [*] Windows 10.0 Build 17763 (name:DC01) (domain:corp.local) (signing:True) (SMBv1:False)
```

Campos relevantes:

|Campo|Descripción|
|---|---|
|`name`|Hostname NetBIOS|
|`domain`|Dominio al que pertenece|
|`signing:True/False`|Si SMB signing está activo|
|`SMBv1:True/False`|Si tiene SMBv1 habilitado (riesgo)|

---

## Troubleshooting

**No aparecen hosts en el escaneo de red**

- Verificar que el puerto 445 está abierto: `nmap -p 445 <IP>/24`
- Comprobar conectividad básica: `ping <IP>`
- Algunos hosts filtran ICMP pero tienen SMB abierto; usar `--no-icmp` si el tool lo soporta

**Error `Connection refused` o `timeout`**

- El host puede tener firewall bloqueando 445
- Probar con el puerto 139: algunos entornos legacy usan NetBIOS sobre TCP

**`signing:True` en todos los hosts**

- Los ataques NTLM relay no funcionarán directamente en esos hosts
- Buscar excepciones: workstations suelen tener signing deshabilitado aunque los DCs no

**SMBv1 detectado**

- Indica sistema desactualizado, potencialmente vulnerable a EternalBlue (MS17-010)
- Documentar para el reporte

**Resultado vacío en rango /24**

- Comprobar si el segmento de red es correcto
- Asegurarse de tener ruta al segmento (routing)