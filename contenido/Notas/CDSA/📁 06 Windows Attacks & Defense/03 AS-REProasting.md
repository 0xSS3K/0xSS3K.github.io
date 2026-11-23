---
tags:
  - activedirectory
  - asreproasting
  - kerberos
---
## Conceptos Clave (TL;DR)

- Similar a Kerberoasting, pero contra usuarios con **"Do not require Kerberos preauthentication"** habilitado.
- Se obtiene un hash crackeable del AS-REP sin conocer la password.
- El éxito depende de la fuerza de la password del usuario (suelen ser más débiles que las de cuentas de servicio).

## Herramientas Clave

| Herramienta | Uso |
|---|---|
| Rubeus | `asreproast` extrae hashes de los usuarios sin preauth |
| hashcat | `-m 18200` (AS-REProastable) |

## Cheat Sheet de Comandos

```powershell
.\Rubeus.exe asreproast /outfile:asrep.txt
```

```bash
# Para que hashcat lo reconozca, agregar "23$" después de "$krb5asrep$"
# $krb5asrep$23$anni@eagle.local:...
sudo hashcat -m 18200 -a 0 asrep.txt passwords.txt --outfile asrepcrack.txt --force
```

## Prevención

- Usar la propiedad solo si es imprescindible; revisar trimestralmente.
- A los usuarios que la requieran, aplicarles una política de password aparte de **20+ caracteres**.

## Detección (logs)

- **Event ID 4768** (TGT solicitado): volumen abundante. Correlacionar con la IP/VLAN de origen de logins conocidos.
- **Pre-Authentication Type = 0** (logon sin preauth) es el indicador. Las tools suelen pedir RC4 (`0x17` en Ticket Encryption Type); Rubeus usa RC4 por defecto.

## Honeypot

- Usuario honeypot que sea el señuelo, pero si es el **único** sin preauth es demasiado evidente. Viejo, con logins posteriores al último cambio de password y con algunos privilegios.
