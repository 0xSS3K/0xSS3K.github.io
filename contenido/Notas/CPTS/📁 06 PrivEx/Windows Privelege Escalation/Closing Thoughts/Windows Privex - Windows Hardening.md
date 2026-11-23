---
tags:
  - windows
  - privex
  - hardening
  - defense
---
## Conceptos Clave (TL;DR)

* El endurecimiento de Windows busca cerrar los vectores de PrivEx vistos en el módulo: permisos débiles, servicios vulnerables, privilegios peligrosos y credenciales en claro.
* Medidas clave: mínimo privilegio, **LAPS** (contraseñas de admin local únicas y rotadas), parcheo, y restricción de los privilegios "peligrosos" (SeImpersonate, SeDebug).
* Protección de credenciales: **Credential Guard**, deshabilitar WDigest, y evitar cuentas de servicio con privilegios excesivos.
* Control de ejecución y superficie: **AppLocker/WDAC**, UAC en máximo, y auditoría/monitorización de eventos.

## Herramientas Clave

* **LAPS**: Gestión de contraseñas de admin local.
* **Credential Guard / AppLocker / WDAC**: Protección de credenciales y control de aplicaciones.
* **accesschk / Group Policy**: Auditar y aplicar permisos y políticas.

## Metodología Paso a Paso (lado defensivo)

### Fase 1: Reducir privilegios y superficie
Aplicar mínimo privilegio, quitar usuarios de grupos privilegiados innecesarios y limitar los privilegios de tokens peligrosos.

### Fase 2: Proteger credenciales
Desplegar LAPS, habilitar Credential Guard, deshabilitar WDigest y evitar contraseñas en GPP/scripts/registro.

### Fase 3: Controlar ejecución y auditar
Implementar AppLocker/WDAC, mantener UAC alto, parchear y monitorizar eventos de escalada (creación de servicios, cambios de permisos).

## Cheat Sheet de Comandos

```powershell
# Deshabilitar WDigest (evita contraseñas en claro en LSASS)
reg add "HKLM\SYSTEM\CurrentControlSet\Control\SecurityProviders\WDigest" /v UseLogonCredential /t REG_DWORD /d 0 /f

# Comprobar estado de Credential Guard
Get-CimInstance -ClassName Win32_DeviceGuard -Namespace root\Microsoft\Windows\DeviceGuard

# Auditar permisos débiles sobre binarios de servicios
accesschk.exe /accepteula -uwcqv "Authenticated Users" *

# LAPS: comprobar que la contraseña de admin local está gestionada (ejemplo)
Get-AdmPwdPassword -ComputerName HOST

# Revisar privilegios peligrosos asignados
whoami /priv
```

## "Gotchas" y Troubleshooting

* **LAPS mata el reuse**: Contraseñas de admin local únicas por host impiden el movimiento lateral por password reuse (PtH incluido en gran medida).
* **WDigest**: En sistemas antiguos puede estar activo y exponer contraseñas en claro en LSASS; deshabilitarlo es prioritario.
* **Privilegios peligrosos**: SeImpersonate/SeAssignPrimaryToken en cuentas de servicio habilitan los "Potato"; limitarlos a lo imprescindible.
* **Defensa en profundidad**: Ninguna medida basta sola; combinar parcheo + mínimo privilegio + protección de credenciales + control de ejecución.
