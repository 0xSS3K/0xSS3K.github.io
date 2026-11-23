### bash
```sh
find / -type f -name "user.txt" 2>/dev/null
find / -type f -name "root.txt" 2>/dev/null
find / -type f -name "flag.txt" 2>/dev/null
find / -type f -iname "*flag*.txt" 2>/dev/null
```

### cmd
```cmd
dir /s /b C:\user.txt C:\root.txt C:\flag.txt 2>nul
```

### ps
```powershell
# todos a la vez
Get-ChildItem -Path C:\ -Recurse -ErrorAction SilentlyContinue |
  Where-Object { $_.Name -in "user.txt","root.txt","flag.txt" }

# mostrar rutas
Get-ChildItem -Path C:\ -Recurse -ErrorAction SilentlyContinue | Where-Object { $_.Name -in "user.txt","root.txt","flag.txt" } | Select-Object -ExpandProperty FullName
```

