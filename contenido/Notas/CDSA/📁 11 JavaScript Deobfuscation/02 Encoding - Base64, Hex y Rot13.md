---
tags:
  - javascript
  - encoding
  - base64
  - curl
---
## Conceptos Clave (TL;DR)

- El código ofuscado suele llevar texto **codificado** que se decodifica en runtime. Tres métodos comunes: base64, hex, rot13.
- Para replicar la función de un JS (ej. un POST a `/serial.php`) se usa curl.

## Cómo identificar el encoding

| Encoding | Señal |
|---|---|
| Base64 | Solo alfanuméricos + `+` `/`, padding con `=`, longitud múltiplo de 4 |
| Hex | Solo 0-9 y a-f |
| Rot13 (Caesar) | Texto que conserva estructura (`http://www` -> `uggc://jjj`) |

- Herramienta para auto-identificar: Cipher Identifier (boxentriq).

## Cheat Sheet de Comandos

```bash
# Base64
echo "texto" | base64
echo "aHR0cHM6..." | base64 -d

# Hex
echo "texto" | xxd -p
echo "687474..." | xxd -p -r

# Rot13 (encode y decode son el mismo)
echo "texto" | tr 'A-Za-z' 'N-ZA-Mn-za-m'

# Peticiones HTTP con curl
curl http://SERVER_IP:PORT/
curl -s http://SERVER_IP:PORT/ -X POST
curl -s http://SERVER_IP:PORT/serial.php -X POST -d "param1=sample"
curl -s http://SERVER_IP:PORT/serial.php -X POST -d "serial=DECODED_OUTPUT"
```

## "Gotchas" y Troubleshooting

- Más allá del encoding, muchos obfuscators usan **cifrado con clave**: si la clave no está en el script, es muy difícil de revertir.
- `-s` en curl reduce el ruido de la salida.
