# Proceso de desarrollo de GFP

GFP se desarrolla con **Kanban**. Este documento describe el proceso ajustado en diciembre de 2026
a partir de las lecciones aprendidas en la verificación del software (evidencia GA11-220501098-AA2-EV02).

## Qué cambió

Antes el tablero tenía tres columnas (Pendiente, En proceso, Finalizado) y la calidad se revisaba al
final, cuando el trabajo ya estaba hecho. Los defectos se encontraban tarde: en las pruebas con la
usuaria, en producción o en la evaluación de calidad.

Ahora cada columna tiene una política de entrada y la verificación ocurre dentro del flujo, antes de
pasar a la siguiente columna.

| Antes | Ahora |
| --- | --- |
| Se programaba y al final se probaba. | Primero se escriben los criterios de aceptación y la prueba que debe pasar. |
| La regresión se ejecutaba cuando había tiempo. | La regresión corre en cada cambio (gancho de Git y GitHub Actions). |
| El estándar de codificación se revisaba a veces. | `npm run verificar` bloquea el commit si ESLint, Prettier o las pruebas unitarias fallan. |
| Los cambios se subían directo a main. | Cada cambio va en una rama y se fusiona con una solicitud de cambios que cumple la definición de terminado. |
| Se desplegaba y se daba por terminado. | Se verifica en producción antes de pasar la tarjeta a Finalizado. |
| La bitácora se reconstruía después. | La bitácora se diligencia al cerrar cada sesión de trabajo. |

## Tablero

| Columna | Límite WIP | Política para entrar a la columna |
| --- | --- | --- |
| 1. Pendiente | — | La tarea está escrita con la plantilla de tarea o de defecto. |
| 2. Lista para empezar | 3 | Tiene criterios de aceptación con ejemplos (incluidos casos límite) y prioridad. |
| 3. En desarrollo | 1 | Hay una rama creada y una prueba que reproduce el defecto o describe la función, y esa prueba falla. |
| 4. En revisión | 2 | La prueba pasa, `npm run verificar` pasa y el código se revisó con la lista GFP-CAL-05. |
| 5. En pruebas | 2 | La solicitud de cambios está abierta y GitHub Actions pasa (verificación y Playwright). |
| 6. Desplegado | — | La rama se fusionó con main y Render desplegó la nueva versión. |
| 7. Finalizado | — | Se verificó en producción y se registró en la bitácora. |

El límite WIP de "En desarrollo" es 1 porque el proyecto tiene una sola desarrolladora: terminar una
tarea antes de empezar otra evita dejar cambios a medias.

**Clase de servicio urgente:** un defecto de severidad crítica o alta pasa delante de todo lo que
esté en "Lista para empezar", pero sigue las mismas políticas (prueba primero, revisión y verificación).

## Secuencia de trabajo de una tarea

1. Escribir la tarea con la plantilla (`.github/ISSUE_TEMPLATE`), con criterios de aceptación.
2. Crear una rama: `git switch -c <tipo>/<descripcion-corta>`.
3. Escribir la prueba (unitaria en `backend/test`, de extremo a extremo en `tests`) y comprobar que falla.
4. Programar hasta que la prueba pase.
5. Hacer commits pequeños; el gancho `pre-commit` ejecuta `npm run verificar` en cada commit.
6. Ejecutar la regresión: `npm run test:e2e` (y `npm run carga` si el cambio toca el servidor).
7. Abrir la solicitud de cambios y diligenciar la definición de terminado de la plantilla.
8. Esperar a que GitHub Actions pase y fusionar con main.
9. Verificar en producción (https://gfp-api-b8h3.onrender.com) el flujo afectado.
10. Mover la tarjeta a Finalizado y registrar la sesión en la bitácora (formato GFP-CAL-13).

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run preparar` | Activa el gancho `pre-commit` de la carpeta `.githooks` (una vez por computador). |
| `npm run verificar` | ESLint, Prettier y pruebas unitarias. |
| `npm run test:e2e` | Suite de Playwright en Chromium y Firefox con una base de datos de pruebas. |
| `npm run auditar` | Falla si una dependencia de producción tiene una vulnerabilidad alta o crítica (también corre en GitHub Actions). |
| `npm run carga` | Prueba de carga contra un servidor en ejecución (10, 50 y 100 usuarios). |
| `npm run format` | Aplica el formato de Prettier. |

## Definición de terminado

Una tarea está terminada cuando:

1. Cumple sus criterios de aceptación y su prueba pasa.
2. `npm run verificar` pasa (ESLint 0 errores, Prettier sin diferencias, pruebas unitarias).
3. La suite de Playwright pasa en Chromium y Firefox, sin reintentos.
4. Se revisó con la lista del estándar de codificación (GFP-CAL-05).
5. Los datos que llegan al servidor se validan en el servidor.
6. Está fusionada con main mediante una solicitud de cambios y GitHub Actions pasa.
7. Se verificó en producción.
8. Se registró en la bitácora y, si cambia la forma de usar GFP, en el manual de usuario.
