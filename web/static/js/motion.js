/* =====================================================================
   MONTANA — PREMIUM MOTION LAYER
   ---------------------------------------------------------------------
   Capa de animaciones y microinteracciones de nivel agencia.
   NO altera colores, tipografías, contenido ni estructura.
   Solo eleva la experiencia visual.

   Dependencias (cargadas por CDN antes de este archivo):
     - GSAP 3            (window.gsap)
     - ScrollTrigger     (window.ScrollTrigger)
     - Lenis             (window.Lenis)

   Módulos:
     1. Smooth Scroll (Lenis + inercia)
     2. Cursor personalizado (easing + magnético)
     3. Microinteracciones magnéticas
     4. Reveals por sección (GSAP + ScrollTrigger)
     5. Ripple elegante en botones
     6. Entrada cinematográfica (navbar / hero)

   Todo respeta prefers-reduced-motion y se desactiva en táctil
   cuando corresponde para mantener 60 FPS y buen rendimiento.
===================================================================== */

(function () {
    "use strict";

    /* ---------- Feature detection ---------- */
    const REDUCE_MOTION = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const FINE_POINTER = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const HAS_GSAP = typeof window.gsap !== "undefined";
    const HAS_ST = HAS_GSAP && typeof window.ScrollTrigger !== "undefined";
    const HAS_LENIS = typeof window.Lenis !== "undefined";

    if (HAS_ST) gsap.registerPlugin(ScrollTrigger);

    /* =================================================================
       1. SMOOTH SCROLL (Lenis)
       Scroll con inercia y easing. Se sincroniza con ScrollTrigger.
    ================================================================= */
    let lenis = null;

    function initSmoothScroll() {
        if (REDUCE_MOTION || !HAS_LENIS) return;

        lenis = new Lenis({
            duration: 1.15,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // easeOutExpo
            smoothWheel: true,
            wheelMultiplier: 1,
            touchMultiplier: 1.6,
        });

        if (HAS_ST) {
            // Conducir Lenis con el ticker de GSAP para perfecta sincronía
            lenis.on("scroll", ScrollTrigger.update);
            gsap.ticker.add((time) => lenis.raf(time * 1000));
            gsap.ticker.lagSmoothing(0);
        } else {
            const raf = (time) => {
                lenis.raf(time);
                requestAnimationFrame(raf);
            };
            requestAnimationFrame(raf);
        }

        window.__lenis = lenis;
    }

    /* Navegación por anclas con scroll suave */
    function initAnchorScroll() {
        document.querySelectorAll('a[href*="#"]').forEach((link) => {
            link.addEventListener("click", (e) => {
                const url = link.getAttribute("href");
                const hashIndex = url.indexOf("#");
                if (hashIndex === -1) return;

                const hash = url.slice(hashIndex);
                if (hash.length < 2) return;

                // Solo interceptar si el destino existe en esta página
                const samePage =
                    url.startsWith("#") ||
                    url.slice(0, hashIndex) === "" ||
                    url.slice(0, hashIndex) === window.location.pathname ||
                    url.slice(0, hashIndex) === "/";

                const target = document.querySelector(hash);
                if (!samePage || !target) return;

                e.preventDefault();

                if (lenis) {
                    lenis.scrollTo(target, { offset: -70, duration: 1.3 });
                } else {
                    target.scrollIntoView({ behavior: "smooth" });
                }
            });
        });
    }

    /* =================================================================
       2. CURSOR PERSONALIZADO
       Punto + anillo que sigue el mouse con easing. Crece sobre
       elementos interactivos e imágenes. Solo en punteros finos.
    ================================================================= */
    function initCursor() {
        if (!FINE_POINTER || REDUCE_MOTION || !HAS_GSAP) return;

        document.documentElement.classList.add("mt-cursor-on");

        const ring = document.createElement("div");
        ring.className = "mt-cursor mt-cursor-ring";
        const dot = document.createElement("div");
        dot.className = "mt-cursor mt-cursor-dot";
        document.body.appendChild(ring);
        document.body.appendChild(dot);

        // quickTo => movimiento fluido con GPU
        const ringX = gsap.quickTo(ring, "x", { duration: 0.55, ease: "power3.out" });
        const ringY = gsap.quickTo(ring, "y", { duration: 0.55, ease: "power3.out" });
        const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
        const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });

        window.addEventListener(
            "mousemove",
            (e) => {
                ringX(e.clientX);
                ringY(e.clientY);
                dotX(e.clientX);
                dotY(e.clientY);
            },
            { passive: true }
        );

        // Estado "hover" sobre elementos interactivos
        const interactive =
            'a, button, [role="button"], input, textarea, select, .portfolio-card, .service-card, .brand-item, img';

        document.querySelectorAll(interactive).forEach((el) => {
            el.addEventListener("mouseenter", () => ring.classList.add("is-hover"));
            el.addEventListener("mouseleave", () => ring.classList.remove("is-hover"));
        });

        // Ocultar al salir de la ventana
        document.addEventListener("mouseleave", () => gsap.to([ring, dot], { opacity: 0, duration: 0.3 }));
        document.addEventListener("mouseenter", () => gsap.to([ring, dot], { opacity: 1, duration: 0.3 }));
    }

    /* =================================================================
       3. MICROINTERACCIONES MAGNÉTICAS
       El elemento se atrae ligeramente hacia el cursor. Sutil.
    ================================================================= */
    function initMagnetic() {
        if (!FINE_POINTER || REDUCE_MOTION || !HAS_GSAP) return;

        const selectors = [
            ".portfolio-btn a",
            ".contact-form button",
            ".social-icons a",
            ".btn-back",
            "#menuBtn",
            "nav .logo-recortado",
        ];

        document.querySelectorAll(selectors.join(",")).forEach((el) => {
            const strength = 0.35;
            const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
            const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });

            el.addEventListener("mousemove", (e) => {
                const r = el.getBoundingClientRect();
                const relX = e.clientX - (r.left + r.width / 2);
                const relY = e.clientY - (r.top + r.height / 2);
                xTo(relX * strength);
                yTo(relY * strength);
            });

            el.addEventListener("mouseleave", () => {
                xTo(0);
                yTo(0);
            });
        });
    }

    /* =================================================================
       4. REVEALS POR SECCIÓN (GSAP + ScrollTrigger)
       Cada sección aparece de forma distinta para que se sienta vivo
       sin ser repetitivo. Las secciones con reveals propios (cards,
       about, contacto) conservan su lógica; aquí añadimos las que no
       tenían movimiento: encabezados, banner CTA y footer.
    ================================================================= */

    /* Mask reveal: el título sube desde detrás de una máscara.
       Envuelve el elemento y anima yPercent para preservar el
       degradado dorado del branding (no divide el texto). */
    function maskReveal(el, delay) {
        if (!el || el.dataset.masked) return;
        el.dataset.masked = "1";

        const wrap = document.createElement("span");
        wrap.className = "mt-mask";
        el.parentNode.insertBefore(wrap, el);
        wrap.appendChild(el);

        gsap.set(el, { yPercent: 115 });
        gsap.to(el, {
            yPercent: 0,
            duration: 1.1,
            ease: "power4.out",
            delay: delay || 0,
            scrollTrigger: { trigger: wrap, start: "top 88%" },
        });
    }

    function initReveals() {
        if (REDUCE_MOTION || !HAS_ST) return;

        /* --- Encabezados de sección: label + título (mask) + texto --- */
        document
            .querySelectorAll(".portfolio-header, .services-header, .brands-header")
            .forEach((header) => {
                const label = header.querySelector("span");
                const title = header.querySelector("h2");
                const desc = header.querySelector("p");
                const line = header.querySelector(".line");

                if (label) {
                    gsap.from(label, {
                        y: 24,
                        opacity: 0,
                        duration: 0.8,
                        ease: "power3.out",
                        scrollTrigger: { trigger: header, start: "top 85%" },
                    });
                }

                if (title) maskReveal(title, 0.08);

                if (desc) {
                    gsap.from(desc, {
                        y: 20,
                        opacity: 0,
                        duration: 0.9,
                        delay: 0.25,
                        ease: "power3.out",
                        scrollTrigger: { trigger: header, start: "top 85%" },
                    });
                }

                if (line) {
                    gsap.from(line, {
                        scaleX: 0,
                        transformOrigin: "center",
                        duration: 1,
                        delay: 0.3,
                        ease: "power3.out",
                        scrollTrigger: { trigger: header, start: "top 85%" },
                    });
                }
            });

        /* --- Banner CTA: parallax de imagen + mask del título --- */
        const banner = document.querySelector(".hero-banner");
        if (banner) {
            const img = banner.querySelector(".hero-image");
            const title = banner.querySelector(".hero-content h2");

            if (img) {
                gsap.fromTo(
                    img,
                    { yPercent: -12, scale: 1.12 },
                    {
                        yPercent: 12,
                        scale: 1.12,
                        ease: "none",
                        scrollTrigger: {
                            trigger: banner,
                            start: "top bottom",
                            end: "bottom top",
                            scrub: true,
                        },
                    }
                );
            }

            if (title) maskReveal(title, 0);
        }

        /* --- Footer: fade minimalista --- */
        const footer = document.querySelector(".footer");
        if (footer) {
            gsap.from(footer.children, {
                y: 30,
                opacity: 0,
                duration: 1,
                stagger: 0.12,
                ease: "power3.out",
                scrollTrigger: { trigger: footer, start: "top 92%" },
            });
        }

        /* --- Página portafolio completa: título de cabecera --- */
        const pageTitle = document.querySelector(".portfolio-page .portfolio-header h2");
        if (pageTitle && !pageTitle.dataset.masked) maskReveal(pageTitle, 0.05);
    }

    /* =================================================================
       5. RIPPLE ELEGANTE EN BOTONES
       Onda sutil desde el punto de clic. Puro transform/opacity.
    ================================================================= */
    function initRipple() {
        if (REDUCE_MOTION) return;

        const targets = document.querySelectorAll(
            '.contact-form button, .portfolio-btn a, .btn-back, .service-card'
        );

        targets.forEach((el) => {
            const styles = getComputedStyle(el);
            if (styles.position === "static") el.style.position = "relative";
            el.style.overflow = "hidden";

            el.addEventListener("click", (e) => {
                const r = el.getBoundingClientRect();
                const size = Math.max(r.width, r.height);
                const ripple = document.createElement("span");
                ripple.className = "mt-ripple";
                ripple.style.width = ripple.style.height = size + "px";
                ripple.style.left = e.clientX - r.left - size / 2 + "px";
                ripple.style.top = e.clientY - r.top - size / 2 + "px";
                el.appendChild(ripple);
                setTimeout(() => ripple.remove(), 650);
            });
        });
    }

    /* =================================================================
       6. ENTRADA CINEMATOGRÁFICA
       Al cargar, la navbar y el logo entran con suavidad.
    ================================================================= */
    function initIntro() {
        if (REDUCE_MOTION || !HAS_GSAP) return;

        const nav = document.querySelector("nav");
        if (nav) {
            gsap.from(nav, {
                y: -24,
                opacity: 0,
                duration: 1,
                delay: 0.15,
                ease: "power3.out",
            });
        }
    }

    /* =================================================================
       INIT
    ================================================================= */
    function init() {
        initSmoothScroll();
        initAnchorScroll();
        initCursor();
        initMagnetic();
        initReveals();
        initRipple();
        initIntro();

        // Recalcular posiciones cuando todo (imágenes/videos) cargue
        if (HAS_ST) {
            window.addEventListener("load", () => ScrollTrigger.refresh());
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
