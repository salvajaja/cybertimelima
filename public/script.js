// =========================================================
// CYBERTIMELIMA
// SCRIPT PRINCIPAL
// =========================================================

const API = "/api";

const WHATSAPP_NUMBER = "51987348266";


// =========================================================
// CATEGORÍAS PREDEFINIDAS
// =========================================================

const CATEGORIAS = [
    "Clásico",
    "Deportivo",
    "Lujo",
    "Smartwatch",
    "Vintage"
];


// =========================================================
// ESTADO
// =========================================================

const appState = {
    loggedInUser: null,
    relojes: [],
    currentReservation: null,
    editingRelojId: null,
    searchTimer: null,
    loadingRelojes: false
};


// =========================================================
// ELEMENTOS
// =========================================================

const bienvenida =
    document.getElementById("bienvenida");

const loginButton =
    document.getElementById("loginButton");

const adminButton =
    document.getElementById("adminButton");

const logoutButton =
    document.getElementById("logoutButton");

const mobileMenuButton =
    document.getElementById("mobileMenuButton");

const primaryNav =
    document.getElementById("primaryNav");


const loginModal =
    document.getElementById("loginModal");

const loginForm =
    document.getElementById("loginForm");

const loginError =
    document.getElementById("loginError");


const detailModal =
    document.getElementById("detailModal");

const detalleContenido =
    document.getElementById("detalleContenido");


const adminModal =
    document.getElementById("adminModal");

const adminRelojes =
    document.getElementById("adminRelojes");

const adminBuscar =
    document.getElementById("adminBuscar");

const adminTotalCount =
    document.getElementById("adminTotalCount");

const nuevoRelojButton =
    document.getElementById("nuevoRelojButton");


const relojFormModal =
    document.getElementById("relojFormModal");

const relojForm =
    document.getElementById("relojForm");

const relojFormTitulo =
    document.getElementById("relojFormTitulo");

const relojFormError =
    document.getElementById("relojFormError");

const guardarRelojButton =
    document.getElementById("guardarRelojButton");


const relojId =
    document.getElementById("relojId");

const relojNombre =
    document.getElementById("relojNombre");

const relojMarca =
    document.getElementById("relojMarca");

const relojCategoria =
    document.getElementById("relojCategoria");

const relojPrecio =
    document.getElementById("relojPrecio");

const relojStock =
    document.getElementById("relojStock");

const relojDescripcion =
    document.getElementById("relojDescripcion");

const relojImagen =
    document.getElementById("relojImagen");


const imagenPreviewContainer =
    document.getElementById(
        "imagenPreviewContainer"
    );

const imagenPreview =
    document.getElementById(
        "imagenPreview"
    );

const imagenActual =
    document.getElementById(
        "imagenActual"
    );

const imagenArchivoInfo =
    document.getElementById(
        "imagenArchivoInfo"
    );

const quitarImagenButton =
    document.getElementById(
        "quitarImagenButton"
    );

const toastContainer =
    document.getElementById(
        "toastContainer"
    );


const relojesContainer =
    document.getElementById(
        "relojesContainer"
    );

const sinResultados =
    document.getElementById(
        "sinResultados"
    );

const sinResultadosTitulo =
    document.getElementById(
        "sinResultadosTitulo"
    );

const sinResultadosMensaje =
    document.getElementById(
        "sinResultadosMensaje"
    );

const limpiarFiltrosButton =
    document.getElementById(
        "limpiarFiltrosButton"
    );

const whatsappEmptyButton =
    document.getElementById(
        "whatsappEmptyButton"
    );


const buscar =
    document.getElementById(
        "buscar"
    );

const filtroMarca =
    document.getElementById(
        "filtroMarca"
    );

const filtroCategoria =
    document.getElementById(
        "filtroCategoria"
    );

const ordenar =
    document.getElementById(
        "ordenar"
    );


const whatsappButton =
    document.getElementById(
        "whatsappButton"
    );

const footerWhatsappLink =
    document.getElementById(
        "footerWhatsappLink"
    );


// =========================================================
// INICIO
// =========================================================

document.addEventListener(
    "DOMContentLoaded",
    iniciarAplicacion
);


async function iniciarAplicacion() {

    configurarEventos();

    configurarNavegacionVistas();

    configurarWhatsApp();

    configurarCategorias();

    await comprobarSesion();

    await cargarRelojes();
}


function configurarNavegacionVistas() {

    const vistas =
        document.querySelectorAll(".page-view");

    function mostrarVista(vistaId, actualizarHistorial = false) {

        const vistaSeleccionada =
            Array.from(vistas).find(
                vista => vista.id === vistaId
            ) || document.getElementById("inicio");

        if (!vistaSeleccionada) {
            return;
        }

        vistas.forEach(
            vista => {
                const activa = vista === vistaSeleccionada;

                vista.classList.toggle(
                    "is-active",
                    activa
                );

                vista.setAttribute(
                    "aria-hidden",
                    String(!activa)
                );
            }
        );

        primaryNav.querySelectorAll("a[href^='#']").forEach(
            enlace => {
                if (enlace.getAttribute("href") === `#${vistaSeleccionada.id}`) {
                    enlace.setAttribute("aria-current", "page");
                } else {
                    enlace.removeAttribute("aria-current");
                }
            }
        );

        if (
            actualizarHistorial &&
            window.location.hash !== `#${vistaSeleccionada.id}`
        ) {
            window.history.pushState(
                null,
                "",
                `#${vistaSeleccionada.id}`
            );
        }

        window.scrollTo(0, 0);

    }

    document.addEventListener(
        "click",
        event => {
            const enlace = event.target.closest("a[href^='#']");

            if (!enlace) {
                return;
            }

            const vistaId =
                enlace.getAttribute("href").slice(1);

            if (!Array.from(vistas).some(vista => vista.id === vistaId)) {
                return;
            }

            event.preventDefault();
            mostrarVista(vistaId, true);
        }
    );

    window.addEventListener(
        "popstate",
        () => mostrarVista(window.location.hash.slice(1))
    );

    mostrarVista(
        window.location.hash.slice(1) || "inicio"
    );

}


// =========================================================
// CONFIGURAR CATEGORÍAS
// =========================================================

function configurarCategorias() {

    // -----------------------------------------------------
    // FILTRO DEL CLIENTE
    // -----------------------------------------------------

    if (filtroCategoria) {

        const categoriaActual =
            filtroCategoria.value;

        filtroCategoria.innerHTML = `
            <option value="">
                Todas las categorías
            </option>
        `;

        CATEGORIAS.forEach(
            categoria => {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    categoria;

                option.textContent =
                    categoria;

                if (
                    categoria ===
                    categoriaActual
                ) {
                    option.selected =
                        true;
                }

                filtroCategoria.appendChild(
                    option
                );

            }
        );

    }


    // -----------------------------------------------------
    // SELECT DEL ADMINISTRADOR
    // -----------------------------------------------------

    if (relojCategoria) {

        const categoriaActual =
            relojCategoria.value;

        relojCategoria.innerHTML = `
            <option value="">
                Seleccionar categoría
            </option>
        `;

        CATEGORIAS.forEach(
            categoria => {

                const option =
                    document.createElement(
                        "option"
                    );

                option.value =
                    categoria;

                option.textContent =
                    categoria;

                if (
                    categoria ===
                    categoriaActual
                ) {
                    option.selected =
                        true;
                }

                relojCategoria.appendChild(
                    option
                );

            }
        );

    }

}


// =========================================================
// EVENTOS
// =========================================================

function configurarEventos() {

    // -----------------------------------------------------
    // MENÚ RESPONSIVE
    // -----------------------------------------------------

    if (mobileMenuButton && primaryNav) {

        mobileMenuButton.addEventListener(
            "click",
            () => {
                const isOpen =
                    mobileMenuButton.getAttribute("aria-expanded") === "true";

                mobileMenuButton.setAttribute(
                    "aria-expanded",
                    String(!isOpen)
                );

                mobileMenuButton.setAttribute(
                    "aria-label",
                    isOpen
                        ? "Abrir menú de navegación"
                        : "Cerrar menú de navegación"
                );

                primaryNav.classList.toggle(
                    "is-open",
                    !isOpen
                );
            }
        );

        primaryNav.addEventListener(
            "click",
            event => {
                if (!event.target.closest("a")) {
                    return;
                }

                mobileMenuButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

                mobileMenuButton.setAttribute(
                    "aria-label",
                    "Abrir menú de navegación"
                );

                primaryNav.classList.remove("is-open");
            }
        );

    }

    // -----------------------------------------------------
    // LOGIN
    // -----------------------------------------------------

    if (loginButton) {

        loginButton.addEventListener(
            "click",
            () => abrirModal("loginModal")
        );

    }


    // -----------------------------------------------------
    // GESTIONAR RELOJES
    // -----------------------------------------------------

    if (adminButton) {

        adminButton.addEventListener(
            "click",
            abrirPanelAdmin
        );

    }


    // -----------------------------------------------------
    // LOGOUT
    // -----------------------------------------------------

    if (logoutButton) {

        logoutButton.addEventListener(
            "click",
            cerrarSesion
        );

    }


    // -----------------------------------------------------
    // LOGIN FORM
    // -----------------------------------------------------

    if (loginForm) {

        loginForm.addEventListener(
            "submit",
            iniciarSesion
        );

    }


    // -----------------------------------------------------
    // NUEVO RELOJ
    // -----------------------------------------------------

    if (nuevoRelojButton) {

        nuevoRelojButton.addEventListener(
            "click",
            abrirFormularioNuevoReloj
        );

    }


    // -----------------------------------------------------
    // FORMULARIO RELOJ
    // -----------------------------------------------------

    if (relojForm) {

        relojForm.addEventListener(
            "submit",
            guardarReloj
        );

    }


    // -----------------------------------------------------
    // IMAGEN
    // -----------------------------------------------------

    if (relojImagen) {

        relojImagen.addEventListener(
            "change",
            previsualizarImagen
        );

    }

    if (quitarImagenButton) {

        quitarImagenButton.addEventListener(
            "click",
            quitarImagenSeleccionada
        );

    }

    // -----------------------------------------------------
    // BÚSQUEDA EN PANEL ADMIN
    // -----------------------------------------------------

    if (adminBuscar) {

        adminBuscar.addEventListener(
            "input",
            () => renderizarAdminRelojes()
        );

    }


    // -----------------------------------------------------
    // BÚSQUEDA
    // -----------------------------------------------------

    if (buscar) {

        buscar.addEventListener(
            "input",
            manejarBusqueda
        );

    }


    // -----------------------------------------------------
    // FILTRO MARCA
    // -----------------------------------------------------

    if (filtroMarca) {

        filtroMarca.addEventListener(
            "change",
            () => cargarRelojes()
        );

    }


    // -----------------------------------------------------
    // FILTRO CATEGORÍA
    // -----------------------------------------------------

    if (filtroCategoria) {

        filtroCategoria.addEventListener(
            "change",
            () => cargarRelojes()
        );

    }


    // -----------------------------------------------------
    // ORDENAR
    // -----------------------------------------------------

    if (ordenar) {

        ordenar.addEventListener(
            "change",
            () => cargarRelojes()
        );

    }


    if (limpiarFiltrosButton) {

        limpiarFiltrosButton.addEventListener(
            "click",
            limpiarFiltrosCatalogo
        );

    }


    // -----------------------------------------------------
    // CERRAR MODALES
    // -----------------------------------------------------

    document.addEventListener(
        "click",
        manejarClickGlobal
    );


    // -----------------------------------------------------
    // ESCAPE
    // -----------------------------------------------------

    document.addEventListener(
        "keydown",
        event => {

            if (event.key !== "Escape") {
                return;
            }

            if (
                mobileMenuButton &&
                primaryNav &&
                mobileMenuButton.getAttribute("aria-expanded") === "true"
            ) {
                mobileMenuButton.setAttribute(
                    "aria-expanded",
                    "false"
                );

                mobileMenuButton.setAttribute(
                    "aria-label",
                    "Abrir menú de navegación"
                );

                primaryNav.classList.remove("is-open");
            }

            const modalAbierto =
                document.querySelector(
                    ".modal:not(.hidden)"
                );

            if (modalAbierto) {

                cerrarModal(
                    modalAbierto.id
                );

            }

        }
    );


    // -----------------------------------------------------
    // CATÁLOGO
    // -----------------------------------------------------

    if (relojesContainer) {

        relojesContainer.addEventListener(
            "click",
            manejarClickCatalogo
        );

    }


    // -----------------------------------------------------
    // ADMIN
    // -----------------------------------------------------

    if (adminRelojes) {

        adminRelojes.addEventListener(
            "click",
            manejarClickAdmin
        );

    }

}


// =========================================================
// BÚSQUEDA CON DEBOUNCE
// =========================================================

function manejarBusqueda() {

    clearTimeout(
        appState.searchTimer
    );

    appState.searchTimer =
        setTimeout(
            () => {
                cargarRelojes();
            },
            300
        );

}


// =========================================================
// CLICK GLOBAL
// =========================================================

function manejarClickGlobal(event) {

    const closeButton =
        event.target.closest(
            "[data-close]"
        );

    if (!closeButton) {
        return;
    }

    cerrarModal(
        closeButton.dataset.close
    );

}


// =========================================================
// CLICK CATÁLOGO
// =========================================================

function manejarClickCatalogo(event) {

    const button =
        event.target.closest(
            "[data-reloj-id]"
        );

    if (!button) {
        return;
    }

    const id =
        Number(
            button.dataset.relojId
        );

    if (!id) {
        return;
    }

    mostrarDetalle(id);

}


// =========================================================
// CLICK ADMIN
// =========================================================

function manejarClickAdmin(event) {

    const editButton =
        event.target.closest(
            "[data-editar-id]"
        );

    if (editButton) {

        editarReloj(
            Number(
                editButton.dataset.editarId
            )
        );

        return;
    }


    const deleteButton =
        event.target.closest(
            "[data-eliminar-id]"
        );

    if (deleteButton) {

        eliminarReloj(
            Number(
                deleteButton.dataset.eliminarId
            )
        );

    }

}


// =========================================================
// MODALES
// =========================================================

function abrirModal(id) {

    const modal =
        document.getElementById(id);

    if (!modal) {
        return;
    }

    modal.classList.remove(
        "hidden"
    );

    const cuerpoScroll =
        modal.querySelector(".modal-sheet-body");

    if (cuerpoScroll) {
        cuerpoScroll.scrollTop = 0;
    }

    document.body.classList.add(
        "modal-open"
    );

}


function cerrarModal(id) {

    const modal =
        document.getElementById(id);

    if (!modal) {
        return;
    }

    modal.classList.add(
        "hidden"
    );


    const hayModalesAbiertos =
        document.querySelector(
            ".modal:not(.hidden)"
        );


    if (!hayModalesAbiertos) {

        document.body.classList.remove(
            "modal-open"
        );

    }

}


// =========================================================
// SESIÓN
// =========================================================

async function comprobarSesion() {

    try {

        const response =
            await fetch(
                `${API}/me`,
                {
                    credentials: "include"
                }
            );


        if (!response.ok) {

            appState.loggedInUser =
                null;

            actualizarInterfazAdmin();

            return;
        }


        const data =
            await response.json();


        appState.loggedInUser =
            data.usuario;


        actualizarInterfazAdmin();


    } catch (error) {

        console.error(
            "Error comprobando sesión:",
            error
        );


        appState.loggedInUser =
            null;


        actualizarInterfazAdmin();

    }

}


// =========================================================
// LOGIN
// =========================================================

async function iniciarSesion(event) {

    event.preventDefault();


    if (loginError) {

        loginError.textContent =
            "";

    }


    const emailInput =
        document.getElementById(
            "loginEmail"
        );

    const passwordInput =
        document.getElementById(
            "loginPassword"
        );


    const email =
        emailInput
            ? emailInput.value.trim()
            : "";


    const password =
        passwordInput
            ? passwordInput.value
            : "";


    try {

        const response =
            await fetch(
                `${API}/login`,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    credentials: "include",

                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );


        const data =
            await leerRespuesta(response);


        if (!response.ok) {

            if (loginError) {

                loginError.textContent =
                    data.error ||
                    "No se pudo iniciar sesión.";

            }

            return;

        }


        appState.loggedInUser =
            data.usuario;


        actualizarInterfazAdmin();


        cerrarModal(
            "loginModal"
        );


        if (loginForm) {
            loginForm.reset();
        }


        if (loginError) {
            loginError.textContent = "";
        }


        await cargarRelojes();


        abrirPanelAdmin();


    } catch (error) {

        console.error(
            "Error de login:",
            error
        );


        if (loginError) {

            loginError.textContent =
                error.message ||
                "No se pudo conectar con el servidor.";

        }

    }

}


// =========================================================
// LEER RESPUESTA DEL SERVIDOR
// =========================================================

async function leerRespuesta(response) {

    const texto =
        await response.text();

    if (!texto) {
        return {};
    }

    try {

        return JSON.parse(texto);

    } catch {

        return {
            error: texto
        };

    }

}


// =========================================================
// ABRIR PANEL ADMIN
// =========================================================

async function abrirPanelAdmin() {

    if (!appState.loggedInUser) {

        abrirModal(
            "loginModal"
        );

        return;

    }


    await cargarRelojes();


    abrirModal(
        "adminModal"
    );

}


// =========================================================
// LOGOUT
// =========================================================

async function cerrarSesion() {

    try {

        await fetch(
            `${API}/logout`,
            {
                method: "POST",
                credentials: "include"
            }
        );


    } catch (error) {

        console.error(
            "Error cerrando sesión:",
            error
        );

    } finally {

        appState.loggedInUser =
            null;


        actualizarInterfazAdmin();


        cerrarModal(
            "adminModal"
        );


        cerrarModal(
            "relojFormModal"
        );

    }

}


// =========================================================
// INTERFAZ ADMIN
// =========================================================

function actualizarInterfazAdmin() {

    const estaLogueado =
        Boolean(
            appState.loggedInUser
        );


    if (
        bienvenida &&
        loginButton &&
        adminButton &&
        logoutButton
    ) {

        if (estaLogueado) {

            bienvenida.textContent =
                `Hola, ${appState.loggedInUser.nombre}`;

            bienvenida.classList.remove(
                "hidden"
            );

            loginButton.classList.add(
                "hidden"
            );

            adminButton.classList.remove(
                "hidden"
            );

            logoutButton.classList.remove(
                "hidden"
            );


        } else {

            bienvenida.textContent =
                "";

            bienvenida.classList.add(
                "hidden"
            );

            loginButton.classList.remove(
                "hidden"
            );

            adminButton.classList.add(
                "hidden"
            );

            logoutButton.classList.add(
                "hidden"
            );

        }

    }

}


// =========================================================
// CARGAR RELOJES
// =========================================================

async function cargarRelojes() {

    if (appState.loadingRelojes) {
        return;
    }


    appState.loadingRelojes =
        true;

    mostrarCargaRelojes();


    try {

        const params =
            new URLSearchParams();


        const texto =
            buscar
                ? buscar.value.trim()
                : "";


        const marca =
            filtroMarca
                ? filtroMarca.value
                : "";


        const categoria =
            filtroCategoria
                ? filtroCategoria.value
                : "";


        const orden =
            ordenar
                ? ordenar.value
                : "";


        if (texto) {

            params.set(
                "buscar",
                texto
            );

        }


        if (marca) {

            params.set(
                "marca",
                marca
            );

        }


        if (categoria) {

            params.set(
                "categoria",
                categoria
            );

        }


        if (orden) {

            params.set(
                "ordenar",
                orden
            );

        }


        const query =
            params.toString();


        const url =
            query
                ? `${API}/relojes?${query}`
                : `${API}/relojes`;


        const response =
            await fetch(url);


        const data =
            await leerRespuesta(response);


        if (!response.ok) {

            throw new Error(
                data.error ||
                "No se pudieron cargar los relojes."
            );

        }


        appState.relojes =
            Array.isArray(data)
                ? data
                : [];


        /*
         * IMPORTANTE:
         *
         * Ya NO llamamos actualizarFiltros()
         * porque las categorías son predefinidas.
         *
         * Solo actualizamos las marcas.
         */

        actualizarFiltroMarcas();


        renderizarRelojes();


        if (appState.loggedInUser) {

            renderizarAdminRelojes();

        }


    } catch (error) {

        console.error(
            "Error cargando relojes:",
            error
        );


        if (relojesContainer) {

            relojesContainer.innerHTML = `
                <div class="error-box">
                    No se pudieron cargar los relojes.
                </div>
            `;

            relojesContainer.setAttribute(
                "aria-busy",
                "false"
            );

        }

        if (sinResultados) {
            sinResultados.classList.add("hidden");
        }


    } finally {

        appState.loadingRelojes =
            false;

    }

}


function mostrarCargaRelojes() {

    if (sinResultados) {
        sinResultados.classList.add("hidden");
    }

    if (!relojesContainer) {
        return;
    }

    relojesContainer.setAttribute(
        "aria-busy",
        "true"
    );

    relojesContainer.innerHTML = `
        ${Array.from({ length: 3 }, () => `
            <div class="reloj-skeleton" aria-hidden="true">
                <div class="skeleton-image"></div>
                <div class="skeleton-info">
                    <span></span>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `).join("")}
    `;

}


function limpiarFiltrosCatalogo() {

    clearTimeout(appState.searchTimer);

    if (buscar) {
        buscar.value = "";
    }

    if (filtroMarca) {
        filtroMarca.value = "";
    }

    if (filtroCategoria) {
        filtroCategoria.value = "";
    }

    if (ordenar) {
        ordenar.value = "";
    }

    const categoriasDropdown =
        document.getElementById("categoriasDropdown");

    if (categoriasDropdown) {
        categoriasDropdown.removeAttribute("open");
    }

    cargarRelojes();

}


// =========================================================
// ACTUALIZAR SOLO MARCAS
// =========================================================

function actualizarFiltroMarcas() {

    if (!filtroMarca) {
        return;
    }


    const marcaActual =
        filtroMarca.value;


    const marcas =
        [
            ...new Set(
                appState.relojes
                    .map(
                        reloj =>
                            reloj.marca
                    )
                    .filter(Boolean)
            )
        ].sort(
            (a, b) =>
                String(a).localeCompare(
                    String(b),
                    "es"
                )
        );


    filtroMarca.innerHTML = `
        <option value="">
            Todas las marcas
        </option>
    `;


    const fragment =
        document.createDocumentFragment();


    marcas.forEach(
        marca => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                marca;


            option.textContent =
                marca;


            if (
                marca ===
                marcaActual
            ) {

                option.selected =
                    true;

            }


            fragment.appendChild(
                option
            );

        }
    );


    filtroMarca.appendChild(
        fragment
    );

}


// =========================================================
// ESCAPAR HTML
// =========================================================

function escapeHTML(valor) {

    if (
        valor === null ||
        valor === undefined
    ) {

        return "";

    }


    return String(valor)
        .replaceAll(
            "&",
            "&amp;"
        )
        .replaceAll(
            "<",
            "&lt;"
        )
        .replaceAll(
            ">",
            "&gt;"
        )
        .replaceAll(
            '"',
            "&quot;"
        )
        .replaceAll(
            "'",
            "&#039;"
        );

}


// =========================================================
// IMAGEN
// =========================================================

function obtenerImagen(reloj) {

    if (
        reloj &&
        reloj.imagen
    ) {

        return reloj.imagen;

    }

    return "";

}


// =========================================================
// RENDERIZAR CATÁLOGO
// =========================================================

function renderizarRelojes() {

    if (!relojesContainer) {
        return;
    }

    relojesContainer.setAttribute(
        "aria-busy",
        "false"
    );

    relojesContainer.innerHTML =
        "";


    if (
        !appState.relojes ||
        appState.relojes.length === 0
    ) {

        if (sinResultados) {

            const hayFiltros =
                Boolean(
                    (buscar && buscar.value.trim()) ||
                    (filtroMarca && filtroMarca.value) ||
                    (filtroCategoria && filtroCategoria.value)
                );

            if (sinResultadosTitulo) {
                sinResultadosTitulo.textContent =
                    hayFiltros
                        ? "No encontramos coincidencias"
                        : "Estamos preparando la colección";
            }

            if (sinResultadosMensaje) {
                sinResultadosMensaje.textContent =
                    hayFiltros
                        ? "Prueba con otros términos o elimina alguno de los filtros."
                        : "Pronto podrás descubrir nuevos modelos. Si buscas uno en particular, escríbenos.";
            }

            if (limpiarFiltrosButton) {
                limpiarFiltrosButton.classList.toggle(
                    "hidden",
                    !hayFiltros
                );
            }

            if (whatsappEmptyButton) {
                whatsappEmptyButton.classList.toggle(
                    "hidden",
                    hayFiltros
                );
            }

            sinResultados.classList.remove(
                "hidden"
            );

        }

        return;

    }


    if (sinResultados) {

        sinResultados.classList.add(
            "hidden"
        );

    }


    const fragment =
        document.createDocumentFragment();


    appState.relojes.forEach(
        (reloj, index) => {

            const card =
                document.createElement(
                    "article"
                );


            card.className =
                "reloj-card";

            card.style.animationDelay =
                `${Math.min(index * 60, 240)}ms`;


            const imagen =
                obtenerImagen(
                    reloj
                );


            const imagenHTML =
                imagen
                    ? `
                        <img
                            src="${escapeHTML(imagen)}"
                            alt="${escapeHTML(reloj.nombre)}"
                            loading="lazy"
                            decoding="async"
                        >
                    `
                    : `
                        <div class="reloj-placeholder">
                            ⌚
                        </div>
                    `;


            card.innerHTML = `

                <div class="reloj-imagen">

                    ${imagenHTML}

                </div>


                <div class="reloj-info">

                    <p class="reloj-marca">
                        ${escapeHTML(
                            reloj.marca
                        )}
                    </p>


                    <h3 class="reloj-nombre">
                        ${escapeHTML(
                            reloj.nombre
                        )}
                    </h3>


                    <p class="reloj-categoria">
                        ${escapeHTML(
                            reloj.categoria
                        )}
                    </p>


                    <p class="reloj-descripcion">
                        ${escapeHTML(
                            reloj.descripcion ||
                            ""
                        )}
                    </p>


                    <div class="reloj-bottom">

                        <strong class="reloj-precio">
                            S/.
                            ${Number(
                                reloj.precio
                            ).toFixed(2)}
                        </strong>


                        <button
                            type="button"
                            class="btn btn-outline btn-small"
                            data-reloj-id="${Number(reloj.id)}"
                        >
                            Ver detalle
                        </button>

                    </div>

                    <a
                        class="btn btn-whatsapp reloj-whatsapp"
                        href="${escapeHTML(
                            crearEnlaceWhatsApp(
                                `Hola, me interesa el reloj ${reloj.marca} ${reloj.nombre}. ¿Podrían darme más información?`
                            )
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Consultar por WhatsApp sobre ${escapeHTML(reloj.nombre)}"
                    >
                        Consultar por WhatsApp
                    </a>

                </div>

            `;


            fragment.appendChild(
                card
            );

        }
    );


    relojesContainer.appendChild(
        fragment
    );

}


// =========================================================
// DETALLE
// =========================================================

async function mostrarDetalle(id) {

    try {

        const response =
            await fetch(
                `${API}/relojes/${id}`
            );


        const data =
            await leerRespuesta(response);


        if (!response.ok) {

            throw new Error(
                data.error ||
                "No se pudo obtener el reloj."
            );

        }


        const reloj =
            data;


        const imagen =
            obtenerImagen(
                reloj
            );


        const imagenHTML =
            imagen
                ? `
                    <img
                        src="${escapeHTML(imagen)}"
                        alt="${escapeHTML(reloj.nombre)}"
                        decoding="async"
                    >
                `
                : `
                    <div class="reloj-placeholder">
                        ⌚
                    </div>
                `;


        if (detalleContenido) {

            detalleContenido.innerHTML = `

                <div class="detalle-layout">

                    <div class="detalle-imagen">

                        ${imagenHTML}

                    </div>


                    <div class="detalle-info">

                        <p class="eyebrow">
                            ${escapeHTML(
                                reloj.marca
                            )}
                        </p>


                        <h2>
                            ${escapeHTML(
                                reloj.nombre
                            )}
                        </h2>


                        <p>
                            ${escapeHTML(
                                reloj.categoria
                            )}
                        </p>


                        <div class="detalle-precio">
                            S/.
                            ${Number(
                                reloj.precio
                            ).toFixed(2)}
                        </div>


                        <p>
                            ${escapeHTML(
                                reloj.descripcion ||
                                "Sin descripción."
                            )}
                        </p>


                        <p class="detalle-stock">
                            Stock disponible:
                            <strong>
                                ${
                                    Number(
                                        reloj.stock
                                    ) || 0
                                }
                            </strong>
                        </p>

                    </div>

                </div>

            `;

        }


        abrirModal(
            "detailModal"
        );


    } catch (error) {

        console.error(
            "Error mostrando detalle:",
            error
        );


        mostrarToast(
            error.message ||
            "No se pudo cargar el detalle del reloj.",
            "error"
        );

    }

}


// =========================================================
// PANEL ADMIN
// =========================================================

function renderizarAdminRelojes() {

    if (!adminRelojes) {
        return;
    }

    const total =
        Array.isArray(appState.relojes)
            ? appState.relojes.length
            : 0;

    const termino =
        adminBuscar
            ? adminBuscar.value.trim().toLowerCase()
            : "";

    const relojesFiltrados =
        termino
            ? appState.relojes.filter(reloj => {
                const texto = [
                    reloj.nombre,
                    reloj.marca,
                    reloj.categoria
                ]
                    .filter(Boolean)
                    .join(" ")
                    .toLowerCase();

                return texto.includes(termino);
            })
            : appState.relojes;

    if (adminTotalCount) {
        if (termino) {
            adminTotalCount.textContent =
                `${relojesFiltrados.length} de ${total} relojes`;
        } else {
            adminTotalCount.textContent =
                total === 1
                    ? "1 reloj"
                    : `${total} relojes`;
        }
    }

    if (
        !relojesFiltrados ||
        relojesFiltrados.length === 0
    ) {

        adminRelojes.innerHTML = `
            <div class="empty-admin">
                ${
                    termino
                        ? "No hay relojes que coincidan con tu búsqueda."
                        : "No hay relojes registrados."
                }
            </div>
        `;

        return;

    }


    const fragment =
        document.createDocumentFragment();


    relojesFiltrados.forEach(
        reloj => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "admin-item";


            const imagen =
                obtenerImagen(
                    reloj
                );


            const imagenHTML =
                imagen
                    ? `
                        <img
                            src="${escapeHTML(imagen)}"
                            alt="${escapeHTML(reloj.nombre)}"
                            loading="lazy"
                            decoding="async"
                        >
                    `
                    : `
                        <div class="reloj-placeholder">
                            ⌚
                        </div>
                    `;

            const stock =
                Number(reloj.stock) || 0;

            const stockTexto =
                stock > 0
                    ? `Stock: ${stock}`
                    : "Agotado";

            const stockClase =
                stock > 0
                    ? "admin-stock-badge"
                    : "admin-stock-badge is-out";

            item.innerHTML = `

                <div class="admin-item-image">

                    ${imagenHTML}

                </div>


                <div class="admin-item-info">

                    <strong>
                        ${escapeHTML(
                            reloj.nombre
                        )}
                    </strong>

                    <div class="admin-item-meta">
                        <span>
                            ${escapeHTML(
                                reloj.marca
                            )} · ${escapeHTML(
                                reloj.categoria
                            )}
                        </span>

                        <span class="admin-item-price">
                            S/. ${Number(
                                reloj.precio
                            ).toFixed(2)}
                        </span>

                        <span class="${stockClase}">
                            ${stockTexto}
                        </span>
                    </div>

                </div>


                <div class="admin-item-actions">

                    <button
                        type="button"
                        class="btn btn-outline btn-small"
                        data-editar-id="${Number(reloj.id)}"
                    >
                        Editar
                    </button>


                    <button
                        type="button"
                        class="btn btn-danger btn-small"
                        data-eliminar-id="${Number(reloj.id)}"
                    >
                        Eliminar
                    </button>

                </div>

            `;


            fragment.appendChild(
                item
            );

        }
    );


    adminRelojes.innerHTML =
        "";


    adminRelojes.appendChild(
        fragment
    );

}


// =========================================================
// NUEVO RELOJ
// =========================================================

function abrirFormularioNuevoReloj() {

    appState.editingRelojId =
        null;


    if (relojForm) {

        relojForm.reset();

    }


    if (relojId) {

        relojId.value =
            "";

    }


    // Volver a cargar las categorías
    // por seguridad después del reset.

    configurarCategorias();


    if (relojFormTitulo) {

        relojFormTitulo.textContent =
            "Agregar reloj";

    }


    if (guardarRelojButton) {

        guardarRelojButton.textContent =
            "Guardar reloj";

    }


    if (relojFormError) {

        relojFormError.textContent =
            "";

    }


    if (imagenActual) {

        imagenActual.textContent =
            "";

    }

    if (imagenArchivoInfo) {
        imagenArchivoInfo.textContent = "";
        imagenArchivoInfo.classList.add("hidden");
    }

    if (quitarImagenButton) {
        quitarImagenButton.classList.add("hidden");
    }


    if (imagenPreview) {

        imagenPreview.src =
            "";

    }


    if (imagenPreviewContainer) {

        imagenPreviewContainer.classList.add(
            "hidden"
        );

    }


    abrirModal(
        "relojFormModal"
    );

}


// =========================================================
// PREVISUALIZAR IMAGEN
// =========================================================

function formatearTamanoArchivo(bytes) {

    if (!Number.isFinite(bytes) || bytes <= 0) {
        return "0 KB";
    }

    if (bytes >= 1024 * 1024) {
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
    }

    return `${Math.max(1, Math.round(bytes / 1024))} KB`;

}


async function optimizarImagenParaSubida(archivo) {

    if (!archivo || !archivo.type || !archivo.type.startsWith("image/")) {
        return archivo;
    }

    const MAX_DIMENSION = 1200;
    const objectUrl = URL.createObjectURL(archivo);

    try {
        const img = await new Promise((resolve, reject) => {
            const imagen = new Image();
            imagen.onload = () => resolve(imagen);
            imagen.onerror = () => reject(new Error("No se pudo leer la imagen."));
            imagen.src = objectUrl;
        });

        const anchoOriginal = img.naturalWidth || img.width;
        const altoOriginal = img.naturalHeight || img.height;

        if (!anchoOriginal || !altoOriginal) {
            return archivo;
        }

        const escala = Math.min(
            1,
            MAX_DIMENSION / Math.max(anchoOriginal, altoOriginal)
        );

        const anchoDestino = Math.max(1, Math.round(anchoOriginal * escala));
        const altoDestino = Math.max(1, Math.round(altoOriginal * escala));

        if (escala === 1 && archivo.size <= 220 * 1024) {
            return archivo;
        }

        const canvas = document.createElement("canvas");
        canvas.width = anchoDestino;
        canvas.height = altoDestino;

        const ctx = canvas.getContext("2d");
        if (!ctx) {
            return archivo;
        }

        ctx.drawImage(img, 0, 0, anchoDestino, altoDestino);

        const blob = await new Promise(resolve =>
            canvas.toBlob(resolve, "image/webp", 0.82)
        );

        if (!blob || blob.type !== "image/webp") {
            return archivo;
        }

        if (blob.size >= archivo.size && escala === 1) {
            return archivo;
        }

        const nombreBase = archivo.name.replace(/\.[^.]+$/, "") || "reloj";
        return new File([blob], `${nombreBase}.webp`, { type: "image/webp" });
    } catch {
        return archivo;
    } finally {
        URL.revokeObjectURL(objectUrl);
    }

}


function limpiarInfoArchivoSeleccionado() {

    if (imagenArchivoInfo) {
        imagenArchivoInfo.textContent = "";
        imagenArchivoInfo.classList.add("hidden");
    }

    if (quitarImagenButton) {
        quitarImagenButton.classList.add("hidden");
    }

}


function quitarImagenSeleccionada() {

    if (relojImagen) {
        relojImagen.value = "";
    }

    limpiarInfoArchivoSeleccionado();

    const relojEditando =
        appState.editingRelojId
            ? appState.relojes.find(
                item => Number(item.id) === Number(appState.editingRelojId)
            )
            : null;

    if (relojEditando && relojEditando.imagen) {
        if (imagenPreview) {
            imagenPreview.src = relojEditando.imagen;
        }
        if (imagenPreviewContainer) {
            imagenPreviewContainer.classList.remove("hidden");
        }
    } else {
        if (imagenPreview) {
            imagenPreview.src = "";
        }
        if (imagenPreviewContainer) {
            imagenPreviewContainer.classList.add("hidden");
        }
    }

}


function previsualizarImagen() {

    if (
        !relojImagen ||
        !relojImagen.files ||
        !relojImagen.files[0]
    ) {

        quitarImagenSeleccionada();

        return;

    }


    const archivo =
        relojImagen.files[0];


    const tiposPermitidos = [
        "image/png",
        "image/jpeg",
        "image/webp"
    ];


    if (
        !tiposPermitidos.includes(
            archivo.type
        )
    ) {

        relojImagen.value =
            "";

        limpiarInfoArchivoSeleccionado();

        if (imagenPreviewContainer) {

            imagenPreviewContainer.classList.add(
                "hidden"
            );

        }


        if (relojFormError) {

            relojFormError.textContent =
                "Selecciona una imagen PNG, JPG, JPEG o WEBP.";

        }


        return;

    }


    if (
        archivo.size >
        5 * 1024 * 1024
    ) {

        relojImagen.value =
            "";

        limpiarInfoArchivoSeleccionado();

        if (imagenPreviewContainer) {

            imagenPreviewContainer.classList.add(
                "hidden"
            );

        }


        if (relojFormError) {

            relojFormError.textContent =
                "La imagen no puede pesar más de 5 MB.";

        }


        return;

    }


    if (relojFormError) {

        relojFormError.textContent =
            "";

    }

    if (imagenArchivoInfo) {
        imagenArchivoInfo.textContent =
            `Archivo seleccionado: ${archivo.name} (${formatearTamanoArchivo(archivo.size)})`;
        imagenArchivoInfo.classList.remove("hidden");
    }

    if (quitarImagenButton) {
        quitarImagenButton.classList.remove("hidden");
    }


    const lector =
        new FileReader();


    lector.onload =
        event => {

            if (imagenPreview) {

                imagenPreview.src =
                    event.target.result;

            }


            if (imagenPreviewContainer) {

                imagenPreviewContainer.classList.remove(
                    "hidden"
                );

            }

        };


    lector.readAsDataURL(
        archivo
    );

}


// =========================================================
// EDITAR RELOJ
// =========================================================

function editarReloj(id) {

    const reloj =
        appState.relojes.find(
            item =>
                Number(item.id) ===
                Number(id)
        );


    if (!reloj) {
        return;
    }


    appState.editingRelojId =
        reloj.id;


    relojId.value =
        reloj.id;


    relojNombre.value =
        reloj.nombre || "";


    relojMarca.value =
        reloj.marca || "";


    // -----------------------------------------------------
    // CATEGORÍA
    // -----------------------------------------------------

    configurarCategorias();


    const categoriaEncontrada =
        CATEGORIAS.find(
            categoria =>
                categoria.toLowerCase() ===
                String(
                    reloj.categoria || ""
                ).toLowerCase()
        );


    relojCategoria.value =
        categoriaEncontrada || "";


    relojPrecio.value =
        reloj.precio || "";


    relojStock.value =
        reloj.stock || 0;


    relojDescripcion.value =
        reloj.descripcion || "";


    relojImagen.value =
        "";

    limpiarInfoArchivoSeleccionado();


    relojFormTitulo.textContent =
        "Editar reloj";


    guardarRelojButton.textContent =
        "Guardar cambios";


    relojFormError.textContent =
        "";


    if (reloj.imagen) {

        imagenActual.textContent =
            "Este reloj ya tiene una imagen. " +
            "Selecciona otra solamente si deseas reemplazarla.";


        imagenPreview.src =
            reloj.imagen;


        imagenPreviewContainer.classList.remove(
            "hidden"
        );


    } else {

        imagenActual.textContent =
            "Este reloj no tiene una imagen.";


        imagenPreview.src =
            "";


        imagenPreviewContainer.classList.add(
            "hidden"
        );

    }


    abrirModal(
        "relojFormModal"
    );

}


// =========================================================
// GUARDAR RELOJ
// =========================================================

async function guardarReloj(event) {

    event.preventDefault();


    if (relojFormError) {

        relojFormError.textContent =
            "";

    }


    if (!appState.loggedInUser) {

        if (relojFormError) {

            relojFormError.textContent =
                "Debes iniciar sesión como administrador.";

        }

        return;

    }


    const nombre =
        relojNombre.value.trim();


    const marca =
        relojMarca.value.trim();


    const categoria =
        relojCategoria.value;


    const precio =
        relojPrecio.value;


    const stock =
        relojStock.value;


    const descripcion =
        relojDescripcion.value.trim();


    // -----------------------------------------------------
    // VALIDAR CATEGORÍA
    // -----------------------------------------------------

    if (
        !CATEGORIAS.includes(
            categoria
        )
    ) {

        if (relojFormError) {

            relojFormError.textContent =
                "Debes seleccionar una categoría válida.";

        }

        return;

    }


    if (
        !nombre ||
        !marca ||
        !precio
    ) {

        if (relojFormError) {

            relojFormError.textContent =
                "Completa los campos obligatorios.";

        }

        return;

    }


    const precioNumero =
        Number(precio);


    if (
        !Number.isFinite(
            precioNumero
        ) ||
        precioNumero < 0
    ) {

        if (relojFormError) {

            relojFormError.textContent =
                "Ingresa un precio válido.";

        }

        return;

    }


    const stockNumero =
        Number(
            stock || 0
        );


    if (
        !Number.isInteger(
            stockNumero
        ) ||
        stockNumero < 0
    ) {

        if (relojFormError) {

            relojFormError.textContent =
                "Ingresa un stock válido.";

        }

        return;

    }


    // -----------------------------------------------------
    // FORM DATA
    // -----------------------------------------------------

    const datos =
        new FormData();


    datos.append(
        "nombre",
        nombre
    );


    datos.append(
        "marca",
        marca
    );


    datos.append(
        "categoria",
        categoria
    );


    datos.append(
        "precio",
        precio
    );


    datos.append(
        "stock",
        stock || "0"
    );


    datos.append(
        "descripcion",
        descripcion
    );


    const tieneImagenNueva =
        Boolean(
            relojImagen &&
            relojImagen.files &&
            relojImagen.files.length > 0
        );


    const id =
        appState.editingRelojId;


    const esEdicion =
        Boolean(id);


    const url =
        esEdicion
            ? `${API}/relojes/${id}`
            : `${API}/relojes`;


    try {

        guardarRelojButton.disabled =
            true;


        guardarRelojButton.textContent =
            tieneImagenNueva
                ? "Optimizando imagen..."
                : (esEdicion ? "Guardando..." : "Agregando...");


        if (tieneImagenNueva) {
            const archivoOptimizado =
                await optimizarImagenParaSubida(
                    relojImagen.files[0]
                );

            datos.append(
                "imagen",
                archivoOptimizado
            );

            guardarRelojButton.textContent =
                esEdicion
                    ? "Guardando..."
                    : "Agregando...";
        }


        const response =
            await fetch(
                url,
                {
                    method:
                        esEdicion
                            ? "PUT"
                            : "POST",

                    credentials:
                        "include",

                    body:
                        datos
                }
            );


        const resultado =
            await leerRespuesta(
                response
            );


        console.log(
            "📥 Respuesta del servidor:",
            resultado
        );


        if (!response.ok) {
            throw new Error(
                resultado?.error ||
                resultado?.detalle ||
                `Error del servidor (${response.status})`
            );
        }


        // -------------------------------------------------
        // ÉXITO
        // -------------------------------------------------

        if (relojForm) {

            relojForm.reset();

        }

        limpiarInfoArchivoSeleccionado();

        appState.editingRelojId =
            null;


        cerrarModal(
            "relojFormModal"
        );


        await cargarRelojes();


        mostrarToast(
            esEdicion
                ? "Reloj actualizado correctamente."
                : "Reloj agregado correctamente.",
            "success"
        );


    } catch (error) {

        console.error(
            "❌ Error guardando reloj:",
            error
        );


        if (relojFormError) {

            relojFormError.textContent =
                error.message ||
                "No se pudo guardar el reloj.";

        }


    } finally {

        guardarRelojButton.disabled =
            false;


        guardarRelojButton.textContent =
            esEdicion
                ? "Guardar cambios"
                : "Guardar reloj";

    }

}


// =========================================================
// ELIMINAR RELOJ
// =========================================================

async function eliminarReloj(id) {

    if (!appState.loggedInUser) {

        mostrarToast(
            "Debes iniciar sesión como administrador.",
            "error"
        );

        return;

    }


    const confirmar =
        confirm(
            "¿Seguro que deseas eliminar este reloj?"
        );


    if (!confirmar) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API}/relojes/${id}`,
                {
                    method: "DELETE",
                    credentials: "include"
                }
            );


        const data =
            await leerRespuesta(
                response
            );


        if (!response.ok) {

            throw new Error(
                data.error ||
                "No se pudo eliminar el reloj."
            );

        }


        await cargarRelojes();


        mostrarToast(
            "Reloj eliminado correctamente.",
            "success"
        );


    } catch (error) {

        console.error(
            "Error eliminando reloj:",
            error
        );


        mostrarToast(
            error.message ||
            "No se pudo eliminar el reloj.",
            "error"
        );

    }

}


// =========================================================
// NOTIFICACIONES TOAST
// =========================================================

function mostrarToast(mensaje, tipo = "success") {

    if (!toastContainer) {
        return;
    }

    const toast =
        document.createElement("div");

    toast.className =
        `toast toast-${tipo}`;

    toast.setAttribute(
        "role",
        tipo === "error" ? "alert" : "status"
    );

    toast.textContent =
        mensaje;

    toastContainer.appendChild(
        toast
    );

    setTimeout(() => {

        toast.classList.add("is-leaving");

        setTimeout(() => {
            toast.remove();
        }, 220);

    }, 3200);

}


// =========================================================
// WHATSAPP
// =========================================================

function configurarWhatsApp() {

    const enlaceGeneral =
        crearEnlaceWhatsApp(
            "Hola, quisiera obtener información sobre los relojes de CyberTimeLima."
        );

    if (whatsappButton) {
        whatsappButton.href = enlaceGeneral;
    }

    if (whatsappEmptyButton) {
        whatsappEmptyButton.href = enlaceGeneral;
    }

    if (footerWhatsappLink) {
        footerWhatsappLink.href = enlaceGeneral;
    }

}


function crearEnlaceWhatsApp(mensaje) {

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(mensaje)}`;

}


// =========================================================
// FUNCIONES DISPONIBLES PARA HTML
// =========================================================

window.mostrarDetalle =
    mostrarDetalle;

window.editarReloj =
    editarReloj;

window.eliminarReloj =
    eliminarReloj;