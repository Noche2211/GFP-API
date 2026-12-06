import { test, expect } from '@playwright/test';

async function loginYAbrirModalExportar(page) {
    await page.goto('http://localhost:3000/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill('laylayusti@nuevo.com');
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('12345678');
    await page.getByRole('button', { name: 'Ingresar' }).click();

    await page.getByRole('button', { name: 'menu' }).click();
    await page.locator('#sideMenu').getByText('Reportes').click();

    // reportes.js asigna window.showExportModal solo tras esperar la carga remota (Render).
    // Si se hace click antes de eso, el onclick inline falla en silencio y el modal no abre.
    await page.waitForFunction(() => typeof window.showExportModal === 'function');

    await page.getByRole('button', { name: 'Exportar datos' }).click();
    await expect(page.locator('#exportModal')).toBeVisible();
}

test('generar reporte en PDF', async ({ page }) => {
    await loginYAbrirModalExportar(page);
    await page.locator('#exportFormat').selectOption('pdf');

    // La descarga no abre ningún diálogo del sistema: hay que capturar el evento 'download'
    // en el momento del click, no después de esperar que "aparezca" algo en pantalla.
    const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Exportar', exact: true }).click()
    ]);

    expect(download.suggestedFilename()).toMatch(/^Reporte_\d{4}-\d{2}-\d{2}\.pdf$/);
    const path = await download.path();
    expect(path).not.toBeNull();

    await expect(page.locator('#exportModal')).toBeHidden();
});

test('generar reporte en CSV', async ({ page }) => {
    await loginYAbrirModalExportar(page);
    await page.locator('#exportFormat').selectOption('csv');

    const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Exportar', exact: true }).click()
    ]);

    expect(download.suggestedFilename()).toMatch(/^Reporte_\d{4}-\d{2}-\d{2}\.csv$/);
    const path = await download.path();
    expect(path).not.toBeNull();

    await expect(page.locator('#exportModal')).toBeHidden();
});
