import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.getByText('Movimientos').click();
    await page.getByRole('img', { name: 'Nuevo' }).click();
    await page.getByRole('heading', { name: 'Ingreso' }).click();
    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('10.0000');
    await page.locator('#fechaInput').fill('2026-09-09');
    await page.locator('#categoriaSelect').selectOption('trabajo');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).click();
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('I');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page
        .getByRole('textbox', { name: 'Máximo 80 caracteres' })
        .fill('Ingreso ejemplo de prueba');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await page.getByRole('img', { name: 'Nuevo' }).click();
    await page.getByRole('heading', { name: 'Gasto' }).click();
    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('5.0000');
    await page.locator('#fechaInput').fill('2026-09-09');
    await page.locator('#categoriaSelect').selectOption('ocio');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).click();
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('G');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page
        .getByRole('textbox', { name: 'Máximo 80 caracteres' })
        .fill('Gasto ejemplo de prueba');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await page.getByRole('button', { name: 'Eliminar' }).first().click();
    await page.locator('#confirmDeleteBtn').click();
    await expect(page.getByText('Movimientos Ingreso Separa')).toBeVisible();
    await page.getByRole('button', { name: 'Eliminar' }).first().click();
    await page.locator('#confirmDeleteBtn').click();
    await expect(page.getByText('Movimientos Ingreso Separa')).toBeVisible();
});
