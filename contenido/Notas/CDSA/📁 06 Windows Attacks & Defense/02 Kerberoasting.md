---
tags:
  - activedirectory
  - kerberoasting
  - kerberos
---
## Conceptos Clave (TL;DR)

- Un **SPN** asocia un servicio a una cuenta. Al pedir un **TGS**, se cifra con el hash NTLM de la cuenta de servicio.
- **Kerberoasting**: obtener el TGS de cuentas con SPN y crackearlo offline. El éxito depende de la fuerza del password.
- Encriptación: AES (más lento de crackear), RC4, DES (legacy). El atacante puede forzar downgrade a RC4.
- Es post-explotación: requiere un usuario de dominio válido.

## Herramientas Clave

| Herramienta | Uso |
|---|---|
| Rubeus | `kerberoast` extrae los TGS de todos los usuarios con SPN |
| hashcat | `-m 13100` (Kerberoastable TGS) |
| John | `--format=krb5tgs` |

## Cheat Sheet de Comandos

```powershell
# Extraer tickets (Windows)
.\Rubeus.exe kerberoast /outfile:spn.txt
```

```bash
# Crackear (Kali)
hashcat -m 13100 -a 0 spn.txt passwords.txt --outfile="cracked.txt"
sudo john spn.txt --fork=4 --format=krb5tgs --wordlist=passwords.txt --pot=results.pot
```

## Prevención

- Passwords de 100+ caracteres aleatorios (máx. 127 en AD) para cuentas con SPN.
- **gMSA** (Group Managed Service Accounts): AD rota la password a 127 caracteres automáticamente; atado a un servidor. No todas las apps lo soportan (sí IIS y SQL).
- No asignar SPNs innecesarios y limpiar los obsoletos.

## Detección (logs)

- **Event ID 4769** (TGS solicitado): volumen enorme, no sirve solo. Si el entorno es solo AES, alertar sobre tickets **RC4** (ticket options) es un buen indicador.
- Rubeus pide un ticket por cada usuario con SPN: alertar si un mismo usuario o máquina genera más de ~10 tickets en un minuto (dos reglas: por usuario y por máquina de origen).

## Honeypot

- Usuario honeypot con SPN que parezca legítimo (IIS o SQL), viejo (2+ años, ideal 5+), con la password sin cambiar hace tiempo pero fuerte, con algunos privilegios. Cualquier TGS solicitado para él es sospechoso.
