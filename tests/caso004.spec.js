import { test, expect } from '@playwright/test';

test('test', async ({ page }, testInfo) => {
    // Marcador único por proyecto/worker: evita depender de movimientos dejados
    // por otras pruebas o ejecuciones anteriores (esa dependencia era la causa
    // del fallo, ya que el registro reutilizado ya no tenía la categoría "Salario").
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
    await page.getByRole('img', { name: 'Nuevo' }).click();
    await page.getByRole('heading', { name: 'Ingreso' }).click();
    await page.getByRole('textbox', { name: '0,00' }).click();
    await page.getByRole('textbox', { name: '0,00' }).fill('100.0000');
    await page.locator('#fechaInput').fill('2026-09-09');
    await page.locator('#categoriaSelect').selectOption('personalizada');
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).click();
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).fill('Salario');
    await page.getByRole('textbox', { name: 'Máximo 80 caracteres' }).fill(marker);
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.getByText('Ahora puedes visualizarlo en')).toBeVisible();

    // Editar únicamente el movimiento identificado por el marcador único de esta ejecución.
    const ownMovement = page.locator('.movement-item').filter({ hasText: marker });
    await expect(ownMovement).toBeVisible();
    await expect(ownMovement.getByText('Salario')).toBeVisible();
    await ownMovement.getByRole('button', { name: 'Editar' }).click();

    await expect(page.getByRole('textbox', { name: 'Escribe tu categoría' })).toBeVisible();
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).click();
    await page.getByRole('textbox', { name: 'Escribe tu categoría' }).fill('Sueldo');
    await page.getByRole('button', { name: 'Actualizar' }).click();
    await expect(page.locator('#successNotification')).toBeVisible();

    const updatedMovement = page.locator('.movement-item').filter({ hasText: marker });
    await expect(updatedMovement).toBeVisible();
    await expect(updatedMovement.getByText('$ 1.000.000,00')).toBeVisible();
    await expect(updatedMovement.getByText('Sueldo')).toBeVisible();
});
