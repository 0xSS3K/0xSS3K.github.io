---
tags:
  - windows
  - active-directory
  - SMB
  - netexec
  - enum
  - shares
  - reconocimiento
  - credenciales
---
## Uso

El spidering de shares SMB permite mapear y buscar de forma automatizada archivos con información sensible en todos los recursos compartidos accesibles. NetExec con el módulo `spider_plus` indexa el contenido de los shares y puede descargar archivos de interés como configs, scripts, documentos con credenciales, backups, etc.

Casos de uso principales:
- Mapear todos los archivos accesibles en shares de la red
- Buscar archivos con extensiones sensibles (`.config`, `.xml`, `.ps1`, `.kdbx`, `.xlsx`)
- Descargar archivos específicos que puedan contener credenciales
- Identificar información crítica en shares mal configurados

---

## Cheat Sheet

```bash
# Listar shares disponibles
nxc smb <IP> -u <u> -p <p> --shares

# Spider completo con spider_plus (indexa, no descarga)
nxc smb <IP> -u <u> -p <p> -M spider_plus

# Spider en un share específico
nxc smb <IP> -u <u> -p <p> -M spider_plus -o SHARE=<nombre_share>

# Spider con descarga de archivos
nxc smb <IP> -u <u> -p <p> -M spider_plus -o DOWNLOAD_FLAG=True

# Excluir extensiones que no interesan
nxc smb <IP> -u <u> -p <p> -M spider_plus -o EXCLUDE_EXTS=exe,dll,jpg,png

# Limitar profundidad de recursión
nxc smb <IP> -u <u> -p <p> -M spider_plus -o DEPTH=3

# Ver output del spider en archivo JSON
# Los resultados se guardan en ~/.nxc/logs/spider_plus/

# Buscar patrones en el output guardado
cat ~/.nxc/logs/spider_plus/*.json | python3 -m json.tool | grep -i "password\|secret\|cred\|config"

# Descargar un archivo específico
nxc smb <IP> -u <u> -p <p> --get-file '\\ruta\\en\\share\\archivo.txt' /tmp/archivo_local.txt

# Subir archivo a un share
nxc smb <IP> -u <u> -p <p> --put-file /tmp/local.txt '\\ruta\\remota\\local.txt'

# Buscar cadenas en archivos de un share (manual con smbmap alternativo)
smbmap -H <IP> -u <u> -p <p> -R <share> --depth 5

# Conectar interactivamente para navegar
smbclient //<IP>/<share> -U '<dominio>\<user>%<pass>'
```

Extensiones de alto valor a buscar:
| Extensión | Contenido potencial |
|---|---|
| `.xml`, `.config` | Credenciales de apps |
| `.ps1`, `.bat`, `.vbs` | Scripts con credenciales hardcodeadas |
| `.kdbx` | Base de datos KeePass |
| `.xlsx`, `.docx` | Documentos con contraseñas |
| `.key`, `.pem`, `.pfx` | Certificados y claves privadas |
| `web.config` | Credenciales IIS/ASP.NET |
| `*.ini`, `*.conf` | Configuraciones de servicios |

Output del spider_plus guardado en:
```
~/.nxc/logs/spider_plus/<IP>.json
```

---

## Troubleshooting

**`Access Denied` en share listado**
- El share aparece en la lista pero el usuario no tiene permisos de lectura
- Probar con diferentes cuentas comprometidas
- Verificar con qué permisos específicos: `nxc smb <IP> -u <u> -p <p> --shares`

**Spider tarda demasiado**
- Limitar a shares específicos con `-o SHARE=<nombre>`
- Reducir profundidad: `-o DEPTH=2`
- Excluir extensiones binarias: `-o EXCLUDE_EXTS=exe,dll,msi,iso`

**JSON de resultado vacío**
- El share puede estar vacío o no accesible
- Comprobar permisos reales conectándose manualmente con `smbclient`

**Archivo no se descarga con `--get-file`**
- La ruta debe usar `\\` (doble backslash) para separadores en Windows
- Incluir el nombre del share en la ruta: `//<share>/ruta/archivo`
- Asegurarse de que hay permisos de lectura sobre el archivo

**Spider_plus no encuentra archivos sensibles obvios**
- Algunos archivos tienen atributos de oculto; usar `smbclient` con `ls -a`
- Los archivos en carpetas con espacios en el nombre pueden dar problemas; citar la ruta

**Muchos resultados difíciles de filtrar**
- Parsear el JSON: `cat *.json | python3 -c "import sys,json; d=json.load(sys.stdin); [print(k) for k in d if any(x in k.lower() for x in ['pass','cred','secret','key'])]"`
