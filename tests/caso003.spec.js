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
    await page.getByRole('textbox', { name: '0,00' }).fill('100.0000');
    await page.locator('#fechaInput').fill('2026-09-09');
    await page.locator('#categoriaSelect').selectOption('personalizada');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).click();
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).fill('S');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).fill('Salario');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).click();
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('C');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('Categoria ');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('Categoria P');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('Categoria Prueba');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Ahora puedes visualizarlo en')).toBeVisible();
    const salarioCategory = page
        .locator('#movementsList .movement-category')
        .filter({ hasText: /^Salario$/ })
        .first();
    await salarioCategory.click();
    await expect(salarioCategory).toBeVisible();
    await page.getByRole('img', { name: 'Nuevo' }).click();
    await page.getByRole('heading', { name: 'Gasto' }).click();
    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('15.0000');
    await page.locator('#fechaInput').fill('2026-09-09');
    await page.locator('#categoriaSelect').selectOption('ocio');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).click();
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('S');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill('Salida');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(
        page.locator('div').filter({ hasText: '$ 150.000,00 Ocio 9/9/2026' }).nth(2)
    ).toBeVisible();
    await expect(
        page
            .locator('#movementsList .movement-category')
            .filter({ hasText: /^Ocio$/ })
            .first()
    ).toBeVisible();
});
