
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
        if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 768) closeMenu();
    });
}


// ========================================
// 2. ACTIVE NAVIGATION
// ========================================

const currentPage =
    window.location.pathname.split("/").pop() || "index.html";

document.querySelectorAll(".nav-links a").forEach(link => {

    const isActive =
        link.getAttribute("href") === currentPage;

    link.classList.toggle("active", isActive);

    if (isActive) {
        link.setAttribute("aria-current", "page");
    } else {
        link.removeAttribute("aria-current");
    }

});


// ========================================
// 3. SCROLL ANIMATION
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
// 5. SAMPLE CATEGORY FILTER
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
// 6. SAMPLE IMAGE PREVIEW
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
// 7. SHOPPING CART AND ORDER SYSTEM
// ========================================

(function () {

    const orderForm = document.getElementById("order-form");

    if (!orderForm) return;


    // BUSINESS WHATSAPP NUMBER

    const businessWhatsApp = "918401985669";


    // SERVICE PRICING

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


    // HTML ELEMENTS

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

    const orderId =
        document.getElementById("order-id");

    const placeOrderText =
        document.getElementById("place-order-text");

    const deadlineInput =
        document.getElementById("order-deadline");


    // CHECK REQUIRED ELEMENTS

    const requiredElements = {
        serviceInput,
        quantityInput,
        quantityLabel,
        serviceAmount,
        addButton,
        cartItems,
        cartCount,
        cartSubtotal,
        cartTotal,
        feedback,
        orderId,
        placeOrderText,
        deadlineInput
    };

    for (const [name, element] of Object.entries(requiredElements)) {

        if (!element) {

            console.error("Missing checkout element:", name);

            return;

        }

    }


    // EMPTY SHOPPING CART

    let cart = [];


    // PRICE FORMAT

    function formatPrice(amount) {

        return "₹" + amount.toLocaleString("en-IN");

    }


    // QUANTITY VALIDATION

    function validQuantity(quantity) {

        return Number.isInteger(quantity) &&
               quantity >= 1 &&
               quantity <= 10000;

    }


    // ========================================
    // 8. AUTOMATIC SERVICE CALCULATION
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

        if (!validQuantity(quantity)) {

            serviceAmount.textContent = "₹0";

            return;

        }

        const amount = service.rate * quantity;

        serviceAmount.textContent = formatPrice(amount);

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
    // 9. GENERATE ORDER ID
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
    // 10. ADD SERVICE TO ORDER
    // ========================================

    addButton.addEventListener("click", function () {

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
    // 11. UPDATE ORDER SUMMARY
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

            orderId.textContent = "Pending";

        }

        cart.forEach((item, index) => {

            const amount = item.rate * item.quantity;

            total += amount;

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>${item.name}</td>

                <td>
                    ${formatPrice(item.rate)}/${item.unit}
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

        placeOrderText.textContent = cart.length
            ? `Place Order — ${formatPrice(total)}`
            : "Place Order on WhatsApp";

        if (
            cart.length > 0 &&
            orderId.textContent.trim() === "Pending"
        ) {

            orderId.textContent = generateOrderId();

        }

    }


    // ========================================
    // 12. REMOVE SERVICE FROM ORDER
    // ========================================

    cartItems.addEventListener("click", function (event) {

        const button = event.target.closest(".remove-item");

        if (!button) return;

        const index = Number(button.dataset.index);

        cart.splice(index, 1);

        feedback.textContent = "Service removed.";

        renderCart();

    });


    // ========================================
    // 13. AUTO SELECT SERVICE FROM URL
    // ========================================

    const params = new URLSearchParams(
        window.location.search
    );

    let selectedService = params.get("service");

    if (selectedService === "study") {

        selectedService = "proofreading";

    }

    if (
        Object.prototype.hasOwnProperty.call(
            services,
            selectedService
        )
    ) {

        serviceInput.value = selectedService;

    }


    // ========================================
    // 14. DELIVERY DEADLINE
    // ========================================

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1)
        .padStart(2, "0");

    const day = String(today.getDate())
        .padStart(2, "0");

    deadlineInput.min = `${year}-${month}-${day}`;


    // ========================================
    // 15. WHATSAPP ORDER INTEGRATION
    // ========================================

    orderForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        if (!orderForm.reportValidity()) return;

        if (cart.length === 0) {

            alert("Please add at least one service.");

            return;

        }

        const customerName = document
            .getElementById("customer-name").value.trim();

        const customerPhone = document
            .getElementById("customer-phone").value.trim();

        const deadline = deadlineInput.value;

        const requirements = document
            .getElementById("order-requirements").value.trim();

        if (!customerName) {

            alert("Please enter your full name.");

            return;

        }

        if (!/^[6-9]\d{9}$/.test(customerPhone)) {

            alert("Please enter a valid mobile number.");

            return;

        }

        if (!deadline || deadline < deadlineInput.min) {

            alert("Please select a valid delivery deadline.");

            return;

        }

        if (!/^91[6-9]\d{9}$/.test(businessWhatsApp)) {

            alert("Business WhatsApp number is not configured.");

            return;

        }

        let total = 0;

        const serviceDetails = cart.map((item, index) => {

            const amount = item.rate * item.quantity;

            total += amount;

            return `${index + 1}. ${item.name}
Quantity: ${item.quantity}
Rate: ₹${item.rate}/${item.unit}
Amount: ₹${amount}`;

        }).join("\n\n");


        const message = `*STUDYSUPPORT - NEW ORDER REQUEST*

*Order ID:* ${orderId.textContent.trim()}

*CUSTOMER INFORMATION*

Name: ${customerName}
WhatsApp: +91${customerPhone}
Delivery Deadline: ${deadline}

*ORDER DETAILS*

${serviceDetails}

*PRICE SUMMARY*

Subtotal: ₹${total}
Additional Charges: To be confirmed
Estimated Total: ₹${total}

*PAYMENT DETAILS*

Payment Method: UPI
Advance Amount: To be confirmed
Payment Status: Pending

*ADDITIONAL REQUIREMENTS*

${requirements || "Not specified"}

Please confirm the final quotation, advance amount and availability.

Thank you!`;

        const whatsappURL =
            `https://wa.me/${businessWhatsApp}?text=${encodeURIComponent(message)}`;

 
// ========================================
// SAVE ORDER IN FIREBASE
// ========================================

const placeOrderButton =
    document.getElementById("place-order");

placeOrderButton.disabled = true;

placeOrderText.textContent = "Saving Order...";

try {

    const { database, auth } =
        await import("./firebase-config.js");

    const { signInAnonymously } =
        await import(
            "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"
        );

    const { ref, set, serverTimestamp } =
        await import(
            "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js"
        );

    // CUSTOMER AUTHENTICATION

    await auth.authStateReady();

    if (!auth.currentUser) {

        await signInAnonymously(auth);

    }

    if (!auth.currentUser.isAnonymous) {

        throw new Error(
            "Please use a separate customer browser session."
        );

    }

    const currentOrderID =
        orderId.textContent.trim();

    // PREPARE ORDER DATA

    const orderData = {

        customerUid: auth.currentUser.uid,

        customerName: customerName,

        customerPhone: customerPhone,

        estimatedTotal: total,

        status: "pending",

        createdAt: serverTimestamp(),

        deadline: deadline,

        requirements: requirements,

        services: cart.map(item => ({

            key: item.key,

            name: item.name,

            rate: item.rate,

            unit: item.unit,

            quantity: item.quantity,

            amount: item.rate * item.quantity

        }))

    };

    // SAVE ORDER

    await set(
        ref(database, "orders/" + currentOrderID),
        orderData
    );

    console.log(
    "Order saved successfully:",
    currentOrderID
);

alert("Order saved successfully in Firebase!");

window.location.href = whatsappURL;

    // REMEMBER CUSTOMER ORDER

    localStorage.setItem(
        "studysupport_order_id",
        currentOrderID
    );

    console.log(
        "Order saved successfully:",
        currentOrderID
    );

    // OPEN WHATSAPP

    // window.location.href = whatsappURL;

alert("Order saved successfully in Firebase!");

} catch (error) {

    console.error("Order saving failed:", error);

    alert(
        "Unable to save order. Please check your connection and try again."
    );

} finally {

    placeOrderButton.disabled = false;

    placeOrderText.textContent =
        `Place Order — ${formatPrice(total)}`;
}

    });

    // ========================================
    // 16. INITIALIZE CHECKOUT
    // ========================================

    calculateServiceAmount();

    renderCart();

    console.log("StudySupport checkout initialized successfully.");

})();

// ========================================
// WEBSITE LOADED
// ========================================

console.log("StudySupport website loaded successfully.");


// ========================================
// PAYMENT REQUEST SYSTEM
// ========================================

(function () {

    const payButton =
        document.getElementById("pay-upi");

    if (!payButton) return;

    payButton.addEventListener("click", async function () {

        payButton.disabled = true;

        try {

            const { database, auth } =
                await import("./firebase-config.js");

            const { ref, get } =
                await import(
                    "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js"
                );

            await auth.authStateReady();

            const orderID = localStorage.getItem(
                "studysupport_order_id"
            );

            if (!orderID || !auth.currentUser) {

                alert("Please place your order first.");

                return;

            }

            const snapshot = await get(
                ref(database, "orders/" + orderID)
            );

            if (
                !snapshot.exists() ||
                snapshot.val().customerUid !== auth.currentUser.uid
            ) {

                alert("Order not found. Please place your order first.");

                return;

            }

            window.location.href =
                "payment.html?order=" +
                encodeURIComponent(orderID);

        } catch (error) {

            console.error("Payment request failed:", error);

            alert("Unable to open payment request. Please try again.");

        } finally {

            payButton.disabled = false;

        }

    });

})();
