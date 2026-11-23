---
tags:
  - yara
  - detection
  - rules
---
## Conceptos Clave (TL;DR)

- **YARA**: pattern-matching para clasificar archivos/memoria por strings, regex o bytes. Ideal para detección y clasificación de malware e IOCs.
- **Sigma**: detección sobre logs/SIEM (ver notas separadas).
- Una regla YARA = `rule`, `meta`, `strings`, `condition`.

## Estructura de una regla

```yara
import "pe"
import "math"

rule Ransomware_WannaCry {
    meta:
        author = "..."
        description = "..."
        reference = "..."
    strings:
        $s1 = "tasksche.exe" fullword ascii
        $s2 = "www.iuqerf...com" ascii
        $hex = { 433A5C6372 79736973 }     // bytes hex
    condition:
        all of them
}
```

- El identificador no puede empezar por dígito ni superar 128 chars.
- Modificadores de string: `ascii`, `wide`, `nocase`, `fullword`.
- Condiciones:
  - `all of them`, `1 of ($x*)`, `6 of them`, `any of them`.
  - `filesize < 100KB`.
  - `uint16(0) == 0x5A4D` (MZ, ejecutable Windows).
  - `uint16(uint32(0x3c)) == 0x4550` (header PE válido).
  - `$dotnetMagic = "BSJB"` indica un assembly .NET.
- Módulos: **pe** (`pe.imphash()`, `pe.number_of_sections`, `pe.resources[i]`, `pe.number_of_signatures`), **math** (`math.entropy(offset, length)` -> >7.8 indica cifrado/compresión).

## Metodología Paso a Paso (desarrollar una regla)

1. String analysis (`strings`) para encontrar patrones únicos (ej. UPX0/1/2 = packeado; PDB path `C:\crysis\...\payload.pdb`).
2. Combinar con imphash, tamaño típico de la muestra y entropía de secciones (`entropy_pe_section.py`).
3. Para .NET: "reversear" con `monodis` o dnSpy para sacar clases/funciones.
4. **yarGen** genera reglas automáticamente (usa una DB de goodware para descartar strings benignos); requiere post-procesado manual.

```bash
# yarGen
python3 yarGen.py --update            # descarga las DBs
python3 yarGen.py -m /ruta/temp -o htb_sample.yar

# Compilar reglas (opcional, rendimiento y ofuscación) -> .yrc
yarac rules.yar rules.yrc
```

## "Gotchas" y Troubleshooting

- El hash exacto no detecta variantes; una regla con strings/imphash/entropía sí.
- yarGen produce reglas base; hay que revisarlas (quitar FPs, afinar condición).
- Alta entropía en `.rsrc` suele indicar un recurso cifrado/empaquetado (ej. Stonedrill, recurso 101).
