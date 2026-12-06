import { test, expect } from '@playwright/test';

// Al editar un movimiento con categoría personalizada y dejar vacío el nombre de la
// categoría, el movimiento debe quedar en "Personalizada".
// El script crea su propio movimiento para no depender de los datos de la cuenta.
test('test', async ({ page }, testInfo) => {
    const marker = `E2E-${testInfo.project.name}-${testInfo.workerIndex}-${Date.now()}`;

    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Movimientos').click();
    await page.waitForLoadState('domcontentloaded');

    // Crear un ingreso con categoría personalizada
    await page.locator('#newMovementBtn').click();
    await expect(page.locator('#selectionView')).toBeVisible();
    await page.locator('.title-igreso').click();
    await page.getByRole('textbox', { name: '0,00' }).fill('20.000');
    await page.locator('#fechaInput').fill(new Date().toISOString().slice(0, 10));
    await page.locator('#categoriaSelect').selectOption('personalizada');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).fill('Regalo');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill(marker);
    await page.getByRole('button', { name: 'Guardar' }).click();

    // Editar solo ese movimiento y dejar vacía la categoría personalizada
    const ownMovement = page.locator('.movement-item').filter({ hasText: marker });
    await expect(ownMovement).toBeVisible();
    await ownMovement.getByRole('button', { name: 'Editar' }).click();
    await expect(page.getByRole('textbox', { name: 'Escribe tu categoría' })).toHaveValue('Regalo');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).fill('');
    await page.getByRole('button', { name: 'Actualizar' }).click();

    await expect(
        page.locator('.movement-item').filter({ hasText: marker }).getByText('Personalizada')
    ).toBeVisible();
});
