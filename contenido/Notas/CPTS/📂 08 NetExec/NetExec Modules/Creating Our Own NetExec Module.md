---
tags:
  - windows
  - active-directory
  - netexec
  - desarrollo
  - modulos
  - python
  - personalizacion
---
## Uso

NetExec permite crear módulos personalizados en Python para automatizar tareas específicas que no están cubiertas por los módulos existentes. Esto es especialmente útil para automatizar checks repetitivos en un pentest, adaptar técnicas a entornos específicos o crear herramientas reutilizables para el equipo.

Casos de uso principales:
- Automatizar la búsqueda de información específica del entorno
- Crear módulos de explotación personalizados
- Extender NetExec con técnicas nuevas o propias
- Reutilizar y compartir módulos en el equipo

---

## Cheat Sheet

```python
# Estructura básica de un módulo NetExec para SMB
# Guardar en: ~/.nxc/modules/mi_modulo.py

class NXCModule:
    """
    Mi módulo personalizado para NetExec
    """
    name = "mi_modulo"               # Nombre (sin espacios)
    description = "Descripción del módulo"
    supported_protocols = ["smb"]    # smb, ldap, winrm, mssql, ssh, ftp, rdp
    opsec_safe = True                # True si no deja artefactos
    multiple_hosts = True            # True si funciona en múltiples hosts

    def options(self, context, module_options):
        """
        Define las opciones del módulo
        Uso: -o OPCION=valor
        """
        # Ejemplo de opción:
        self.TARGET_SHARE = module_options.get("SHARE", "C$")
        self.VERBOSE = module_options.get("VERBOSE", False)

    def on_login(self, context, connection):
        """
        Se ejecuta al autenticarse en un host
        """
        try:
            # Acceso a información de la conexión
            host = connection.host
            hostname = connection.hostname
            domain = connection.domain
            username = connection.username

            # Ejecutar un comando
            output = connection.execute("whoami", True)
            if output:
                context.log.highlight(f"[{host}] {output}")

            # Ejecutar PowerShell
            ps_output = connection.execute("powershell Get-Date", True)

            # Acceder a un share
            smb_connection = connection.conn
            shares = connection.shares()

            # Mostrar resultado
            context.log.success(f"Módulo ejecutado en {hostname}")

        except Exception as e:
            context.log.error(f"Error: {e}")

    def on_admin_login(self, context, connection):
        """
        Solo se ejecuta cuando el usuario es admin (Pwn3d!)
        """
        # Operaciones que requieren admin
        output = connection.execute("whoami /all", True)
        context.log.highlight(output)
```

```bash
# Instalar/usar el módulo
# Los módulos se buscan automáticamente en:
# ~/.nxc/modules/

# Verificar que el módulo aparece en la lista
nxc smb -L | grep mi_modulo

# Ejecutar el módulo
nxc smb <IP> -u <u> -p <p> -M mi_modulo

# Con opciones
nxc smb <IP> -u <u> -p <p> -M mi_modulo -o SHARE=Data VERBOSE=True

# Debug del módulo
nxc smb <IP> -u <u> -p <p> -M mi_modulo --verbose
```

```python
# Ejemplo práctico: módulo que busca archivos con "password" en el nombre
class NXCModule:
    name = "find_passwords"
    description = "Busca archivos con 'password' en el nombre en shares accesibles"
    supported_protocols = ["smb"]
    opsec_safe = True
    multiple_hosts = True

    def options(self, context, module_options):
        self.SHARE = module_options.get("SHARE", "C$")
        self.DEPTH = int(module_options.get("DEPTH", 5))

    def on_login(self, context, connection):
        try:
            smb = connection.conn
            shares = connection.shares()

            for share in shares:
                share_name = share["shi1_netname"].rstrip("\x00")
                if share_name in ["IPC$", "ADMIN$", "print$"]:
                    continue
                try:
                    self._spider_share(context, smb, share_name, "", 0)
                except Exception:
                    pass
        except Exception as e:
            context.log.error(str(e))

    def _spider_share(self, context, smb, share, path, depth):
        if depth > self.DEPTH:
            return
        try:
            files = smb.listPath(share, path + "*")
            for f in files:
                fname = f.get_longname()
                if fname in [".", ".."]:
                    continue
                full_path = f"{path}{fname}"
                if "password" in fname.lower():
                    context.log.highlight(f"\\\\{share}\\{full_path}")
                if f.is_directory():
                    self._spider_share(context, smb, share, full_path + "\\", depth + 1)
        except Exception:
            pass
```

Métodos disponibles en `connection`:
| Método | Descripción |
|---|---|
| `connection.execute(cmd, True)` | Ejecutar comando, devolver output |
| `connection.shares()` | Listar shares |
| `connection.conn` | Objeto SMB raw (impacket) |
| `connection.host` | IP del host |
| `connection.hostname` | NetBIOS hostname |
| `connection.domain` | Dominio |
| `connection.username` | Usuario |

---

## Troubleshooting

**El módulo no aparece en `nxc smb -L`**
- Verificar que el archivo está en `~/.nxc/modules/`
- Verificar que no hay errores de sintaxis Python: `python3 -c "import mi_modulo"`
- El nombre de la clase debe ser exactamente `NXCModule`

**`AttributeError` o `ImportError` al ejecutar**
- Revisar que los imports necesarios están al inicio del archivo
- NetExec usa impacket internamente; importar de impacket si se necesitan funciones SMB avanzadas
- Ejecutar con `--verbose` para ver el traceback completo

**El módulo funciona localmente pero no al distribuir**
- El módulo reside en el atacante, no en los targets
- Solo el código del módulo en `~/.nxc/modules/` importa; dependencias deben estar en el sistema del atacante

**`on_admin_login` no se ejecuta**
- Solo se llama cuando la autenticación devuelve `Pwn3d!`
- Si el usuario no es admin, usar `on_login` en su lugar

**Output no aparece en pantalla**
- Usar `context.log.success()`, `context.log.highlight()`, `context.log.info()` o `context.log.error()`
- No usar `print()` directamente; el logging de NetExec tiene su propio sistema
