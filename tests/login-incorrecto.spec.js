import { test, expect } from '@playwright/test';

test('rechaza una contraseña incorrecta', async ({ page, request }) => {
    const email = `playwright-failure-${Date.now()}@example.com`;
    await request.post('/api/users', {
        data: { name: 'Playwright Test', email, password: '12345678' }
    });

    await page.goto('/');
    await page.getByRole('button', { name: 'Iniciar' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).click();
    await page.getByRole('textbox', { name: 'Correo' }).fill(email);
    await page.getByRole('textbox', { name: 'Contraseña' }).click();
    await page.getByRole('textbox', { name: 'Contraseña' }).fill('78451236');
    await page.getByRole('button', { name: 'Ingresar' }).click();
    await expect(page.getByText('Usuario o contraseña inválidos')).toBeVisible();
    await expect(page.locator('#loginNotification')).toBeVisible();
});
