import { test, expect } from '@playwright/test';

test('test', async ({ page }, testInfo) => {
    // Marcador único por proyecto/worker: evita interferir con presupuestos ya existentes en la cuenta.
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
    await page.getByRole('img', { name: 'Nuevo' }).click();
    await page.getByRole('textbox', { name: 'Nombre' }).click();
    await page.getByRole('textbox', { name: 'Nombre' }).fill('Carro');
    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('15.000.000');
    await page.getByLabel('Periodo').selectOption('Anual');
    await page.getByLabel('Categoria').selectOption('Transporte');
    await page.getByRole('textbox', { name: 'Descripcion' }).click();
    await page.getByRole('textbox', { name: 'Descripcion' }).fill(marker);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('El presupuesto se ha')).toBeVisible();

    // Elimina únicamente el presupuesto creado por esta ejecución, no cualquier tarjeta con botón "Eliminar".
    const ownBudget = page.locator('.budget-card').filter({ hasText: marker });
    await expect(ownBudget).toBeVisible();
    await ownBudget.getByRole('button', { name: 'Eliminar' }).click();
    await page.locator('#confirmDeleteBtn').click();
    await expect(ownBudget).toHaveCount(0);
});
