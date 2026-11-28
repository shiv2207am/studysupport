
(() => {

    "use strict";

    const BUSINESS_WHATSAPP = "918401985669";

    const $ = id => document.getElementById(id);

    const contactForm = $("contact-form");

    if (!contactForm) return;

    const nameInput = $("contact-name");
    const phoneInput = $("contact-phone");
    const enquiryInput = $("enquiry-type");
    const orderInput = $("contact-order-id");
    const messageInput = $("contact-message");
    const messageCounter = $("message-counter");
    const feedback = $("contact-feedback");
    const orderSupportButton = $("order-support-btn");
    const formSection = $("contact-form-section");


    // ========================================
    // PHONE VALIDATION
    // ========================================

    phoneInput.addEventListener("input", () => {

        phoneInput.value = phoneInput.value
            .replace(/\D/g, "")
            .slice(0, 10);

    });


    // ========================================
    // MESSAGE COUNTER
    // ========================================

    function updateCounter() {

        messageCounter.textContent =
            `${messageInput.value.length} / 1000`;

    }

    messageInput.addEventListener("input", updateCounter);

    updateCounter();


    // ========================================
    // SAVED ORDER ID
    // ========================================

    function getSavedOrderID() {

        try {

            const orderID = localStorage.getItem(
                "studysupport_order_id"
            );

            if (
                orderID &&
                /^[A-Za-z0-9_-]{1,80}$/.test(orderID)
            ) {

                return orderID;

            }

        } catch (error) {

            console.warn("Saved order unavailable.");

        }

        return "";

    }


    // ========================================
    // ORDER SUPPORT BUTTON
    // ========================================

    orderSupportButton.addEventListener("click", () => {

        enquiryInput.value = "Order Status";

        if (!orderInput.value) {

            orderInput.value = getSavedOrderID();

        }

        if (!messageInput.value.trim()) {

            messageInput.value =
                "Hello, I would like an update regarding my order.";

        }

        updateCounter();

        formSection.scrollIntoView({

            behavior: window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches ? "auto" : "smooth",

            block: "start"

        });

        nameInput.focus({
            preventScroll: true
        });

    });


    // ========================================
    // AUTOMATIC ORDER ID DETECTION
    // ========================================

    enquiryInput.addEventListener("change", () => {

        const needsOrderID =
            enquiryInput.value === "Order Status" ||
            enquiryInput.value === "Payment Support";

        if (needsOrderID && !orderInput.value) {

            orderInput.value = getSavedOrderID();

        }

    });


    // ========================================
    // FORM FEEDBACK
    // ========================================

    function showFeedback(message, isError = false) {

        feedback.hidden = false;

        feedback.textContent = message;

        feedback.classList.toggle("error", isError);

    }


    // ========================================
    // CONTACT FORM SUBMISSION
    // ========================================

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        feedback.hidden = true;

        if (!contactForm.reportValidity()) return;

        const customerName = nameInput.value.trim();

        const customerPhone = phoneInput.value.trim();

        const enquiryType = enquiryInput.value;

        const orderID = orderInput.value.trim();

        const customerMessage = messageInput.value.trim();


        // NAME VALIDATION

        if (!customerName || customerName.length > 80) {

            showFeedback(
                "Please enter your valid name.",
                true
            );

            nameInput.focus();

            return;

        }


        // MOBILE VALIDATION

        if (!/^[6-9]\d{9}$/.test(customerPhone)) {

            showFeedback(
                "Please enter a valid 10-digit mobile number.",
                true
            );

            phoneInput.focus();

            return;

        }


        // ENQUIRY VALIDATION

        if (!enquiryType) {

            showFeedback(
                "Please select an enquiry type.",
                true
            );

            enquiryInput.focus();

            return;

        }


        // ORDER ID VALIDATION

        if (
            orderID &&
            !/^[A-Za-z0-9_-]{1,80}$/.test(orderID)
        ) {

            showFeedback(
                "Please enter a valid Order ID.",
                true
            );

            orderInput.focus();

            return;

        }


        // MESSAGE VALIDATION

        if (
            !customerMessage ||
            customerMessage.length > 1000
        ) {

            showFeedback(
                "Please enter your message.",
                true
            );

            messageInput.focus();

            return;

        }


        // ========================================
        // WHATSAPP MESSAGE
        // ========================================

        const whatsappMessage =

            "*STUDYSUPPORT - CUSTOMER ENQUIRY*\n\n" +

            "*Customer Details*\n" +

            `Name: ${customerName}\n` +

            `Mobile: +91 ${customerPhone}\n\n` +

            "*Enquiry Details*\n" +

            `Enquiry Type: ${enquiryType}\n` +

            `Order ID: ${orderID || "Not provided"}\n\n` +

            "*Message:*\n" +

            customerMessage +

            "\n\nThank you.";


        const whatsappURL =

            `https://wa.me/${BUSINESS_WHATSAPP}` +

            `?text=${encodeURIComponent(whatsappMessage)}`;


        // OPEN WHATSAPP

        window.open(
            whatsappURL,
            "_blank",
            "noopener,noreferrer"
        );


        // SHOW FEEDBACK

        showFeedback(

            "Your message is ready. Please press Send in WhatsApp. " +

            "If WhatsApp did not open, use the link below."

        );


        // FALLBACK LINK

        const fallbackLink = document.createElement("a");

        fallbackLink.href = whatsappURL;

        fallbackLink.target = "_blank";

        fallbackLink.rel = "noopener noreferrer";

        fallbackLink.textContent = " Open WhatsApp";

        feedback.appendChild(fallbackLink);

    });


    // ========================================
    // FAQ ACCORDION
    // ========================================

    const faqItems = document.querySelectorAll(".contact-faq");

    faqItems.forEach(item => {

        item.addEventListener("toggle", () => {

            if (!item.open) return;

            faqItems.forEach(otherItem => {

                if (otherItem !== item) {

                    otherItem.open = false;

                }

            });

        });

    });

})();
