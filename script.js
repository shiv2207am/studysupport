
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


// ========================================
// SHOPPING CART AND ORDER CALCULATION
// ========================================

(() => {

    const orderForm = document.getElementById("order-form");

    if (!orderForm) return;

    const services = {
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
            name: "Report Formatting",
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

    const serviceInput =
        document.getElementById("order-service");

    const quantityInput =
        document.getElementById("order-quantity");

    const quantityLabel =
        document.getElementById("quantity-label");

    const serviceAmount =
        document.getElementById("service-amount");

    const addButton =
        document.getElementById("add-to-cart");

    const cartItems =
        document.getElementById("cart-items");

    const cartCount =
        document.getElementById("cart-count");

    const cartSubtotal =
        document.getElementById("cart-subtotal");

    const cartTotal =
        document.getElementById("cart-total");

    const feedback =
        document.getElementById("cart-feedback");

    const placeOrderText =
        document.getElementById("place-order-text");

    const orderId =
        document.getElementById("order-id");

    let cart = [];

    function formatPrice(amount) {
        return "₹" + amount.toLocaleString("en-IN");
    }

    function validQuantity(quantity) {
        return Number.isInteger(quantity) &&
               quantity >= 1 &&
               quantity <= 10000;
    }


    // ========================================
    // INDIVIDUAL SERVICE CALCULATION
    // ========================================

    function calculateServiceAmount() {

        const service = services[serviceInput.value];

        const quantity = Number(quantityInput.value);

        if (!service) {

            serviceAmount.textContent = "₹0";
            quantityLabel.textContent = "Quantity";

            return;
        }

        quantityLabel.textContent =
            `Quantity (${service.unit}s)`;

        const amount = validQuantity(quantity)
            ? service.rate * quantity
            : 0;

        serviceAmount.textContent =
            formatPrice(amount);

    }

    serviceInput.addEventListener(
        "change",
        calculateServiceAmount
    );

    quantityInput.addEventListener(
        "input",
        calculateServiceAmount
    );


    // ========================================
    // ADD SERVICE TO CART
    // ========================================

    addButton.addEventListener("click", () => {

        const key = serviceInput.value;

        const service = services[key];

        const quantity = Number(quantityInput.value);

        if (!service) {

            feedback.textContent =
                "Please select a service.";

            return;
        }

        if (!validQuantity(quantity)) {

            feedback.textContent =
                "Please enter a valid quantity.";

            return;
        }

        const existingItem = cart.find(
            item => item.key === key
        );

        if (existingItem) {

            if (existingItem.quantity + quantity > 10000) {

                feedback.textContent =
                    "Maximum quantity is 10,000.";

                return;
            }

            existingItem.quantity += quantity;

        } else {

            cart.push({
                key: key,
                name: service.name,
                rate: service.rate,
                unit: service.unit,
                quantity: quantity
            });

        }

        feedback.textContent =
            service.name + " added successfully!";

        renderCart();

    });


    // ========================================
    // ORDER SUMMARY TABLE
    // ========================================

    function renderCart() {

        cartItems.innerHTML = "";

        let total = 0;

        if (cart.length === 0) {

            cartItems.innerHTML = `
                <tr>
                    <td colspan="5" class="empty-cart">
                        No services added yet.
                    </td>
                </tr>
            `;

        }

        cart.forEach((item, index) => {

            const amount = item.rate * item.quantity;

            total += amount;

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${item.name}</td>

                <td>
                    ${formatPrice(item.rate)}
                    /${item.unit}
                </td>

                <td>${item.quantity}</td>

                <td>${formatPrice(amount)}</td>

                <td>
                    <button type="button"
                            class="remove-item"
                            data-index="${index}"
                            aria-label="Remove ${item.name}">

                        <i class="fa-solid fa-trash"></i>

                    </button>
                </td>
            `;

            cartItems.appendChild(row);

        });

        cartCount.textContent = cart.length;

        cartSubtotal.textContent = formatPrice(total);

        cartTotal.textContent = formatPrice(total);

        placeOrderText.textContent =
            `Place Order — ${formatPrice(total)}`;

        if (cart.length > 0 &&
            orderId.textContent.trim() === "Pending") {

            orderId.textContent = generateOrderId();

        }

    }


    // ========================================
    // REMOVE SERVICE
    // ========================================

    cartItems.addEventListener("click", event => {

        const button =
            event.target.closest(".remove-item");

        if (!button) return;

        const index = Number(button.dataset.index);

        cart.splice(index, 1);

        feedback.textContent = "Service removed.";

        renderCart();

    });


    // ========================================
    // AUTOMATIC ORDER ID
    // ========================================

    function generateOrderId() {

        const date = new Date();

        const year = date.getFullYear();

        const month = String(date.getMonth() + 1)
            .padStart(2, "0");

        const day = String(date.getDate())
            .padStart(2, "0");

        const random = Array.from(
            crypto.getRandomValues(new Uint8Array(6)),
            byte => byte.toString(16).padStart(2, "0")
        ).join("").toUpperCase();

        return `SS-${year}${month}${day}-${random}`;

    }


    // ========================================
    // AUTOMATIC SERVICE SELECTION
    // ========================================

    const params = new URLSearchParams(
        window.location.search
    );

    let selectedService = params.get("service");

    if (selectedService === "study") {
        selectedService = "proofreading";
    }

    if (Object.hasOwn(services, selectedService)) {

        serviceInput.value = selectedService;

    }


    // ========================================
    // DELIVERY DEADLINE
    // ========================================

    const deadline =
        document.getElementById("order-deadline");

    const today = new Date();

    deadline.min =
        `${today.getFullYear()}-` +
        `${String(today.getMonth() + 1).padStart(2, "0")}-` +
        `${String(today.getDate()).padStart(2, "0")}`;


    // Prevent submission until WhatsApp is updated

    orderForm.addEventListener("submit", event => {

        event.preventDefault();

        alert("Order submission integration is pending.");

    });


    // INITIAL CALCULATION

    calculateServiceAmount();

    renderCart();

})();
