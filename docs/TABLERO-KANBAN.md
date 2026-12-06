# Tablero Kanban de GFP

Estado al 06/12/2026, después de aplicar los ajustes del proceso. Las columnas y sus políticas están
en [PROCESO-DESARROLLO.md](PROCESO-DESARROLLO.md).

## 1. Pendiente

| Tarjeta | Tipo | Origen |
| --- | --- | --- |
| Base de datos persistente para Render (defecto 7) | Defecto, severidad alta, diferido | INC-07 |
| El formulario de edición y la lista de movimientos tardan más de 5 s en cargar con mucha carga | Mejora de rendimiento | Evaluación del 06/12/2026 |
| Inicio de sesión con 50 usuarios simultáneos: p95 de 4 s (meta 3 s) | Mejora de rendimiento | Prueba de carga del 06/12/2026 |
| Socializar las lecciones aprendidas con los compañeros de la ficha | Tarea | Plan de socialización AA2-EV02 |

## 2. Lista para empezar (límite 3)

| Tarjeta | Tipo | Criterio de aceptación |
| --- | --- | --- |
| Activar SESSION_SECRET en Render, si aún no está | Tarea | Las sesiones siguen siendo válidas después de reiniciar el servidor |

## 3. En desarrollo (límite 1)

_Vacía._

## 4. En revisión (límite 2)

| Tarjeta | Rama |
| --- | --- |
| Ajustes del proceso de desarrollo (defectos 13 a 18, pruebas versionadas, integración continua) | `ajustes-proceso-desarrollo` |

## 5. En pruebas (límite 2)

_Vacía. La rama pasa a esta columna cuando se abra la solicitud de cambios y corra GitHub Actions._

## 6. Desplegado

_Vacía._

## 7. Finalizado

| Tarjeta | Evidencia |
| --- | --- |
| Defecto 10: la API exige token de sesión | Commit f184905, verificado en producción el 12/11/2026 |
| Defecto 11: el token no sirve después de reiniciar la base de datos | Commit f184905 |
| Defectos 8, 9 y 12: scripts de pruebas y ESLint | Commit f184905 |
