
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



// ========================================
// AUTOMATIC ORDER PRICE CALCULATOR
// ========================================

const orderServices = {
    handwritten: {
        name: "Handwritten Notes",
        rate: 15,
        unit: "page"
    },

    typing: {
        name: "Document Typing",
        rate: 10,
        unit: "page"
    },

    ppt: {
        name: "PPT Design",
        rate: 25,
        unit: "slide"
    },

    report: {
        name: "Project Report Formatting",
        rate: 200,
        unit: "report"
    },

    pdf: {
        name: "PDF Editing",
        rate: 25,
        unit: "request"
    },

    proofreading: {
        name: "Proofreading",
        rate: 10,
        unit: "page"
    }
};

const orderForm = document.getElementById("order-form");
const orderService = document.getElementById("order-service");
const orderQuantity = document.getElementById("order-quantity");

const quantityLabel = document.getElementById("quantity-label");
const summaryService = document.getElementById("summary-service");
const summaryRate = document.getElementById("summary-rate");
const summaryQuantity = document.getElementById("summary-quantity");
const summaryTotal = document.getElementById("summary-total");

function calculateOrderPrice() {

    const service = orderServices[orderService.value];

    const quantity = Number(orderQuantity.value);

    const validQuantity =
        Number.isInteger(quantity) &&
        quantity >= 1 &&
        quantity <= 10000;

    if (!service) {

        summaryService.textContent = "Not Selected";
        summaryRate.textContent = "₹0";
        summaryQuantity.textContent = validQuantity ? quantity : 0;
        summaryTotal.textContent = "₹0";
        quantityLabel.textContent = "Quantity *";

        return;
    }

    const total = validQuantity
        ? service.rate * quantity
        : 0;

    quantityLabel.textContent =
        `Quantity (${service.unit}s) *`;

    summaryService.textContent = service.name;

    summaryRate.textContent =
        `₹${service.rate}/${service.unit}`;

    summaryQuantity.textContent = validQuantity
        ? `${quantity} ${service.unit}${quantity === 1 ? "" : "s"}`
        : "Invalid quantity";

    summaryTotal.textContent =
        `₹${total.toLocaleString("en-IN")}`;
}


// ========================================
// INITIALIZE ORDER PAGE
// ========================================

if (orderForm && orderService && orderQuantity &&
    quantityLabel && summaryService && summaryRate &&
    summaryQuantity && summaryTotal) {

    orderService.addEventListener(
        "change", calculateOrderPrice
    );

    orderQuantity.addEventListener(
        "input", calculateOrderPrice
    );

    // Automatic service selection from Pricing page

    const params = new URLSearchParams(
        window.location.search
    );

    let selectedService = params.get("service");

    // Support the Study Support service link

    if (selectedService === "study") {
        selectedService = "proofreading";
    }

    if (Object.hasOwn(orderServices, selectedService)) {

        orderService.value = selectedService;

    }

    // Prevent past delivery dates

    const deadlineInput =
        document.getElementById("order-deadline");

    if (deadlineInput) {

        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1)
            .padStart(2, "0");
        const day = String(today.getDate())
            .padStart(2, "0");

        deadlineInput.min = `${year}-${month}-${day}`;

    }

    calculateOrderPrice();

    // Temporary protection until WhatsApp integration
    

}


// ========================================
// WHATSAPP ORDER INTEGRATION
// ========================================

// Replace with your business WhatsApp number
const businessWhatsApp = "918401985669";

if (orderForm) {

    orderForm.addEventListener("submit", function (event) {

        event.preventDefault();

        if (!orderForm.reportValidity()) return;

        const customerName = document
            .getElementById("customer-name").value.trim();

        const customerPhone = document
            .getElementById("customer-phone").value.trim();

        const service = orderServices[orderService.value];

        const quantity = Number(orderQuantity.value);

        const deadline = document
            .getElementById("order-deadline").value;

        const requirements = document
            .getElementById("order-requirements").value.trim();

        if (!customerName || !service ||
            !Number.isInteger(quantity) ||
            quantity < 1 || quantity > 10000) {

            alert("Please enter valid order details.");
            return;
        }

        if (!/^91[6-9]\d{9}$/.test(businessWhatsApp)) {
            alert("Business WhatsApp number is not configured.");
            return;
        }

        const total = service.rate * quantity;

        const message = `*STUDYSUPPORT - NEW ORDER REQUEST*

*Customer Details*
Name: ${customerName}
WhatsApp: +91${customerPhone}

*Order Details*
Service: ${service.name}
Quantity: ${quantity} ${service.unit}(s)
Rate: ₹${service.rate}/${service.unit}
Estimated Total: ₹${total}
Delivery Deadline: ${deadline}

*Additional Requirements*
${requirements || "Not specified"}

Please confirm the final quotation and availability.

Thank you!`;

        const whatsappURL =
            `https://wa.me/${businessWhatsApp}?text=${encodeURIComponent(message)}`;

        window.location.href = whatsappURL;

    });

}

