---
tags:
  - methodology
  - pentest
---
## Conceptos Clave (TL;DR)

* El **pre-engagement** define el "qué, cómo y hasta dónde" antes de tocar nada: alcance, objetivos, reglas y documentación legal.
* Documentos típicos: **NDA**, **Scoping Questionnaire**, **Rules of Engagement (RoE)**, **contrato/SOW** y la **autorización firmada** ("get out of jail letter").
* El **scope** detalla IPs/dominios/aplicaciones incluidas y excluidas, ventanas de tiempo y tipo de test (black/grey/white box).
* Un pre-engagement bien hecho evita problemas legales, malentendidos de alcance e incidentes en producción.

## Herramientas Clave

* **Plantillas de documentos** (NDA, RoE, SOW).
* **Cuestionario de scoping** para recopilar objetivos y restricciones.

## Metodología Paso a Paso

### Fase 1: Scoping
Recopilar activos objetivo, tamaño, tipo de test, objetivos del cliente y restricciones (horarios, sistemas frágiles).

### Fase 2: Acuerdos legales
Firmar NDA, contrato/SOW y la autorización; dejar por escrito las RoE.

### Fase 3: Logística
Definir contactos, canales de comunicación, manejo de hallazgos críticos y escalado de emergencias.

## Cheat Sheet de Comandos

```text
# Checklist de pre-engagement
[ ] NDA firmado
[ ] Scope definido (in-scope / out-of-scope: IPs, dominios, apps)
[ ] Tipo de test: Black / Grey / White box
[ ] Rules of Engagement: DoS? social eng.? horarios? prod?
[ ] Autorización firmada (fechas + alcance)
[ ] Contactos técnicos y de emergencia
[ ] Tratamiento de datos sensibles y hallazgos críticos
[ ] Entregables y fechas

# Tipos de test
Black box -> sin información previa
Grey box  -> información/credenciales parciales
White box -> acceso completo (código, arquitectura)
```

## "Gotchas" y Troubleshooting

* **Scope por escrito**: Los límites "de palabra" causan conflictos; todo in/out-of-scope debe estar firmado.
* **Hallazgo crítico**: Acordar de antemano qué hacer si se encuentra algo crítico o una brecha activa (parar y notificar).
* **Sistemas frágiles/producción**: Identificar sistemas sensibles para evitar DoS accidental; definir ventana horaria.
* **Autorización a mano**: Llevar siempre la carta de autorización durante el engagement (física o digital).
