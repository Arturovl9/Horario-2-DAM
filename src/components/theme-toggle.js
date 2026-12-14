/* =====================================================================
   <theme-toggle> · BOTÓN DE MODO NOCHE
   =====================================================================

   ¿QUÉ ES ESTE ARCHIVO?
   Crea una etiqueta nueva de HTML llamada <theme-toggle>. Cuando la
   pones en una página, aparece un botón redondo con una luna (o un sol).
   Al pulsarlo, la web cambia entre modo día y modo noche.

   ¿CÓMO CAMBIA LA WEB DE COLOR?
   Este archivo NO pinta nada de la web. Solo escribe una "etiqueta"
   en la página entera:   <html data-theme="dark">   (o "light").
   Luego el archivo css/tema-oscuro.css dice: "si el <html> tiene
   data-theme="dark", usa estos colores oscuros". O sea:
       JS  = pone/quita la etiqueta
       CSS = decide qué colores hay con cada etiqueta

   ¿POR QUÉ SE CARGA EN EL <head> Y SIN "defer"?
   Para que el tema se aplique ANTES de que el navegador dibuje la
   página. Si lo cargáramos al final, verías un destello blanco y luego
   se pondría oscuro (parpadeo feo).
   ===================================================================== */

/* Todo el código va dentro de  (function () { ... })();
   Eso se llama "función autoejecutable": crea una caja cerrada para que
   las variables de aquí dentro (CLAVE, aplicar, etc.) no se mezclen con
   las de tu script.js ni con las de los otros componentes. */
(function () {
    'use strict'; // Modo estricto: JS avisa de errores tontos en vez de ignorarlos.

    /* ---------------------------------------------------------------
       1) DATOS BÁSICOS
       --------------------------------------------------------------- */

    // Nombre con el que guardamos la elección del usuario en el navegador.
    // Es como la "etiqueta" de un cajón: guardamos "dark" o "light" ahí dentro.
    const CLAVE = 'tema';

    // Pregunta al navegador: "¿el sistema operativo del usuario está en modo oscuro?"
    // (Por ejemplo, el móvil con tema oscuro activado). Es solo una consulta.
    const sistemaOscuro = window.matchMedia('(prefers-color-scheme: dark)');

    // Pregunta: "¿el usuario ha pedido menos animaciones?" (accesibilidad:
    // hay gente a la que las animaciones le marean). Si dice que sí, no animamos.
    const sinAnimacion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ---------------------------------------------------------------
       2) FUNCIONES PARA GUARDAR Y LEER LA ELECCIÓN
       --------------------------------------------------------------- */

    // Lee lo que el usuario eligió la última vez que visitó la web.
    function leerGuardado() {
        // "try / catch" = "intenta esto y, si falla, no te rompas".
        // Puede fallar si el navegador bloquea el guardado (modo privado, etc.).
        try {
            const v = localStorage.getItem(CLAVE); // abre el cajón "tema"
            // Solo aceptamos "dark" o "light". Cualquier otra cosa se ignora.
            return v === 'dark' || v === 'light' ? v : null;
        } catch (e) { return null; } // si falla: "no hay nada guardado"
    }

    // Guarda la elección del usuario para que la recuerde en la próxima visita
    // y en las otras páginas de la web.
    function guardar(tema) {
        try { localStorage.setItem(CLAVE, tema); } catch (e) { /* modo privado: se ignora */ }
    }

    // Mira la etiqueta <html data-theme="..."> y dice si ahora mismo estamos
    // en "dark" o en "light".
    function temaActual() {
        return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
        // document.documentElement  → es la etiqueta <html>
        // .dataset.theme            → es el valor de su atributo data-theme
    }

    /* ---------------------------------------------------------------
       3) LA FUNCIÓN QUE CAMBIA EL TEMA
       --------------------------------------------------------------- */

    // tema   → "dark" o "light"
    // animar → true  = con efecto de fundido suave
    //          false = cambio instantáneo (lo usamos al cargar la página)
    function aplicar(tema, animar) {

        // "cambiar" es lo que realmente hace el trabajo:
        const cambiar = () => {
            // a) Pone la etiqueta en <html>: <html data-theme="dark">
            document.documentElement.dataset.theme = tema;
            // b) Grita a toda la página: "¡el tema ha cambiado!".
            //    Así los botones saben que tienen que actualizar su icono.
            window.dispatchEvent(new Event('tema-cambiado'));
        };

        // Si queremos animar, el navegador lo soporta y el usuario no pidió
        // "menos movimiento"... hacemos un fundido entre el antes y el después.
        if (animar && document.startViewTransition && !sinAnimacion.matches) {
            document.startViewTransition(cambiar);
        } else {
            // Si no, cambiamos directamente y ya.
            cambiar();
        }
    }

    /* ---------------------------------------------------------------
       4) AL CARGAR LA PÁGINA: ELEGIR EL TEMA INICIAL
       --------------------------------------------------------------- */

    // Orden de prioridad:
    //   1º lo que el usuario eligió con el botón (si existe)
    //   2º, si nunca ha elegido, lo que tenga su sistema (oscuro o claro)
    // Se ejecuta nada más leer este archivo, o sea, antes de pintar la web.
    aplicar(leerGuardado() || (sistemaOscuro.matches ? 'dark' : 'light'), false);

    // Si el usuario NUNCA ha pulsado el botón y cambia el modo de su móvil/PC
    // (por ejemplo, se pone oscuro automáticamente al anochecer), la web lo sigue.
    sistemaOscuro.addEventListener('change', e => {
        if (!leerGuardado()) aplicar(e.matches ? 'dark' : 'light', true);
    });

    /* ---------------------------------------------------------------
       5) EL ASPECTO DEL BOTÓN (CSS)
       Este CSS vive DENTRO del componente. Está en un texto (entre
       comillas invertidas ``) y se inserta más abajo. No afecta al resto
       de la web ni el resto de la web lo afecta a él.
       --------------------------------------------------------------- */
    const CSS = `
        /* El componente se comporta como una caja en línea */
        :host { display: inline-flex; }

        /* El botón: un círculo del tamaño --boton-tam (36px por defecto;
           el menú lo cambia a 32px en móvil). */
        button {
            position: relative;
            display: grid;
            place-items: center;          /* centra el icono */
            width: var(--boton-tam, 36px);
            height: var(--boton-tam, 36px);
            padding: 0;
            border: 0;                    /* sin borde gris del navegador */
            border-radius: 9999px;        /* círculo perfecto */
            background: transparent;
            /* Los colores vienen de variables (--nav-texto...) que define
               tema-oscuro.css. El segundo valor (#0369a1) es el color de
               respaldo para el modo claro. */
            color: var(--nav-texto, #0369a1);
            cursor: pointer;
            transition: background-color 0.2s ease, color 0.2s ease;
        }

        /* Al pasar el ratón: mismo azul que los enlaces del menú */
        button:hover { background: var(--nav-hover-bg, #0284c7); color: var(--nav-hover-texto, #ffffff); }

        /* Al navegar con el teclado (Tab), se ve un aro alrededor */
        button:focus-visible { outline: 3px solid rgba(99, 102, 241, 0.6); outline-offset: 2px; }

        /* Los dos iconos (sol y luna) están uno ENCIMA del otro (absolute)
           y se turnan: uno se ve y el otro se esconde. */
        svg {
            position: absolute;
            width: 18px;
            height: 18px;
            fill: none;
            stroke: currentColor;         /* dibuja las líneas con el color del texto */
            stroke-width: 2;
            stroke-linecap: round;
            stroke-linejoin: round;
            /* Al cambiar, el icono gira y se desvanece suavemente */
            transition: transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s ease;
        }

        /* MODO CLARO: se ve la luna (pulsar = ir a modo noche); el sol está escondido */
        .sol  { opacity: 0; transform: rotate(-90deg) scale(0.4); }

        /* MODO NOCHE (aria-pressed="true"): se ve el sol y se esconde la luna */
        button[aria-pressed="true"] .sol  { opacity: 1; transform: none; }
        button[aria-pressed="true"] .luna { opacity: 0; transform: rotate(90deg) scale(0.4); }

        /* Si el usuario pidió menos movimiento: sin animación en los iconos */
        @media (prefers-reduced-motion: reduce) { svg { transition: none; } }
    `;

    /* ---------------------------------------------------------------
       6) EL COMPONENTE: LA ETIQUETA <theme-toggle>
       --------------------------------------------------------------- */

    // "class ... extends HTMLElement" = "voy a inventar una etiqueta HTML nueva".
    class ThemeToggle extends HTMLElement {

        // El constructor se ejecuta UNA vez cuando se crea la etiqueta.
        constructor() {
            super(); // obligatorio: arranca todo lo básico de una etiqueta HTML
            // .bind(this) = "cuando llamen a esta función, que siga sabiendo
            // quién es 'this' (este botón)". Sin esto, 'this' se perdería
            // cuando el navegador llame a la función por su cuenta.
            this._sincronizar = this._sincronizar.bind(this);
        }

        // Se ejecuta automáticamente cuando la etiqueta aparece en la página.
        connectedCallback() {

            // Solo construimos el botón la primera vez (si ya tiene shadowRoot,
            // ya está construido; evita duplicarlo si la etiqueta se mueve).
            if (!this.shadowRoot) {

                // "Shadow DOM": una caja privada dentro de la etiqueta. Lo que
                // hay dentro (HTML y CSS) queda aislado del resto de la página.
                const root = this.attachShadow({ mode: 'open' });

                // Escribimos dentro el CSS de arriba + el HTML del botón.
                //   aria-label   → lo que lee en voz alta un lector de pantalla
                //   aria-pressed → "false" = apagado, "true" = encendido (modo noche)
                //   Los dos <svg> son los dibujos de la luna y del sol.
                root.innerHTML = `
                    <style>${CSS}</style>
                    <button type="button" aria-label="Modo noche" aria-pressed="false">
                        <svg class="luna" viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>
                        </svg>
                        <svg class="sol" viewBox="0 0 24 24" aria-hidden="true">
                            <circle cx="12" cy="12" r="4"/>
                            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>
                        </svg>
                    </button>`;

                // Guardamos el botón para usarlo luego.
                this._boton = root.querySelector('button');

                // CUANDO ALGUIEN PULSA EL BOTÓN:
                this._boton.addEventListener('click', () => {
                    // 1. Si estamos en oscuro → pasamos a claro; si no → a oscuro.
                    const nuevo = temaActual() === 'dark' ? 'light' : 'dark';
                    // 2. Lo guardamos para recordarlo en la próxima visita.
                    guardar(nuevo);
                    // 3. Lo aplicamos, esta vez CON animación.
                    aplicar(nuevo, true);
                });
            }

            // Nos "apuntamos" al aviso "tema-cambiado" (el que lanza aplicar()).
            // Así, si el tema cambia, el botón actualiza su estado.
            window.addEventListener('tema-cambiado', this._sincronizar);

            // Y lo actualizamos ya, para que nada más aparecer muestre lo correcto.
            this._sincronizar();
        }

        // Se ejecuta automáticamente cuando la etiqueta se quita de la página.
        disconnectedCallback() {
            // Nos "desapuntamos" del aviso (limpieza, buena costumbre).
            window.removeEventListener('tema-cambiado', this._sincronizar);
        }

        // Pone el botón al día con el tema actual.
        _sincronizar() {
            const oscuro = temaActual() === 'dark';
            // aria-pressed="true" hace que el CSS de arriba enseñe el sol.
            this._boton.setAttribute('aria-pressed', String(oscuro));
            // Texto que sale al dejar el ratón encima.
            this._boton.title = oscuro ? 'Cambiar a modo día' : 'Cambiar a modo noche';
        }
    }

    // ÚLTIMO PASO: le decimos al navegador "la etiqueta <theme-toggle>
    // significa esta clase". A partir de aquí, funciona en cualquier página.
    customElements.define('theme-toggle', ThemeToggle);
})();
