/* =====================================================================
   <classroom-button> · BOTÓN DE GOOGLE CLASSROOM
   =====================================================================

   ¿QUÉ ES ESTE ARCHIVO?
   Crea la etiqueta <classroom-button>. Dibuja un botón con un icono de
   pizarra y el texto "Classroom", que al pulsarlo abre Google Classroom
   en una pestaña nueva.

   USO:
       <classroom-button href="https://classroom.google.com/"></classroom-button>

   En tu web no la escribes a mano: la pone el menú (app-header.js), y
   el enlace real de TU clase se cambia allí (constante URL_CLASSROOM).

   En pantallas estrechas (≤ 560px) se oculta el texto y solo queda el
   icono, para que quepa en el móvil.
   ===================================================================== */

// Caja cerrada: lo de dentro no se mezcla con otros scripts.
(function () {
    'use strict';

    /* ---------------------------------------------------------------
       1) EL ASPECTO DEL BOTÓN (CSS aislado dentro del componente)
       --------------------------------------------------------------- */
    const CSS = `
        /* La etiqueta se comporta como una caja en línea */
        :host { display: inline-flex; }

        /* El botón en sí es un enlace <a> con forma de píldora */
        a {
            display: inline-flex;
            align-items: center;          /* icono y texto alineados en vertical */
            gap: 8px;                     /* separación entre icono y texto */
            height: var(--boton-tam, 36px);   /* misma altura que el botón de la luna */
            padding: 0 14px 0 12px;
            border-radius: 9999px;        /* bordes totalmente redondos */
            /* Los colores vienen de variables que define tema-oscuro.css;
               el segundo valor es el de respaldo (modo claro). */
            color: var(--nav-texto, #0369a1);
            font: inherit;                /* usa la misma letra que el resto de la web */
            font-size: 14px;
            font-weight: 600;
            text-decoration: none;        /* sin subrayado */
            transition: background-color 0.2s ease, color 0.2s ease;
        }

        /* Al pasar el ratón: mismo azul que los enlaces del menú */
        a:hover { background: var(--nav-hover-bg, #0284c7); color: var(--nav-hover-texto, #ffffff); }

        /* Al navegar con el teclado (Tab) se ve un aro alrededor */
        a:focus-visible { outline: 3px solid rgba(99, 102, 241, 0.6); outline-offset: 2px; }

        /* El icono dibujado con líneas del color del texto */
        svg {
            width: 18px;
            height: 18px;
            flex-shrink: 0;               /* que nunca se aplaste */
            fill: none;
            stroke: currentColor;
            stroke-width: 2;
            stroke-linecap: round;
            stroke-linejoin: round;
        }

        /* Pantallas medianas: letra un poco más pequeña */
        @media (max-width: 850px) { a { font-size: 13px; } }

        /* Pantallas pequeñas (móvil): solo el icono, en un círculo */
        @media (max-width: 560px) {
            a { width: var(--boton-tam, 36px); padding: 0; justify-content: center; }
            span { display: none; }       /* esconde la palabra "Classroom" */
        }
    `;

    /* ---------------------------------------------------------------
       2) EL COMPONENTE: LA ETIQUETA <classroom-button>
       --------------------------------------------------------------- */

    // "extends HTMLElement" = "voy a inventar una etiqueta HTML nueva".
    class ClassroomButton extends HTMLElement {

        // Lista de atributos de la etiqueta que queremos "vigilar".
        // Aquí vigilamos "href". Si alguien lo cambia, nos enteramos.
        static get observedAttributes() { return ['href']; }

        // Se ejecuta automáticamente cuando la etiqueta aparece en la página.
        connectedCallback() {

            // Solo construimos el botón la primera vez (evita duplicarlo).
            if (!this.shadowRoot) {

                // "Shadow DOM": caja privada dentro de la etiqueta. Su HTML y
                // CSS quedan aislados del resto de tu web (así tu regla global
                // "a { display:block; width:100% }" no lo rompe).
                this.attachShadow({ mode: 'open' }).innerHTML = `
                    <style>${CSS}</style>

                    <!-- target="_blank"  → se abre en una pestaña nueva
                         rel="noopener noreferrer" → seguridad: la pestaña nueva
                           no puede controlar ni espiar a tu web
                         title      → texto al dejar el ratón encima
                         aria-label → lo que lee en voz alta un lector de pantalla -->
                    <a target="_blank" rel="noopener noreferrer"
                       title="Abrir Google Classroom"
                       aria-label="Abrir Google Classroom (se abre en otra pestaña)">

                        <!-- Icono: una pizarra con una persona y un soporte.
                             aria-hidden="true" = "los lectores de pantalla
                             lo ignoran" (ya leen el texto de al lado). -->
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <rect x="3" y="4" width="18" height="13" rx="2.5"/>
                            <circle cx="12" cy="9.3" r="1.8"/>
                            <path d="M8.7 14c.6-1.6 1.8-2.3 3.3-2.3s2.7.7 3.3 2.3"/>
                            <path d="M8 21h8M12 17v4"/>
                        </svg>

                        <!-- El texto visible (se esconde en móvil) -->
                        <span>Classroom</span>
                    </a>`;
            }

            // Ponemos el enlace (href) en el <a> de dentro.
            this._actualizar();
        }

        // El navegador llama a esto SOLO cuando cambia un atributo de la
        // lista de arriba (el "href"). Así, si cambias el href desde fuera,
        // el botón se entera y se actualiza solo.
        attributeChangedCallback() { this._actualizar(); }

        // Copia el href de la etiqueta <classroom-button> al <a> de dentro.
        _actualizar() {
            // Si el botón aún no está construido, no hacemos nada.
            if (!this.shadowRoot) return;
            const enlace = this.shadowRoot.querySelector('a');
            // Si no nos dieron href, usamos la portada de Classroom por defecto.
            enlace.href = this.getAttribute('href') || 'https://classroom.google.com/';
        }
    }

    // ÚLTIMO PASO: le decimos al navegador "la etiqueta <classroom-button>
    // significa esta clase". A partir de aquí funciona en cualquier página.
    customElements.define('classroom-button', ClassroomButton);
})();
