
// ========================================
// STUDYSUPPORT WEBSITE
// ========================================

// 1. MOBILE NAVIGATION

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

        const isOpen =
            navLinks.classList.toggle("active");

        menuToggle.setAttribute(
            "aria-expanded", isOpen
        );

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
    window.location.pathname.split("/").pop()
    || "index.html";

document.querySelectorAll(".nav-links a")
    .forEach(link => {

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

const footerText =
    document.querySelector(".footer-bottom p");

if (footerText) {

    footerText.textContent =
        footerText.textContent.replace(
            /\b20\d{2}\b/,
            new Date().getFullYear()
        );

}


// ========================================
// 5. SAMPLE CATEGORY FILTER
// ========================================

const filterButtons =
    document.querySelectorAll(".filter-btn");

const sampleCards =
    document.querySelectorAll(".sample-card");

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

const imageModal =
    document.getElementById("image-modal");

const modalImage =
    document.getElementById("modal-image");

const modalCaption =
    document.getElementById("modal-caption");

const modalClose =
    document.getElementById("modal-close");

const sampleImages =
    document.querySelectorAll(".sample-image");

if (
    imageModal &&
    modalImage &&
    modalCaption &&
    modalClose
) {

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

    const $ = id => document.getElementById(id);

    const orderForm = $("order-form");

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

    const serviceInput = $("order-service");
    const quantityInput = $("order-quantity");
    const quantityLabel = $("quantity-label");
    const serviceAmount = $("service-amount");

    const addButton = $("add-to-cart");

    const cartItems = $("cart-items");
    const cartCount = $("cart-count");
    const cartSubtotal = $("cart-subtotal");
    const cartTotal = $("cart-total");

    const feedback = $("cart-feedback");
    const orderId = $("order-id");

    const placeOrderText = $("place-order-text");

    const deadlineInput = $("order-deadline");

    const nameInput = $("customer-name");
    const phoneInput = $("customer-phone");
    const requirementsInput = $("order-requirements");

    const placeButton = $("place-order");
    const payButton = $("pay-upi");
    const newButton = $("new-order");

    const status = $("order-saved-status");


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
        deadlineInput,
        nameInput,
        phoneInput,
        requirementsInput,
        placeButton,
        payButton,
        newButton,
        status

    };

    for (const [name, element] of
        Object.entries(requiredElements)) {

        if (!element) {

            console.error(
                "Missing checkout element:", name
            );

            return;

        }

    }


    // ========================================
    // 8. CHECKOUT STATE
    // ========================================

    let cart = [];

    let saved = null;

    let busy = false;

    const storageKey = "studysupport_checkout_v2";


    // PRICE FORMAT

    function formatPrice(amount) {

        return "₹" + Number(amount)
            .toLocaleString("en-IN");

    }


    // QUANTITY VALIDATION

    function validQuantity(quantity) {

        return Number.isInteger(quantity) &&
            quantity >= 1 &&
            quantity <= 10000;

    }


    // ========================================
    // 9. SAVE ORDER LOCALLY
    // ========================================

    function persist() {

        try {

            const state = {

                cart: cart,

                saved: saved,

                id: orderId.textContent.trim(),

                name: nameInput.value,

                phone: phoneInput.value,

                deadline: deadlineInput.value,

                requirements: requirementsInput.value,

                service: serviceInput.value,

                quantity: quantityInput.value

            };

            localStorage.setItem(
                storageKey,
                JSON.stringify(state)
            );

        } catch (error) {

            console.warn(
                "Checkout storage unavailable:",
                error
            );

        }

    }


    // ========================================
    // 10. RESTORE SAVED ORDER
    // ========================================

    function restoreCheckout() {

        try {

            const state = JSON.parse(

                localStorage.getItem(storageKey)
                || "null"

            );

            if (!state) return;

            cart = (

                Array.isArray(state.cart)
                    ? state.cart
                    : []

            ).filter(item =>

                item &&
                Object.hasOwn(services, item.key) &&
                validQuantity(item.quantity)

            ).map(item => ({

                key: item.key,

                ...services[item.key],

                quantity: item.quantity

            }));

            if (

                /^SS-\d{8}-[A-F0-9]{12}$/
                    .test(state.id || "")

            ) {

                orderId.textContent = state.id;

            }

            nameInput.value = state.name || "";

            phoneInput.value = state.phone || "";

            deadlineInput.value = state.deadline || "";

            requirementsInput.value =
                state.requirements || "";

            if (Object.hasOwn(services, state.service)) {

                serviceInput.value = state.service;

            }

            quantityInput.value =
                state.quantity || "1";

            if (

                state.saved &&
                state.saved.id === state.id &&
                cart.length &&
                /^SS-\d{8}-[A-F0-9]{12}$/
                    .test(state.id)

            ) {

                saved = {
                    id: state.id
                };

            }

        } catch (error) {

            console.warn(
                "Checkout restore failed:",
                error
            );

        }

    }


    // ========================================
    // 11. UPDATE BUTTON STATES
    // ========================================

    function syncControls() {

        const locked = busy || !!saved;

        [

            nameInput,
            phoneInput,
            requirementsInput,
            deadlineInput,
            serviceInput,
            quantityInput,
            addButton

        ].forEach(element => {

            element.disabled = locked;

        });

        cartItems.querySelectorAll(".remove-item")
            .forEach(element => {

                element.disabled = locked;

            });

        placeButton.disabled = busy;

        payButton.disabled = busy || !saved;

        newButton.hidden = !saved;

        newButton.disabled = busy;

        status.hidden = !saved;

        if (saved) {

            placeOrderText.textContent =
                "Open WhatsApp Again";

        }

        if (busy) {

            placeOrderText.textContent =
                "Please Wait...";

        }

    }


    // ========================================
    // 12. AUTOMATIC SERVICE CALCULATION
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

        serviceAmount.textContent =
            formatPrice(service.rate * quantity);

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
    // 13. GENERATE ORDER ID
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
    // 14. ADD SERVICE TO CART
    // ========================================

    addButton.addEventListener("click", () => {

        if (busy || saved) return;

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
    // 15. RENDER SHOPPING CART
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

                    <button
                        type="button"
                        class="remove-item"
                        data-index="${index}"
                        aria-label="Remove ${item.name}"
                    >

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

        syncControls();

        persist();

    }


    // ========================================
    // 16. REMOVE SERVICE
    // ========================================

    cartItems.addEventListener("click", event => {

        if (busy || saved) return;

        const button =
            event.target.closest(".remove-item");

        if (!button) return;

        const index = Number(button.dataset.index);

        cart.splice(index, 1);

        feedback.textContent = "Service removed.";

        renderCart();

    });


    // ========================================
    // 17. AUTO SELECT SERVICE FROM URL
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
    // 18. DELIVERY DEADLINE
    // ========================================

    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1)
        .padStart(2, "0");

    const day = String(today.getDate())
        .padStart(2, "0");

    deadlineInput.min = `${year}-${month}-${day}`;


    // ========================================
    // 19. AUTO SAVE CUSTOMER DETAILS
    // ========================================

    restoreCheckout();

    orderForm.addEventListener("input", persist);

    orderForm.addEventListener("change", persist);


    // ========================================
    // 20. GENERATE WHATSAPP MESSAGE
    // ========================================

    function messageURL() {

        const total = cart.reduce(

            (sum, item) =>
                sum + item.rate * item.quantity,

            0

        );

        const details = cart.map((item, index) => {

            return `${index + 1}. ${item.name}
Quantity: ${item.quantity}
Rate: ₹${item.rate}/${item.unit}
Amount: ₹${item.rate * item.quantity}`;

        }).join("\n\n");

        const message = `*STUDYSUPPORT - NEW ORDER REQUEST*

*Order ID:* ${orderId.textContent.trim()}

*CUSTOMER INFORMATION*

Name: ${nameInput.value.trim()}
WhatsApp: +91${phoneInput.value.trim()}
Delivery Deadline: ${deadlineInput.value}

*ORDER DETAILS*

${details}

*PRICE SUMMARY*

Subtotal: ₹${total}
Additional Charges: To be confirmed
Estimated Total: ₹${total}

*PAYMENT DETAILS*

Payment Method: UPI
Advance Amount: To be confirmed
Payment Status: Pending

*ADDITIONAL REQUIREMENTS*

${requirementsInput.value.trim() || "Not specified"}

Please confirm the final quotation, advance amount and availability.

Thank you!`;

        return `https://wa.me/${businessWhatsApp}?text=${encodeURIComponent(message)}`;

    }


    // ========================================
    // 21. OPEN WHATSAPP WITHOUT LOSING ORDER
    // ========================================

    function openChat(url, tab) {

        if (tab && !tab.closed) {

            tab.location.replace(url);

        } else {

            window.location.assign(url);

        }

    }


    // ========================================
    // 22. PLACE ORDER AND SAVE TO FIREBASE
    // ========================================

    orderForm.addEventListener("submit", async event => {

        event.preventDefault();

        if (busy) return;


        // EXISTING SAVED ORDER

        if (saved) {

            persist();

            const chat = window.open(
                messageURL(),
                "_blank"
            );

            if (chat) {

                chat.opener = null;

            } else {

                window.location.assign(messageURL());

            }

            return;

        }


        // VALIDATE CUSTOMER DETAILS

        if (

            !orderForm.reportValidity() ||
            !cart.length ||
            !nameInput.value.trim() ||
            !/^[6-9]\d{9}$/.test(phoneInput.value.trim()) ||
            !deadlineInput.value ||
            deadlineInput.value < deadlineInput.min

        ) {

            alert(

                "Please complete your details and " +
                "add at least one service."

            );

            return;

        }

        const id = orderId.textContent.trim();

        const total = cart.reduce(

            (sum, item) =>
                sum + item.rate * item.quantity,

            0

        );

        if (total > 10000000) {

            alert("Order total exceeds the allowed limit.");

            return;

        }

        const url = messageURL();

        const payload = {

            customerName: nameInput.value.trim(),

            customerPhone: phoneInput.value.trim(),

            deadline: deadlineInput.value,

            requirements: requirementsInput.value.trim(),

            estimatedTotal: total,

            services: cart.map(item => ({

                ...item,

                amount: item.rate * item.quantity

            }))

        };


        // OPEN SEPARATE TAB BEFORE ASYNC OPERATION

        const tab = window.open(
            "about:blank",
            "_blank"
        );

        if (tab) {

            tab.opener = null;

            tab.document.body.textContent =
                "Saving your order. Please wait...";

        }

        busy = true;

        syncControls();

        persist();

        try {

            const { database, auth } =
                await import("./firebase-config.js");

            const { signInAnonymously } =
                await import(

                    "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"

                );

            const {
                ref,
                get,
                set,
                serverTimestamp
            } = await import(

                "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js"

            );


            // CUSTOMER AUTHENTICATION

            await auth.authStateReady();

            if (!auth.currentUser) {

                await signInAnonymously(auth);

            }

            if (!auth.currentUser.isAnonymous) {

                throw new Error(

                    "Use a separate customer browser session."

                );

            }

            const orderRef = ref(
                database,
                "orders/" + id
            );


            // SAVE ORDER AND PREVENT DUPLICATE CREATION

            try {

                await set(orderRef, {

                    ...payload,

                    customerUid: auth.currentUser.uid,

                    status: "pending",

                    createdAt: serverTimestamp()

                });

            } catch (writeError) {

                const existing = await get(orderRef);

                const old = existing.val();

                if (

                    !old ||

                    old.customerUid !== auth.currentUser.uid ||

                    old.customerName !== payload.customerName ||

                    old.customerPhone !== payload.customerPhone ||

                    old.deadline !== payload.deadline ||

                    old.requirements !== payload.requirements ||

                    old.estimatedTotal !== total ||

                    JSON.stringify(

                        Object.values(old.services || {})
                            .map(item => [
                                item.key,
                                item.quantity
                            ])

                    ) !== JSON.stringify(

                        payload.services.map(item => [
                            item.key,
                            item.quantity
                        ])

                    )

                ) {

                    throw writeError;

                }

            }


            // SAVE ORDER BEFORE OPENING WHATSAPP

            saved = {
                id: id
            };

            try {

                localStorage.setItem(
                    "studysupport_order_id",
                    id
                );

            } catch (error) {

                console.warn(error);

            }

            persist();

            console.log(
                "Order saved successfully:",
                id
            );


            // OPEN WHATSAPP

            openChat(url, tab);

        } catch (error) {

            if (tab && !tab.closed) {

                tab.close();

            }

            console.error(
                "Order saving failed:",
                error
            );

            alert(

                "Unable to save order. Please try again."

            );

        } finally {

            busy = false;

            renderCart();

        }

    });


    // ========================================
    // 23. START NEW ORDER
    // ========================================

    newButton.addEventListener("click", () => {

        if (busy) return;

        const confirmed = confirm(

            "Start a new order? Your previous order " +
            "remains saved in Firebase."

        );

        if (!confirmed) return;

        saved = null;

        cart = [];

        orderForm.reset();

        orderId.textContent = "Pending";

        try {

            localStorage.removeItem(
                "studysupport_order_id"
            );

        } catch (error) {

            console.warn(error);

        }

        feedback.textContent = "";

        calculateServiceAmount();

        renderCart();

    });


    // ========================================
    // 24. REQUEST PAYMENT
    // ========================================

    payButton.addEventListener("click", async () => {

        if (!saved || busy) return;

        busy = true;

        syncControls();

        try {

            const { database, auth } =
                await import("./firebase-config.js");

            const { ref, get } =
                await import(

                    "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js"

                );

            await auth.authStateReady();

            if (!auth.currentUser) {

                throw new Error(
                    "Customer session unavailable."
                );

            }

            const snapshot = await get(

                ref(
                    database,
                    "orders/" + saved.id
                )

            );

            if (

                !snapshot.exists() ||

                snapshot.val().customerUid !==
                    auth.currentUser.uid

            ) {

                throw new Error("Order unavailable.");

            }

            persist();

            window.location.href =

                "payment.html?order=" +

                encodeURIComponent(saved.id);

        } catch (error) {

            console.error(
                "Payment request failed:",
                error
            );

            alert(

                "Unable to open payment. " +
                "Use the original customer browser session."

            );

        } finally {

            busy = false;

            renderCart();

        }

    });


    // ========================================
    // 25. INITIALIZE CHECKOUT
    // ========================================

    calculateServiceAmount();

    renderCart();


    // RETURN FROM WHATSAPP / BROWSER BACK

    window.addEventListener("pageshow", () => {

        syncControls();

    });

    console.log(

        "StudySupport checkout initialized successfully."

    );

})();


// ========================================
// WEBSITE LOADED
// ========================================

console.log("StudySupport website loaded successfully.");
