import { test, expect } from '@playwright/test';
/* global API_BASE_URL, authHeaders */

// El presupuesto que crea este test se guarda en la API real (Render), no en un
// almacenamiento descartable: hay que borrarlo al terminar para no dejar basura
// visible en la cuenta real del usuario.
let createdBudgetId = null;

test.afterEach(async ({ page }) => {
    if (!createdBudgetId) return;
    const budgetId = createdBudgetId;
    createdBudgetId = null;

    // La API exige el token de sesión, así que se envía el mismo encabezado que usa la app.
    const context = await page
        .evaluate(() => ({
            apiBaseUrl: typeof API_BASE_URL !== 'undefined' ? API_BASE_URL : null,
            headers: typeof authHeaders === 'function' ? authHeaders() : {}
        }))
        .catch(() => ({ apiBaseUrl: null, headers: {} }));

    if (context.apiBaseUrl && context.headers.Authorization) {
        await page.request
            .delete(`${context.apiBaseUrl}/api/data/budgets/${encodeURIComponent(budgetId)}`, {
                headers: context.headers
            })
            .catch(() => {});
    }
});

test('test', async ({ page }, testInfo) => {
    // Nombre normal y visible; el marcador único (para no depender de presupuestos
    // dejados por otras ejecuciones) va oculto en la descripción, no en el nombre.
    const nombre = 'Mercado';
    const marker = `E2E-${testInfo.project.name}-${testInfo.workerIndex}-${Date.now()}`;

    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Presupuestos').click();

    // Espera a que la página termine de asentarse (fuentes/estilos aún cargando)
    // antes de interactuar; en Firefox un clic prematuro puede fallar en silencio
    // porque el elemento se reposiciona por un reflow tardío.
    await page.waitForLoadState('networkidle');

    // Crear un presupuesto propio de esta ejecución en lugar de reutilizar uno existente.
    await page.locator('#newBudgetBtn').click();
    await page.getByLabel('Nombre').fill(nombre);
    await page.getByRole('textbox', { name: '0,00' }).fill('100.000');
    await page.getByLabel('Periodo').selectOption('Mensual');
    await page.getByLabel('Categoria').selectOption('Servicios');
    await page.getByRole('textbox', { name: 'Descripcion' }).fill(marker);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('El presupuesto se ha')).toBeVisible();

    // Editar únicamente el presupuesto identificado por el marcador único de esta ejecución.
    const ownBudget = page.locator('.budget-card').filter({ hasText: marker });
    await expect(ownBudget).toBeVisible();
    createdBudgetId = await ownBudget.locator('.budget-action.edit').getAttribute('data-id');
    await ownBudget.getByRole('button', { name: 'Editar' }).click();

    // El formulario carga los datos existentes de forma asíncrona (fetch remoto);
    // hay que esperar a que se rellene antes de editar o el fetch pisa los cambios.
    await expect(page.getByLabel('Nombre')).toHaveValue(nombre);
    await page.getByLabel('Periodo').selectOption('Quincenal');
    await page.getByRole('textbox', { name: 'Descripcion' }).click();
    await page.getByRole('textbox', { name: 'Descripcion' }).fill(`${marker}-editado`);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('El presupuesto se ha')).toBeVisible();

    const updatedBudget = page.locator('.budget-card').filter({ hasText: marker });
    await expect(updatedBudget).toBeVisible();
    await expect(updatedBudget.getByText('Periodo: Quincenal')).toBeVisible();
});
