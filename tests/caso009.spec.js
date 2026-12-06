import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
    // La fecha deseada debe ser futura: se calcula a seis meses de hoy en lugar de usar una fecha fija.
    const fechaFutura = new Date();
    fechaFutura.setMonth(fechaFutura.getMonth() + 6);
    const fechaDeseada = fechaFutura.toISOString().slice(0, 10);

    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click({
        modifiers: ['ControlOrMeta']
    });
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByText('Correo Contraseña Ingresar').click();
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Metas').click();
    await page.getByRole('img', { name: 'plus' }).click();
    await page.getByRole('textbox', { name: 'Nombre' }).click();
    await page.getByRole('textbox', { name: 'Nombre' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Nombre' }).fill('C');
    await page.getByRole('textbox', { name: 'Nombre' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Nombre' }).fill('Concierto');
    await page.getByRole('textbox', { name: 'Monto objetivo' }).click();
    await page.getByRole('textbox', { name: 'Monto objetivo' }).fill('50.0000');
    await page.getByRole('textbox', { name: 'Monto ahorrado' }).click();
    await page.getByRole('textbox', { name: 'Monto ahorrado' }).fill('2.5000');
    await page.getByRole('textbox', { name: 'Fecha deseada' }).fill(fechaDeseada);
    await page.getByRole('textbox', { name: 'Descripcion' }).click();
    await page.getByRole('textbox', { name: 'Descripcion' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Descripcion' }).fill('C');
    await page.getByRole('textbox', { name: 'Descripcion' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Descripcion' }).fill('Concierto ');
    await page.getByRole('textbox', { name: 'Descripcion' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Descripcion' }).fill('Concierto M');
    await page.getByRole('textbox', { name: 'Descripcion' }).press('CapsLock');
    await page.getByRole('textbox', { name: 'Descripcion' }).fill('Concierto Morat');
    await page.getByRole('button', { name: 'Guardar' }).click();
    await expect(page.locator('#successNotification')).toBeVisible();
    await expect(page.getByText('Nueva meta Metas de ahorro ☆')).toBeVisible();
});
