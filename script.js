
// ========================================
// 1. MOBILE NAVIGATION
// ========================================

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

function closeMenu() {
    if (!menuToggle || !navLinks) return;

    navLinks.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.innerHTML =
        '<i class="fa-solid fa-bars"></i>';
}

if (menuToggle && navLinks) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navLinks.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.innerHTML = isOpen
            ? '<i class="fa-solid fa-xmark"></i>'
            : '<i class="fa-solid fa-bars"></i>';
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });
}


// ========================================
// 2. ACTIVE NAVIGATION
// ========================================

const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-links a").forEach(link => {

    const isActive = link.getAttribute("href") === currentPage;

    link.classList.toggle("active", isActive);

    if (isActive) {
        link.setAttribute("aria-current", "page");
    } else {
        link.removeAttribute("aria-current");
    }

});


// ========================================
// 3. SCROLL REVEAL ANIMATION
// ========================================

const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;

if ("IntersectionObserver" in window && !reduceMotion) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("fade-in");
                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.15
    });

    document.querySelectorAll(
        ".service-card, .step-card, .cta-box"
    ).forEach(element => {
        observer.observe(element);
    });

}


// ========================================
// 4. AUTOMATIC COPYRIGHT YEAR
// ========================================

const footerText = document.querySelector(".footer-bottom p");

if (footerText) {

    footerText.textContent = footerText.textContent.replace(
        /\b20\d{2}\b/,
        new Date().getFullYear()
    );

}


// ========================================
// 5. DEVELOPMENT MESSAGE
// ========================================

console.log("StudySupport website loaded successfully.");


// ========================================
// PORTFOLIO CATEGORY FILTER
// ========================================

const filterButtons = document.querySelectorAll(".filter-btn");
const sampleCards = document.querySelectorAll(".sample-card");

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
            btn.setAttribute("aria-pressed", "false");
        });

        button.classList.add("active");
        button.setAttribute("aria-pressed", "true");

        const filter = button.dataset.filter;

        sampleCards.forEach(card => {

            card.hidden = !(
                filter === "all" ||
                card.dataset.category === filter
            );

        });

    });

});


// ========================================
// SAMPLE IMAGE PREVIEW
// ========================================

const imageModal = document.getElementById("image-modal");
const modalImage = document.getElementById("modal-image");
const modalCaption = document.getElementById("modal-caption");
const modalClose = document.getElementById("modal-close");

const sampleImages = document.querySelectorAll(".sample-image");

if (imageModal && modalImage && modalCaption && modalClose) {

    sampleImages.forEach(button => {

        button.addEventListener("click", () => {

            const image = button.querySelector("img");

            if (!image) return;

            modalImage.src = image.src;
            modalImage.alt = image.alt;
            modalCaption.textContent = image.alt;

            imageModal.showModal();
            document.body.classList.add("modal-open");

        });

    });

    modalClose.addEventListener("click", () => {

        imageModal.close();

    });

    imageModal.addEventListener("click", event => {

        if (event.target === imageModal) {
            imageModal.close();
        }

    });

    imageModal.addEventListener("close", () => {

        document.body.classList.remove("modal-open");

    });

}
