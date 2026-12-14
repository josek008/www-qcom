# Auditoría de calidad

## Specs

### S1

- Pasa la skill Impeccable como auditoría sobre Home, Fintech y Lifeline y aplica solo lo que no contradiga DESIGN.md.

### S2

- Con Playwright: capturas a 375, 768, 1280 y 1440 px de cada página en EN y ES; revisa desbordes, contraste y foco por teclado.

### S3

- Lighthouse ≥ 95 en las 4 categorías. Entrégame un resumen de lo que corregiste y lo que queda pendiente.

## Tasks

- [x] T1 (route: worker; commit: 1f8816a) — Auditar Home, Fintech y Lifeline con Impeccable y contrastar los hallazgos con DESIGN.md. (S1)
- [x] T2 (route: worker; commit: 1f8816a) — Crear los scripts de auditoría y registrar la línea base con Playwright en las 26 rutas EN y ES a 375, 768, 1280 y 1440 px (104 capturas). Revisar desbordes, contraste y foco por teclado. Ejecutar Lighthouse en modo móvil en las 26 rutas. (S2, S3)
- [x] T3 (route: worker; commit: f29b40f) — Aplicar solo correcciones acotadas a los hallazgos y compatibles con DESIGN.md. Repetir la verificación completa con Playwright y Lighthouse móvil, comprobar el umbral de 95 en cada categoría por ruta y resumir lo corregido y lo pendiente. (S1, S2, S3)

## Resultados de T3

- Se corrigió la visibilidad del foco en ocho rutas a 375 px: los enlaces se partían entre líneas y algunos campos de mensaje quedaban parcialmente fuera de la pantalla. Se añadió un enlace para saltar al contenido, se etiquetó la navegación y se ocultaron las flechas decorativas a los lectores de pantalla. El panel usa el radio de diseño y la tabla compacta de Lifeline toma los productos y las métricas de Markdown.
- Pasaron 37 de 37 pruebas. Playwright generó 104 capturas PNG (26 rutas × 4 anchos) sin fallos de desborde, foco ni contraste detectados.
- Persisten los mismos 26 casos de contraste inconclusos por la superposición del menú abierto. La revisión manual de los 51 nodos afectados midió relaciones de contraste de 9,79:1 a 18,41:1 con el contenido descubierto. Todos cumplen WCAG AA; no quedan correcciones pendientes por estos casos.
- Lighthouse móvil: las 26 rutas obtuvieron 100 en rendimiento, accesibilidad, buenas prácticas y SEO.

## Log

### L1

FASE 5 — Revisión
- Pasa la skill Impeccable como auditoría sobre Home, Fintech y Lifeline y aplica solo lo que no contradiga DESIGN.md.
- Con Playwright: capturas a 375, 768, 1280 y 1440 px de cada página en EN y ES; revisa desbordes, contraste y foco por teclado.
- Lighthouse ≥ 95 en las 4 categorías. Entrégame un resumen de lo que corregiste y lo que queda pendiente.

### L2

Ok, me gusta, avancemos
