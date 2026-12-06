// Crea la cuenta de pruebas antes de ejecutar la suite, para que los scripts
// no dependan de datos creados a mano. Si la cuenta ya existe, no hace nada.
export const CUENTA_PRUEBAS = {
    name: 'Layla Yusti',
    email: 'laylayusti@nuevo.com',
    password: '12345678'
};

export default async function globalSetup(config) {
    const baseURL = config.projects[0]?.use?.baseURL || 'http://localhost:3000';
    const response = await fetch(`${baseURL}/api/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(CUENTA_PRUEBAS)
    });
    if (!response.ok && response.status !== 400) {
        throw new Error(`No se pudo preparar la cuenta de pruebas (estado ${response.status}).`);
    }
}
