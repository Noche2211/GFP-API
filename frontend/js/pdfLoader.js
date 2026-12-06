/*
    frontend/js/pdfLoader.js
    Propósito: cargar el generador de PDF (jsPDF y jsPDF-AutoTable) solo cuando el usuario
    va a exportar. Antes se cargaba con la página desde internet y, mientras llegaba, la
    página no respondía a los clics del menú (defecto 13).
*/
/* exported cargarGeneradorPdf */

const FUENTES_PDF = [
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js'
];
let cargaPdf = null;

function cargarScript(src) {
    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = src;
        script.onload = resolve;
        script.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
        document.head.appendChild(script);
    });
}

/**
 * Devuelve una promesa que se cumple cuando jsPDF y AutoTable están listos.
 * Se descargan una sola vez; si la descarga falla, el siguiente intento vuelve a probar.
 */
function cargarGeneradorPdf() {
    if (window.jspdf?.jsPDF?.API?.autoTable) return Promise.resolve();
    if (!cargaPdf) {
        // AutoTable necesita que jsPDF ya exista, por eso se cargan en orden
        cargaPdf = FUENTES_PDF.reduce(
            (anterior, src) => anterior.then(() => cargarScript(src)),
            Promise.resolve()
        ).catch(error => {
            cargaPdf = null;
            throw error;
        });
    }
    return cargaPdf;
}
