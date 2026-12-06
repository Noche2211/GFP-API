/*
    frontend/js/config.js
    Propósito: Lógica de la aplicación y comportamiento del usuario para esta página.
*/
/* exported API_BASE_URL, authHeaders */
// Configuración global del proyecto.
// La dirección de la API no queda fija en el código: si la página la entrega el propio
// servidor de GFP (local en el puerto 3000 o Render), se usa ese mismo servidor. En otros
// casos (por ejemplo, un servidor de vista previa del editor) se usa producción.
const API_PRODUCCION = 'https://gfp-api-b8h3.onrender.com';
const API_BASE_URL = (() => {
    const { protocol, hostname, port, origin } = window.location;
    const esLocal = (hostname === 'localhost' || hostname === '127.0.0.1') && port === '3000';
    const esRender = hostname.endsWith('.onrender.com');
    return protocol.startsWith('http') && (esLocal || esRender) ? origin : API_PRODUCCION;
})();

// Encabezado con el token de sesión que entrega el servidor al iniciar sesión
function authHeaders(extra = {}) {
    const token = JSON.parse(localStorage.getItem('currentUser') || 'null')?.token;
    return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}
