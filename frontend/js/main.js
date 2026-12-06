/*
 main.js
 Propósito: Contiene la lógica compartida de la interfaz usada por varias páginas.
 - Controla la apertura y cierre del menú lateral (`menuBtn`, `sideMenu`, `menuIcon`).
 - Marca los elementos activos del menú y la barra inferior.
 - Provee helpers para ocultar notificaciones por id.
 Este archivo debe ser incluido antes de los scripts específicos de página.

 Los eventos se conectan apenas se ejecuta el archivo (está al final del <body>, así que
 el menú ya existe) y no al terminar de cargar la página: si se esperara a DOMContentLoaded,
 un clic hecho mientras cargan los demás scripts se perdería (defecto 13).
*/
/* exported hideNotification */

function iniciarInterfaz() {
    const btn = document.getElementById('menuBtn');
    const menu = document.getElementById('sideMenu');
    const icon = document.getElementById('menuIcon');

    if (btn && menu && icon) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('open');

            if (menu.classList.contains('open')) {
                icon.src = '../img/menuAbierto.svg';
            } else {
                icon.src = '../img/menuCerrado.svg';
            }
        });
    }

    const menuItems = document.querySelectorAll('.menu-options li');
    if (menuItems) {
        menuItems.forEach(item => {
            item.addEventListener('click', () => {
                menuItems.forEach(i => i.classList.remove('active'));
                item.classList.add('active');
            });
        });
    }

    const footerIcons = document.querySelectorAll('.bottom-bar .icon');
    if (footerIcons) {
        footerIcons.forEach(icon => {
            icon.addEventListener('click', () => {
                footerIcons.forEach(i => i.classList.remove('active'));
                icon.classList.add('active');
            });
        });
    }
}

if (document.getElementById('menuBtn') || document.readyState !== 'loading') {
    iniciarInterfaz();
} else {
    document.addEventListener('DOMContentLoaded', iniciarInterfaz);
}

// La página acepta clics cuando todos sus scripts ya conectaron sus eventos (defecto 13).
// Este listener se registra antes que los de los demás scripts, pero todos corren en el
// mismo evento DOMContentLoaded, así que ningún clic llega antes de que estén conectados.
function marcarPaginaLista() {
    document.body.classList.remove('cargando');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', marcarPaginaLista);
} else {
    marcarPaginaLista();
}

function hideNotificationById(id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove('show');
}

function hideNotification() {
    hideNotificationById('successNotification');
    hideNotificationById('loginNotification');
    hideNotificationById('recoveryNotification');
    hideNotificationById('backupNotification');
    hideNotificationById('errorNotification');
}
