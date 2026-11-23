---
tags:
  - powershell
  - getwinevent
  - eventlogs
---
## Conceptos Clave (TL;DR)

- `Get-WinEvent` consulta en masa los logs clásicos, los de Windows Event Log, los de ETW y los archivos `.evtx` exportados.
- Formas de filtrar: `-FilterHashtable` (rápido y simple), `-FilterXml`, `-FilterXPath` y `Where-Object` sobre `Properties[n]`.
- Sysmon 1 y 3 del mismo proceso en poco tiempo puede indicar un proceso hablando con un C2 apenas se creó.

## Cheat Sheet de Comandos

### Listar logs y providers
```powershell
# Logs disponibles: nombre, cantidad, clásico (.evt) o nuevo (.evtx), habilitado, modo (Circular/Retain/AutoBackup), tipo
Get-WinEvent -ListLog * | Select-Object LogName, RecordCount, IsClassicLog, IsEnabled, LogMode, LogType | Format-Table -AutoSize

# Providers y el log al que escriben
Get-WinEvent -ListProvider * | Format-Table -AutoSize
```

### Leer logs
```powershell
# Últimos 50 eventos de System
Get-WinEvent -LogName 'System' -MaxEvents 50 | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize

# Los 30 más antiguos
Get-WinEvent -LogName 'Microsoft-Windows-WinRM/Operational' -Oldest -MaxEvents 30 | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize

# Desde un .evtx exportado
Get-WinEvent -Path 'C:\Tools\chainsaw\EVTX-ATTACK-SAMPLES\Execution\exec_sysmon_1_lolbin_pcalua.evtx' -MaxEvents 5 | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize
```

### FilterHashtable
```powershell
# Sysmon 1 y 3
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=1,3} | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize

# En un .evtx
Get-WinEvent -FilterHashtable @{Path='C:\ruta\archivo.evtx'; ID=1,3} | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize

# Rango de fechas (StartTime inclusivo, EndTime exclusivo)
$startDate = (Get-Date -Year 2023 -Month 5 -Day 28).Date
$endDate   = (Get-Date -Year 2023 -Month 6 -Day 3).Date
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=1,3; StartTime=$startDate; EndTime=$endDate} | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize
```

### Parsear el XML del evento (campos de EventData)
```powershell
# Conexiones Sysmon 3 hacia una IP sospechosa: SourceIP, DestinationIP, ProcessGuid, ProcessId
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=3} | ForEach-Object {
    $xml = [xml]$_.ToXml()
    $eventData = $xml.Event.EventData.Data
    New-Object PSObject -Property @{
        SourceIP      = $eventData | Where-Object {$_.Name -eq "SourceIp"} | Select-Object -ExpandProperty '#text'
        DestinationIP = $eventData | Where-Object {$_.Name -eq "DestinationIp"} | Select-Object -ExpandProperty '#text'
        ProcessGuid   = $eventData | Where-Object {$_.Name -eq "ProcessGuid"} | Select-Object -ExpandProperty '#text'
        ProcessId     = $eventData | Where-Object {$_.Name -eq "ProcessId"} | Select-Object -ExpandProperty '#text'
    }
} | Where-Object {$_.DestinationIP -eq "52.113.194.132"}
```

### FilterXml
```powershell
# Sysmon 7 con carga de clr.dll o mscoree.dll (.NET en procesos raros)
$Query = @"
<QueryList>
  <Query Id="0">
    <Select Path="Microsoft-Windows-Sysmon/Operational">*[System[(EventID=7)]] and *[EventData[Data='mscoree.dll']] or *[EventData[Data='clr.dll']]</Select>
  </Query>
</QueryList>
"@
Get-WinEvent -FilterXml $Query | ForEach-Object {Write-Host $_.Message `n}
```

### FilterXPath
```powershell
# Instalación de herramientas Sysinternals (aceptación del EULA en el registry)
Get-WinEvent -LogName 'Microsoft-Windows-Sysmon/Operational' -FilterXPath "*[EventData[Data[@Name='Image']='C:\Windows\System32\reg.exe']] and *[EventData[Data[@Name='CommandLine']='`"C:\Windows\system32\reg.exe`" ADD HKCU\Software\Sysinternals /v EulaAccepted /t REG_DWORD /d 1 /f']]" | Select-Object TimeCreated, ID, ProviderName, LevelDisplayName, Message | Format-Table -AutoSize

# Conexiones a una IP concreta
Get-WinEvent -LogName 'Microsoft-Windows-Sysmon/Operational' -FilterXPath "*[System[EventID=3] and EventData[Data[@Name='DestinationIp']='52.113.194.132']]"
```

### Filtrar por propiedades
```powershell
# Todas las propiedades de un evento
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=1} -MaxEvents 1 | Select-Object -Property *

# Sysmon 1 donde ParentCommandLine (Properties[21]) contiene -enc (PowerShell codificado)
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; ID=1} | Where-Object {$_.Properties[21].Value -like "*-enc*"} | Format-List
```

### Recorrer todos los .evtx de un directorio
```powershell
# Buscar en todos los evtx de una carpeta (ej. 5142 = share creado, para el \\*\PRINT)
Get-ChildItem "C:\Tools\chainsaw\EVTX-ATTACK-SAMPLES\Lateral Movement\*.evtx" | ForEach-Object {
    Get-WinEvent -Path $_.FullName -ErrorAction SilentlyContinue
} | Where-Object {$_.Message -like "*\\*\PRINT*"} | Select-Object TimeCreated, Id, Message | Format-List
```

## "Gotchas" y Troubleshooting

- `EndTime` es **exclusivo**: para incluir el 2 de junio hay que poner el 3.
- Los nombres de campo (`Image`, `CommandLine`, `DestinationIp`) se ven en la pestaña XML del evento en el Event Viewer. La estructura de EVTX está documentada en libyal/libevtx.
- El índice de `Properties[n]` depende del Event ID: en Sysmon 1, `[21]` es ParentCommandLine.
