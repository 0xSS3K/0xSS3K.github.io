---
tags:
  - windows
  - privex
  - tools
---
## Conceptos Clave (TL;DR)

* Antes de atacar conviene conocer el arsenal estándar de enumeración y explotación de Windows PrivEx; cada herramienta cubre una fase.
* Enumeración automatizada: **winPEAS**, **Seatbelt**, **PowerUp/SharpUp**, **JAWS** — detectan rápidamente vectores comunes.
* Inspección de permisos: **accesschk.exe** (Sysinternals) para ACLs de servicios/archivos; **icacls** nativo.
* Post-explotación/credenciales: **mimikatz**, **LaZagne**, **Rubeus** (Kerberos), **PsExec**/**RunasCs** para cambiar de contexto.

## Herramientas Clave

* **winPEAS / Seatbelt / PowerUp / SharpUp**: Enumeración de vectores.
* **accesschk / icacls**: Permisos y ACLs.
* **mimikatz / LaZagne**: Volcado de credenciales.
* **RunasCs / PsExec**: Ejecución en otro contexto de usuario.

## Metodología Paso a Paso

### Fase 1: Enumeración automatizada
Lanzar winPEAS o Seatbelt para una foto rápida de vectores (servicios, permisos, credenciales, parches).

### Fase 2: Verificación manual
Confirmar hallazgos concretos con accesschk/icacls antes de explotar (evitar falsos positivos de los automáticos).

### Fase 3: Explotación/credenciales
Usar la herramienta acorde al vector (PowerUp para servicios, mimikatz para creds, Rubeus para Kerberos).

## Cheat Sheet de Comandos

```powershell
# Enumeración automatizada
.\winPEASx64.exe
.\Seatbelt.exe -group=all
powershell -ep bypass; Import-Module .\PowerUp.ps1; Invoke-AllChecks

# Permisos de servicios/archivos (Sysinternals accesschk, aceptar EULA con -accepteula)
accesschk.exe /accepteula -uwcqv "Authenticated Users" *
accesschk.exe /accepteula -quvw "C:\Path\service.exe"
icacls "C:\Path\service.exe"

# Credenciales
.\mimikatz.exe "privilege::debug" "sekurlsa::logonpasswords" exit
.\LaZagne.exe all

# Ejecutar como otro usuario
.\RunasCs.exe usuario password "cmd /c whoami"
```

## "Gotchas" y Troubleshooting

* **Detección AV**: winPEAS/mimikatz son muy detectados; en entornos con EDR usar versiones ofuscadas, ejecución en memoria o enumeración manual.
* **accesschk versión**: Usar una versión que soporte los flags necesarios; `/accepteula` evita el prompt que cuelga la ejecución no interactiva.
* **Automático ≠ verdad**: Los scripts dan pistas; validar manualmente antes de lanzar un exploit que pueda tumbar un servicio.
* **Arquitectura**: Ejecutar el binario x64/x86 acorde al proceso/SO para evitar resultados incompletos.
