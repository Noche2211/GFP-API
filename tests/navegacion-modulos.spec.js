import { test, expect } from '@playwright/test';

// Cada página espera su evento load antes de usar el menú: en Reportes los scripts de
// jsPDF (CDN) retrasan DOMContentLoaded y un clic temprano en el menú se pierde.
test('test', async ({ page }) => {
    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByText('Perfil Ver por: Mes Semana Dí')).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Movimientos').click();
    await page.waitForLoadState('load');
    await expect(page.getByText('Movimientos Ingreso Separa')).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Presupuestos').click();
    await page.waitForLoadState('load');
    await expect(page.getByText('Presupuestos Presupuesto')).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Metas').click();
    await page.waitForLoadState('load');
    await expect(page.getByRole('main')).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Reportes').click();
    await page.waitForLoadState('load');
    await expect(page.getByRole('heading', { name: 'Reportes', level: 1 })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Movimientos', level: 2 })).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Copia de seguridad').click();
    await page.waitForLoadState('load');
    await expect(
        page.getByText(
            'Generar copia de seguridad Generando copia de seguridad Se están cargando autom'
        )
    ).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Configuración').click();
    await page.waitForLoadState('load');
    await expect(page.locator('html')).toBeVisible();
    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Cerrar Sesión').click();
    await expect(page.locator('div').first()).toBeVisible();
});
