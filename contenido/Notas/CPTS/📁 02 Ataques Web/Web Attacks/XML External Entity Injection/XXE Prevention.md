---
tags:
  - webapp
  - xxe
  - mitigation
---
## Conceptos Clave (TL;DR)

* La causa raíz de XXE es un parser XML que procesa **entidades externas** (DTDs) con la entrada del usuario; la defensa principal es **deshabilitar DTDs y entidades externas** en el parser.
* Si deshabilitar DTDs por completo no es viable, hay que deshabilitar al menos `external-general-entities` y `external-parameter-entities`.
* Defensa en profundidad: usar formatos de datos menos complejos (JSON) cuando sea posible, actualizar librerías XML y aplicar el principio de mínimo privilegio al proceso.
* Cada lenguaje/librería tiene su forma concreta de endurecer el parser; la configuración insegura suele ser el valor por defecto en versiones antiguas.

## Herramientas Clave

* **Librerías de parseo XML** (libxml, DocumentBuilderFactory, lxml, etc.) configuradas de forma segura.

## Metodología Paso a Paso

### Fase 1: Deshabilitar DTDs
Configurar el parser para rechazar cualquier `DOCTYPE`; es la mitigación más completa porque elimina de raíz las entidades.

### Fase 2: Deshabilitar entidades externas
Si se necesitan DTDs, desactivar específicamente las entidades externas generales y de parámetro, y la expansión de entidades.

### Fase 3: Endurecer el entorno
Validar/allow-list la entrada, mantener las librerías actualizadas y limitar lo que el proceso puede leer (para reducir el impacto de un file disclosure).

## Cheat Sheet de Comandos

```java
// Java (DocumentBuilderFactory) — deshabilitar DTDs por completo
DocumentBuilderFactory dbf = DocumentBuilderFactory.newInstance();
dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
dbf.setFeature("http://xml.org/sax/features/external-general-entities", false);
dbf.setFeature("http://xml.org/sax/features/external-parameter-entities", false);
dbf.setExpandEntityReferences(false);
```

```php
// PHP (libxml < 2.9) — evitar carga de entidades externas
libxml_set_external_entity_loader(null);
// En libxml >= 2.9 las entidades externas están deshabilitadas por defecto
```

```python
# Python — usar defusedxml en lugar de la librería estándar
from defusedxml.ElementTree import parse
tree = parse("data.xml")   # bloquea entidades externas / billion laughs
```

## "Gotchas" y Troubleshooting

* **Valores por defecto inseguros**: Parsers antiguos (libxml < 2.9, versiones viejas de Java/.NET) procesan entidades externas por defecto; actualizar o endurecer explícitamente.
* **No fiarse del WAF**: Filtrar `<!DOCTYPE` o `<!ENTITY` es evadible con codificación UTF-16, comentarios o CDATA; la corrección real es a nivel de parser.
* **Billion Laughs / DoS**: Deshabilitar la expansión de entidades también mitiga ataques de denegación de servicio por entidades recursivas, no solo el file disclosure.
* **defusedxml**: En Python, la solución recomendada es sustituir la librería estándar por `defusedxml`, que ya viene endurecida.
