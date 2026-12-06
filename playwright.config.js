// @ts-check
// Configuración de las pruebas de extremo a extremo de GFP (Playwright).
// Ejecutar: npm run test:e2e   (inicia el servidor con una base de datos de pruebas si no está corriendo)
import os from 'node:os';
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    /* Crea la cuenta de pruebas si no existe */
    globalSetup: './tests/global-setup.js',
    testIgnore: ['global-setup.js', 'example.spec.js'],
    fullyParallel: true,
    /* Las pruebas largas (más de 40 pasos) tardan 20 a 30 s con 12 navegadores abiertos a la vez */
    timeout: 60_000,
    forbidOnly: !!process.env.CI,
    /* Sin reintentos: una falla intermitente se analiza, no se oculta (lección LA-13 de AA2-EV02) */
    retries: 0,
    workers: process.env.CI ? 2 : undefined,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: 'http://localhost:3000',
        /* El rastro de ejecución solo en integración continua: localmente hace más lentas las pruebas */
        trace: process.env.CI ? 'retain-on-failure' : 'off'
    },
    projects: [
        { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
        { name: 'firefox', use: { ...devices['Desktop Firefox'] } }
    ],
    /* Servidor de pruebas con su propia base de datos (en la carpeta temporal, fuera de OneDrive) */
    webServer: {
        command: 'node backend/server.js',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
        env: {
            DB_PATH: path.join(os.tmpdir(), 'gfp-pruebas.sqlite'),
            SESSION_SECRET: 'clave-de-pruebas',
            PORT: '3000'
        }
    }
});
