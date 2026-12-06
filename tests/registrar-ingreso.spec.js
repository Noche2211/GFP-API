import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByText('Correo Contraseña Ingresar').click();
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.getByText('Movimientos').click();
    await page.getByRole('img', { name: 'Nuevo' }).click();
    await page.getByRole('heading', { name: 'Ingreso' }).click();
    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('10.0000');
    await page.locator('#fechaInput').fill('2026-09-07');
    await page.locator('#categoriaSelect').selectOption('trabajo');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).click();
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('S');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('Salario de prueba');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Ingreso agregado')).toBeVisible();
    await page.getByText('Ingreso agregado Ahora puedes visualizarlo en el historial ×').click();
    await expect(
        page.locator('div').filter({ hasText: '$ 100.000,00 Trabajo 7/9/2026' }).nth(2)
    ).toBeVisible();
});
