document.addEventListener("DOMContentLoaded", () => {
    // 1. Intersection Observer for Animations
    const observerOptions = {
        root: null,
        rootMargin: "0px",
        threshold: 0.12,
    };

    const animateObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");

                // 2. Trigger Counter Animation if it's a stat card
                if (entry.target.classList.contains("stat-card")) {
                    const numberEl = entry.target.querySelector(".stat-number");
                    if (numberEl && !numberEl.classList.contains("counted")) {
                        animateCounter(numberEl);
                    }
                }

                // Optional: Stop observing after animation
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll("[data-animate]").forEach((el) => {
        animateObserver.observe(el);
    });

    // Counter Animation Logic
    function animateCounter(el) {
        el.classList.add("counted");
        const target = parseFloat(el.getAttribute("data-target"));
        const prefix = el.getAttribute("data-prefix") || "";
        const suffix = el.getAttribute("data-suffix") || "";
        const duration = 2000; // 2s
        const startTime = performance.now();
        const isDecimal = target % 1 !== 0;

        function updateCounter(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out easing function
            const easeOutProgress = 1 - Math.pow(1 - progress, 3);

            let currentVal = easeOutProgress * target;

            if (isDecimal) {
                currentVal = currentVal.toFixed(1);
            } else {
                currentVal = Math.floor(currentVal);
            }

            el.textContent = `${prefix}${currentVal}${suffix}`;

            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            } else {
                el.textContent = `${prefix}${target}${suffix}`;
            }
        }

        requestAnimationFrame(updateCounter);
    }

    // 3. Navbar Scrolled State, Scroll Spy & Scroll-to-Top Button
    const navbar = document.getElementById("navbar");
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    const sections = document.querySelectorAll("section[id]");
    const navLinksList = document.querySelectorAll(".nav-links a");

    window.addEventListener("scroll", () => {
        if (window.scrollY > 80) {
            navbar.classList.add("scrolled");
        } else {
            navbar.classList.remove("scrolled");
        }

        // Scroll Spy
        let current = "";
        sections.forEach((section) => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (scrollY >= sectionTop - sectionHeight / 3) {
                current = section.getAttribute("id");
            }
        });

        navLinksList.forEach((link) => {
            link.removeAttribute("aria-current");
            if (link.getAttribute("href") === `#${current}`) {
                link.setAttribute("aria-current", "page");
            }
        });

        // Show scroll-to-top button after hero section (~100vh)
        if (window.scrollY > window.innerHeight * 0.8) {
            scrollTopBtn.classList.add("visible");
        } else {
            scrollTopBtn.classList.remove("visible");
        }
    });

    scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth",
        });
    });

    // 4. Calculator Logic
    const turnosSlider = document.getElementById("turnos-slider");
    const horasSlider = document.getElementById("horas-slider");
    const turnosLabel = document.getElementById("turnos-label");
    const horasLabel = document.getElementById("horas-label");

    const outTiempo = document.getElementById("out-tiempo");
    const outCosto = document.getElementById("out-costo");
    const outFacturacion = document.getElementById("out-facturacion");

    function updateCalculator() {
        const turnos = parseInt(turnosSlider.value);
        const horas = parseInt(horasSlider.value);

        // Update Aria
        turnosSlider.setAttribute("aria-valuenow", turnos);
        horasSlider.setAttribute("aria-valuenow", horas);

        // Update Labels
        turnosLabel.textContent = `${turnos} turnos/mes`;
        horasLabel.textContent = `${horas} hs/semana`;

        // Calculate
        // Tiempo recuperado: (hs_semana * 0.65 * 52)
        const tiempo = Math.round(horas * 0.65 * 52);

        // Costo actual del desorden: (hs_semana * 52 * 2800)
        const costo = horas * 52 * 2800;

        // Facturación potencial: (turnos * 12 * 8500 * 0.12)
        const facturacion = turnos * 12 * 8500 * 0.12;

        // Format numbers to Millions if >= 1,000,000
        function formatMoney(val) {
            if (val >= 1000000) {
                return (val / 1000000).toFixed(1) + "M";
            } else if (val >= 1000) {
                return (val / 1000).toFixed(1) + "k";
            }
            return val;
        }

        // Simple counter animation for outputs
        animateValue(
            outTiempo,
            parseInt(outTiempo.innerText) || 0,
            tiempo,
            500,
            "",
            " hs/año",
        );
        animateValue(outCosto, 0, costo, 500, "$", " ARS/año", formatMoney);
        animateValue(
            outFacturacion,
            0,
            facturacion,
            500,
            "$",
            " ARS/año",
            formatMoney,
        );
    }

    function animateValue(
        obj,
        start,
        end,
        duration,
        prefix = "",
        suffix = "",
        formatFn = null,
    ) {
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            let currentVal = Math.floor(progress * (end - start) + start);

            let displayVal = formatFn ? formatFn(currentVal) : currentVal;
            obj.innerHTML = `${prefix}${displayVal}${suffix}`;

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                let finalVal = formatFn ? formatFn(end) : end;
                obj.innerHTML = `${prefix}${finalVal}${suffix}`;
            }
        };
        window.requestAnimationFrame(step);
    }

    turnosSlider.addEventListener("input", updateCalculator);
    horasSlider.addEventListener("input", updateCalculator);
    // Initial calc
    updateCalculator();

    // 5. Mobile Menu Toggle
    const menuToggle = document.getElementById("menuToggle");
    const mobilePanel = document.getElementById("mobilePanel");
    const mobileLinks = document.querySelectorAll(".mobile-link");

    menuToggle.addEventListener("click", () => {
        const isOpen = mobilePanel.classList.contains("open");
        mobilePanel.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", !isOpen);
    });

    mobileLinks.forEach((link) => {
        link.addEventListener("click", () => {
            mobilePanel.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
        });
    });

    // 6. Smooth Scroll for Anchor Links (fallback for browsers without CSS scroll-behavior)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", function (e) {
            const targetId = this.getAttribute("href");
            if (targetId === "#") return;

            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                targetEl.scrollIntoView({
                    behavior: "smooth",
                });
            }
        });
    });

    // 7. Form Submit Logic
    const contactForm = document.getElementById("contactForm");
    const formSuccess = document.getElementById("formSuccess");
    const btnSubmit = contactForm.querySelector(".btn-submit");

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        // Custom validation
        let isValid = true;
        contactForm.querySelectorAll(".form-error").forEach((el) => el.remove());

        contactForm.querySelectorAll("[required]").forEach((input) => {
            if (
                !input.value.trim() ||
                (input.type === "checkbox" && !input.checked)
            ) {
                isValid = false;
                const error = document.createElement("div");
                error.className = "form-error";
                error.setAttribute("role", "alert");
                error.textContent = "Este campo es requerido";
                // Append error under the input
                if (input.type === "checkbox") {
                    input.parentElement.appendChild(error);
                } else {
                    input.parentElement.appendChild(error);
                }
            }
        });

        if (!isValid) return;

        // Simulate network request
        const originalText = btnSubmit.textContent;
        // Apply loading state
        btnSubmit.innerHTML =
            '<span style="display:inline-block; animation: spin 1s linear infinite; margin-right: 8px;">⭮</span>Enviando...';
        btnSubmit.disabled = true;

        setTimeout(() => {
            btnSubmit.textContent = originalText;
            btnSubmit.disabled = false;
            contactForm.reset();
            formSuccess.style.display = "block";

            setTimeout(() => {
                formSuccess.style.display = "none";
            }, 5000);
        }, 1500);
    });
});
