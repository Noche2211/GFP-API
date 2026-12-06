// Prueba de carga de GFP contra un servidor en ejecución (por defecto http://localhost:3000).
// Uso: npm run carga  |  BASE_URL=http://localhost:3000 node scripts/carga.cjs
// 1) Carga: N usuarios virtuales concurrentes; cada uno crea su cuenta, inicia sesión,
//    guarda 10 movimientos y los lee. Se miden tiempos (p50, p95, máx.) y errores.

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const ahora = () => performance.now();
const tiempos = { registro: [], login: [], guardar: [], leer: [], pagina: [] };
let errores = 0;

async function medir(tipo, fn) {
    const t = ahora();
    try {
        const r = await fn();
        if (!r.ok) errores++;
        return r;
    } catch {
        errores++;
        return null;
    } finally {
        tiempos[tipo].push(ahora() - t);
    }
}
const json = (method, body, token) => ({
    method,
    headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
});

async function usuario(n, ronda) {
    const email = `carga${ronda}-${n}-${Date.now()}@example.com`;
    await medir('registro', () =>
        fetch(
            `${BASE}/api/users`,
            json('POST', { name: `Carga ${n}`, email, password: '12345678' })
        )
    );
    const r = await medir('login', () =>
        fetch(`${BASE}/api/users/login`, json('POST', { email, password: '12345678' }))
    );
    if (!r || !r.ok) return;
    const { id, token } = await r.json();
    for (let i = 0; i < 10; i++) {
        await medir('guardar', () =>
            fetch(
                `${BASE}/api/data/movements`,
                json('POST', { id: `m${i}`, userId: id, type: 'expense', amount: 1000 + i }, token)
            )
        );
    }
    await medir('leer', () => fetch(`${BASE}/api/data/movements/${id}`, json('GET', null, token)));
    await medir('pagina', () => fetch(`${BASE}/pages/perfil.html`));
}

const pct = (arr, p) => {
    const s = [...arr].sort((a, b) => a - b);
    return s.length ? s[Math.min(s.length - 1, Math.ceil((p / 100) * s.length) - 1)] : 0;
};

async function carga(n, ronda) {
    for (const k of Object.keys(tiempos)) tiempos[k] = [];
    errores = 0;
    const t = ahora();
    await Promise.all(Array.from({ length: n }, (_, i) => usuario(i, ronda)));
    const total = (ahora() - t) / 1000;
    const peticiones = Object.values(tiempos).reduce((a, b) => a + b.length, 0);
    console.log(
        `\nCARGA ${n} usuarios concurrentes: ${peticiones} peticiones en ${total.toFixed(2)} s (${(peticiones / total).toFixed(0)} peticiones/s), errores: ${errores}`
    );
    for (const [k, v] of Object.entries(tiempos)) {
        console.log(
            `  ${k.padEnd(9)} n=${String(v.length).padStart(4)}  p50=${pct(v, 50).toFixed(0)} ms  p95=${pct(v, 95).toFixed(0)} ms  max=${Math.max(...v).toFixed(0)} ms`
        );
    }
}

(async () => {
    await carga(10, 1);
    await carga(50, 2);
    await carga(100, 3);
})();
