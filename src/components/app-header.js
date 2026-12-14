/* =====================================================================
   <app-header> · EL MENÚ DE NAVEGACIÓN (con los botones dentro)
   =====================================================================

   ¿QUÉ ES ESTE ARCHIVO?
   Crea la etiqueta <app-header>. Dibuja el menú de arriba de tu web:
       [ Horario | Asignatura/Siglas | Calendario Exámenes ]  [ Classroom | 🌙 ]
   y por dentro usa los otros dos componentes:
       <classroom-button>  (classroom-button.js)
       <theme-toggle>      (theme-toggle.js)

   USO (igual en las tres páginas, sin tocar rutas):
       <app-header></app-header>

   ¿QUÉ VENTAJA TIENE?
   - El menú está escrito UNA sola vez, aquí. Si quieres añadir una
     página nueva o cambiar un nombre, lo cambias en este archivo y se
     actualizan TODAS las páginas a la vez.
   - Calcula las rutas él solo (da igual si estás en index.html o en src/).
   - Marca solo la página en la que estás.

   IMPORTANTE: en el <head> de cada página tienen que estar cargados los
   tres archivos (theme-toggle.js, classroom-button.js y este).
   ===================================================================== */

// Caja cerrada: lo de dentro no se mezcla con otros scripts.
(function () {
    'use strict';

    /* ---------------------------------------------------------------
       1) COSAS QUE PUEDES CAMBIAR TÚ
       --------------------------------------------------------------- */

    // ▼ Cambia esto por el enlace de TU clase de Classroom
    //   (ej.: 'https://classroom.google.com/c/XXXXXXXXXXXX')
    //   Lo sacas abriendo tu clase en Classroom y copiando la URL de arriba.
    const URL_CLASSROOM = 'https://classroom.google.com/';

    // ▼ Las páginas del menú. Cada una tiene:
    //     texto → lo que se lee en el menú
    //     ruta  → dónde está el archivo, contando desde la carpeta principal
    //             del proyecto (la que contiene index.html)
    // Para añadir una página nueva: copia una línea y cambia los dos valores.
    const ENLACES = [
        { texto: 'Horario',             ruta: 'index.html' },
        { texto: 'Asignatura/Siglas',   ruta: 'src/asignaturas.html' },
        { texto: 'Calendario Exámenes', ruta: 'src/examenes.html' }
    ];

    /* ---------------------------------------------------------------
       2) CALCULAR DÓNDE ESTÁ LA CARPETA PRINCIPAL DEL PROYECTO
       Problema: desde index.html el enlace a exámenes es "src/examenes.html",
       pero desde dentro de src/ sería "examenes.html" a secas. Para no
       escribir rutas distintas en cada página, el menú calcula siempre
       desde la misma referencia: la carpeta principal.
       --------------------------------------------------------------- */

    // "document.currentScript" = "este mismo archivo .js que se está leyendo ahora".
    // (Si por lo que sea no existe, lo buscamos por su nombre.)
    const script = document.currentScript || document.querySelector('script[src*="app-header.js"]');

    // Este archivo está en  <principal>/src/components/app-header.js
    // "../../" significa "sube dos carpetas": components → src → principal.
    // Resultado: RAIZ = la carpeta principal del proyecto.
    const RAIZ = new URL('../../', script.src);

    /* ---------------------------------------------------------------
       3) FUNCIÓN PARA COMPARAR RUTAS ("¿estoy en esta página?")
       --------------------------------------------------------------- */

    // Limpia una ruta para poder compararla sin problemas. Por ejemplo,
    // todas estas se consideran "la misma página":
    //     /proyecto/src/examenes.html
    //     /proyecto/src/examenes
    // y "/proyecto/" e "/proyecto/index.html" también son la misma.
    const limpiar = ruta => decodeURIComponent(ruta)   // arregla %20, %C3%A9, etc.
        .replace(/index\.html$/, '')                   // quita "index.html" del final
        .replace(/\.html$/, '')                        // quita ".html" del final
        .replace(/\/$/, '');                           // quita la "/" final

    /* ---------------------------------------------------------------
       4) EL ASPECTO DEL MENÚ (CSS aislado dentro del componente)
       --------------------------------------------------------------- */
    const CSS = `
        /* La etiqueta ocupa todo el ancho y deja un hueco debajo (24px) */
        :host { display: block; margin: 0 0 24px; }

        /* La barra: pone el menú y los botones en fila, centrados.
           Si no caben en una línea (móvil), los botones bajan a la línea de abajo. */
        .barra {
            display: flex;
            flex-wrap: wrap;
            align-items: center;
            justify-content: center;
            gap: 8px;
        }

        /* Aspecto "píldora" (cápsula azul) que comparten el menú y los botones.
           Los colores vienen de variables (--nav-bg, etc.) que define
           tema-oscuro.css para el modo noche; el segundo valor de cada
           var(...) es el color por defecto del modo claro. */
        .pill {
            max-width: 100%;
            padding: 4px;
            border-radius: 9999px;
            background: var(--nav-bg, rgba(186, 230, 253, 0.85));
            border: 1px solid var(--nav-borde, rgba(255, 255, 255, 0.6));
            box-shadow: 0 4px 14px rgba(15, 23, 42, 0.10),
                        inset 0 1px 0 var(--nav-brillo, rgba(255, 255, 255, 0.7));
        }

        /* La lista de enlaces: sin puntitos, en fila */
        ul { list-style: none; margin: 0; padding: 0; display: flex; gap: 4px; }
        li { border-radius: 9999px; font-size: 14px; font-weight: 600; }

        /* Cada enlace del menú */
        a {
            display: block;
            padding: 8px 18px;
            border-radius: 9999px;
            color: var(--nav-texto, #0369a1);
            text-decoration: none;
            transition: background-color 0.2s ease, color 0.2s ease;
        }

        /* Al pasar el ratón: se pone azul fuerte con letra blanca */
        a:hover { background: var(--nav-hover-bg, #0284c7); color: var(--nav-hover-texto, #ffffff); }

        /* La página en la que estás ahora: fondo suave para distinguirla */
        a[aria-current="page"] { background: var(--nav-activo-bg, rgba(255, 255, 255, 0.55)); }
        a[aria-current="page"]:hover { background: var(--nav-hover-bg, #0284c7); }

        /* Al navegar con el teclado (Tab) se ve un aro alrededor */
        a:focus-visible { outline: 3px solid rgba(99, 102, 241, 0.6); outline-offset: 2px; }

        /* La cápsula de los botones: Classroom y la luna, uno al lado del otro */
        .acciones { display: flex; align-items: center; gap: 2px; }

        /* MÓVIL (pantallas de 850px o menos): todo más pequeño y compacto,
           con los mismos tamaños que tenía tu menú original. */
        @media (max-width: 850px) {
            :host { margin-bottom: 18px; }
            ul { flex-wrap: wrap; justify-content: center; }
            li { font-size: clamp(10px, 2.85vw, 13px); }
            a { padding: 6px clamp(6px, 2.4vw, 14px); font-size: inherit; }
            /* Los botones de dentro leen esta variable y se hacen de 32px */
            .acciones { --boton-tam: 32px; }
        }
    `;

    /* ---------------------------------------------------------------
       5) EL COMPONENTE: LA ETIQUETA <app-header>
       --------------------------------------------------------------- */

    // "extends HTMLElement" = "voy a inventar una etiqueta HTML nueva".
    class AppHeader extends HTMLElement {

        // Se ejecuta automáticamente cuando la etiqueta aparece en la página.
        connectedCallback() {

            // Si ya está construido, no lo repetimos.
            if (this.shadowRoot) return;

            // a) ¿En qué página estamos ahora mismo? (ruta limpia)
            const actual = limpiar(location.pathname);

            // b) Construimos los enlaces del menú, uno por cada elemento de ENLACES.
            //    ".map" recorre la lista y devuelve un trozo de HTML por cada uno;
            //    ".join('')" los pega todos en un solo texto.
            const items = ENLACES.map(({ texto, ruta }) => {

                // Dirección completa del enlace = carpeta principal + ruta.
                // (Aquí está el truco: no importa desde qué página se ejecute.)
                const url = new URL(ruta, RAIZ);

                // ¿Este enlace apunta a la página en la que estamos?
                const esActual = limpiar(url.pathname) === actual;

                // Si es la página actual, le añadimos aria-current="page"
                // (el CSS de arriba lo pinta distinto y los lectores de pantalla
                // lo anuncian como "página actual").
                return `<li><a href="${url.href}"${esActual ? ' aria-current="page"' : ''}>${texto}</a></li>`;
            }).join('');

            // c) "Shadow DOM": caja privada dentro de la etiqueta. Su HTML y CSS
            //    quedan aislados del resto de tu web (así reglas tuyas como
            //    "a { display:block; width:100% }" no rompen el menú).
            const root = this.attachShadow({ mode: 'open' });

            // d) Escribimos dentro: el CSS + la estructura del menú.
            //    - <nav>  → la cápsula con los 3 enlaces
            //    - <div class="pill acciones"> → la cápsula con Classroom y la luna
            //      (aquí es donde se usan los otros dos componentes)
            root.innerHTML = `
                <style>${CSS}</style>
                <header class="barra">
                    <nav class="pill" aria-label="Navegación principal">
                        <ul>${items}</ul>
                    </nav>
                    <div class="pill acciones">
                        <classroom-button></classroom-button>
                        <theme-toggle></theme-toggle>
                    </div>
                </header>`;

            // e) Le damos al botón de Classroom el enlace de tu clase.
            //    Prioridad: si en la página escribes
            //        <app-header classroom-url="https://...">
            //    se usa ese; si no, el URL_CLASSROOM de arriba.
            root.querySelector('classroom-button')
                .setAttribute('href', this.getAttribute('classroom-url') || URL_CLASSROOM);
        }
    }

    // ÚLTIMO PASO: le decimos al navegador "la etiqueta <app-header>
    // significa esta clase". A partir de aquí funciona en cualquier página.
    customElements.define('app-header', AppHeader);
})();
