---
tags:
  - windows
  - privex
  - groups
---
## Conceptos Clave (TL;DR)

* El grupo **Hyper-V Administrators** tiene control total sobre la virtualización; sus miembros pueden gestionar VMs y, por diseño, escalar a SYSTEM en el host.
* Vector histórico: **CVE-2018-0952** — al borrar una VM, `vmms.exe` (SYSTEM) sigue un enlace simbólico creado por el atacante y ejecuta/elimina un archivo privilegiado, permitiendo DLL hijacking como SYSTEM.
* Al controlar las máquinas virtuales, un miembro puede también montar sus VHD/VHDX y leer/alterar su contenido (incluidos otros sistemas y sus credenciales).
* Es un grupo privilegiado "oculto": pertenecer a él equivale prácticamente a admin local del host.

## Herramientas Clave

* **Explotación de symlink (CVE-2018-0952)**: Creación de enlaces (`CreateSymlink`) + DLL maliciosa.
* **PowerShell Hyper-V module**: Gestión de VMs y discos.
* **whoami /groups**: Confirmar pertenencia al grupo.

## Metodología Paso a Paso

### Fase 1: Confirmar pertenencia
Verificar que el usuario pertenece a "Hyper-V Administrators".

### Fase 2: Elegir vector
En sistemas sin parchear, explotar el symlink de `vmms.exe` (CVE-2018-0952) para cargar una DLL como SYSTEM; en otros, abusar del control de VMs/VHDs.

### Fase 3: Escalar
Colocar la DLL hijackeada en la ruta que `vmms.exe` cargará y disparar la operación privilegiada.

## Cheat Sheet de Comandos

```powershell
# Confirmar pertenencia al grupo
whoami /groups | findstr /i "Hyper-V"

# Gestionar VMs / montar discos (abuso del control de VMs)
Get-VM
Get-VMHardDiskDrive -VMName "Target"
Mount-VHD -Path "C:\VMs\Target\disk.vhdx"    # montar y saquear credenciales de la VM

# CVE-2018-0952: generar la DLL y el symlink con el PoC (CreateSymlink + DLL)
#   El PoC crea el enlace que vmms.exe (SYSTEM) seguirá al operar sobre la VM
```

## "Gotchas" y Troubleshooting

* **CVE-2018-0952 parcheado**: En sistemas actualizados el vector del symlink no funciona; recurrir al abuso directo de VMs/VHDs.
* **Montar VHDX**: Montar el disco de otra VM permite leer SAM/NTDS o archivos sensibles sin tocar la VM en ejecución.
* **Equivale a admin del host**: Tratar la pertenencia a este grupo como acceso administrativo efectivo al hipervisor.
