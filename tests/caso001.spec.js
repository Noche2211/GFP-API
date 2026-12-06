import { test, expect } from '@playwright/test';

test('test', async ({ page }, testInfo) => {
    // Marcador único por proyecto/worker: evita que chromium/firefox/webkit,
    // que comparten la misma cuenta y corren en paralelo, editen el mismo registro.
    const marker = `E2E-${testInfo.project.name}-${testInfo.workerIndex}-${Date.now()}`;

    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    // Crear un ingreso propio de esta ejecución en lugar de reutilizar uno existente.
    await page.getByRole('button', { name: 'menu' }).click();
    await page.getByText('Movimientos').click();
    await page.waitForLoadState('domcontentloaded');
    await page.locator('#newMovementBtn').click();
    await expect(page.locator('#selectionView')).toBeVisible();
    await page.locator('.title-igreso').click();

    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('50.000');
    await page.locator('#fechaInput').fill('2026-09-08');
    await page.locator('#categoriaSelect').selectOption('trabajo');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill(marker);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(
        page.getByText('Ingreso agregado Ahora puedes visualizarlo en el historial ×')
    ).toBeVisible();

    // Editar únicamente el movimiento identificado por el marcador único de esta ejecución.
    const ownMovement = page.locator('.movement-item').filter({ hasText: marker });
    await expect(ownMovement).toBeVisible();
    await ownMovement.getByRole('button', { name: 'Editar' }).click();

    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('150.000');
    await page.locator('#fechaInput').fill('2026-09-08');
    await page.locator('#categoriaSelect').selectOption('freelance');
    const updatedMarker = `${marker}-editado`;
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).click();
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill(updatedMarker);
    await page.getByRole('button', { name: 'Actualizar' }).click();
    await expect(
        page.getByText('Ingreso actualizado Ahora puedes visualizarlo en el historial ×')
    ).toBeVisible();

    const updatedMovement = page.locator('.movement-item').filter({ hasText: updatedMarker });
    await expect(updatedMovement).toBeVisible();
    await expect(updatedMovement.getByText('$ 150.000,00')).toBeVisible();
    await expect(updatedMovement.getByText('Freelance')).toBeVisible();
});
