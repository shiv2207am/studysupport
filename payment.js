
// ========================================
// FIREBASE IMPORTS
// ========================================

import {
    database,
    auth
} from "./firebase-config.js";

import {
    ref,
    onValue,
    set,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


// ========================================
// PAYMENT CONFIGURATION
// ========================================

const UPI_ID = "8401985669@slc";

const RECEIVER_NAME = "Prajapati Shivam";

const QR_IMAGE = "assets/images/payment-qr.jpeg";

const BUSINESS_WHATSAPP = "918401985669";


// ========================================
// ORDER ID
// ========================================

const params = new URLSearchParams(
    window.location.search
);

const orderID = (params.get("order") || "").trim();


// ========================================
// HTML ELEMENTS
// ========================================

const $ = id => document.getElementById(id);

const paymentCard = $("payment-card");

const waitingCard = $("payment-waiting");

const verifiedCard = $("payment-verified");

const paymentError = $("payment-error");

const connectionMessage = $("payment-connection");

const paymentOptions = $("payment-options");

const rejectionCard = $("payment-rejection");

const rejectionReason = $("rejection-reason");

const showOptionsButton = $("show-payment-options");

const qrContainer = $("payment-qr");

const qrImage = $("slice-qr-image");

const qrMessage = $("qr-message");

const payButton = $("upi-payment-link");

const payButtonText = $("pay-button-text");

const confirmationForm = $("payment-confirmation-form");

const transactionInput = $("transaction-id");

const submitButton = $("submit-payment");

const submitButtonText = $("submit-payment-text");


// ========================================
// APPLICATION STATE
// ========================================

let currentOrder = null;

let orderLoaded = false;

let submissionLoaded = false;

let paymentSubmitted = false;

let submitting = false;

let connected = false;

let listenerFailed = false;

let showRejectedPaymentOptions = false;

let lastRejectionReason = "";

let renderScheduled = false;


// ========================================
// FORMAT PRICE
// ========================================

function formatPrice(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN", {

        maximumFractionDigits: 2

    });

}


// ========================================
// FORMAT DATE
// ========================================

function formatDate(timestamp) {

    if (!Number.isFinite(timestamp)) {

        return "--";

    }

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {

        return "--";

    }

    return date.toLocaleString("en-IN", {

        day: "2-digit",

        month: "short",

        year: "numeric",

        hour: "2-digit",

        minute: "2-digit",

        hour12: true,

        timeZone: "Asia/Kolkata"

    });

}


// ========================================
// VALIDATE APPROVED AMOUNTS
// ========================================

function validAmounts(order) {

    const finalAmount = order.finalAmount;

    const advanceAmount = order.advanceAmount;

    return (

        Number.isFinite(finalAmount) &&

        Number.isFinite(advanceAmount) &&

        finalAmount > 0 &&

        advanceAmount > 0 &&

        advanceAmount <= finalAmount &&

        finalAmount <= 10000000 &&

        Math.abs(

            finalAmount * 100 -
            Math.round(finalAmount * 100)

        ) < 0.000001 &&

        Math.abs(

            advanceAmount * 100 -
            Math.round(advanceAmount * 100)

        ) < 0.000001

    );

}


// ========================================
// CALCULATE REMAINING BALANCE
// ========================================

function remainingBalance(order) {

    return Math.round(

        (order.finalAmount - order.advanceAmount) * 100

    ) / 100;

}


// ========================================
// CLEAR PAYMENT SCREENS
// ========================================

function clearScreens() {

    paymentCard.hidden = true;

    waitingCard.hidden = true;

    verifiedCard.hidden = true;

    paymentError.hidden = true;

    payButton.removeAttribute("href");

    payButton.onclick = null;

    qrImage.onerror = null;

    qrImage.removeAttribute("src");

}


// ========================================
// ERROR SCREEN
// ========================================

function showError(message) {

    clearScreens();

    connectionMessage.hidden = true;

    paymentError.hidden = false;

    paymentError.textContent = message;

}


// ========================================
// WAITING FOR ADMIN APPROVAL
// ========================================

function showWaiting() {

    clearScreens();

    waitingCard.hidden = false;

    waitingCard.querySelector("h2").textContent =

        "Waiting for Payment Approval";

    $("waiting-order-id").textContent = orderID;

    $("waiting-message").textContent =

        "Please wait while we confirm your advance amount.";

    waitingCard.querySelector(".waiting-spinner")
        .hidden = false;

    waitingCard.querySelector(".waiting-status")
        .innerHTML =

        '<i class="fa-solid fa-clock"></i> Awaiting Admin Approval';

    waitingCard.querySelector(".waiting-qr-icon")
        .hidden = false;

    waitingCard.querySelectorAll(

        ".payment-note, .auto-refresh-note"

    ).forEach(element => {

        element.hidden = false;

    });

}


// ========================================
// PAYMENT STATUS SCREEN
// ========================================

function showStatus(title, message) {

    clearScreens();

    waitingCard.hidden = false;

    waitingCard.querySelector("h2").textContent = title;

    $("waiting-order-id").textContent = orderID;

    $("waiting-message").textContent = message;

    waitingCard.querySelector(".waiting-spinner")
        .hidden = true;

    waitingCard.querySelector(".waiting-status")
        .textContent = title;

    waitingCard.querySelector(".waiting-qr-icon")
        .hidden = true;

    waitingCard.querySelectorAll(

        ".payment-note, .auto-refresh-note"

    ).forEach(element => {

        element.hidden = true;

    });

}


// ========================================
// DISPLAY ORDER SUMMARY
// ========================================

function displaySummary(order) {

    $("payment-order-id").textContent = orderID;

    $("final-amount").textContent =

        formatPrice(order.finalAmount);

    $("advance-amount").textContent =

        formatPrice(order.advanceAmount);

    $("remaining-amount").textContent =

        formatPrice(remainingBalance(order));

    $("payable-amount").textContent =

        formatPrice(order.advanceAmount);

}


// ========================================
// DISPLAY SLICE QR AND UPI LINK
// ========================================

function configurePaymentOptions(order) {

    const advanceAmount = order.advanceAmount;

    paymentOptions.hidden = false;

    qrContainer.hidden = false;

    qrMessage.textContent =

        "Scan QR and enter " +

        formatPrice(advanceAmount) +

        " manually.";

    qrImage.onerror = function () {

        if (

            paymentCard.hidden ||
            paymentOptions.hidden

        ) return;

        qrContainer.hidden = true;

        qrMessage.textContent =

            "QR image unavailable. Copy the UPI ID and pay " +

            formatPrice(advanceAmount) +

            " manually.";

    };

    qrImage.src = QR_IMAGE;


    // GENERATE UPI PAYMENT LINK

    const upiLink =

        "upi://pay?" +

        "pa=" + encodeURIComponent(UPI_ID) +

        "&pn=" + encodeURIComponent(RECEIVER_NAME) +

        "&am=" + advanceAmount.toFixed(2) +

        "&cu=INR" +

        "&tn=" + encodeURIComponent(orderID);


    // DETECT MOBILE DEVICE

    const isMobile =

        /Android|iPhone|iPad|iPod/i.test(

            navigator.userAgent

        ) ||

        (

            navigator.platform === "MacIntel" &&

            navigator.maxTouchPoints > 1

        );


    // MOBILE PAYMENT BUTTON

    if (isMobile) {

        payButton.href = upiLink;

        payButtonText.textContent =

            "Pay " +

            formatPrice(advanceAmount) +

            " via UPI";

        payButton.onclick = function (event) {

            if (

                !connected ||

                listenerFailed ||

                submitting ||

                paymentSubmitted ||

                !currentOrder ||

                currentOrder.status !== "approved"

            ) {

                event.preventDefault();

                alert("Payment is currently unavailable.");

            }

        };

    } else {

        // DESKTOP PAYMENT BUTTON

        payButton.href = "#payment-qr";

        payButtonText.textContent = "Scan QR to Pay";

        payButton.onclick = function (event) {

            event.preventDefault();

            if (qrContainer.hidden) {

                alert(

                    "Copy the UPI ID and pay " +

                    formatPrice(advanceAmount)

                );

                return;

            }

            qrContainer.scrollIntoView({

                behavior: window.matchMedia(

                    "(prefers-reduced-motion: reduce)"

                ).matches ? "auto" : "smooth",

                block: "center"

            });

        };

    }

}


// ========================================
// UPDATE SUBMISSION BUTTON
// ========================================

function updateSubmitButton() {

    const rejected = Boolean(

        currentOrder?.paymentRejectionReason

    );

    submitButton.disabled =

        submitting ||

        paymentSubmitted ||

        !connected ||

        listenerFailed ||

        !orderLoaded ||

        !submissionLoaded ||

        currentOrder?.status !== "approved";

    transactionInput.disabled = submitting;

    if (submitting) {

        submitButtonText.textContent = "Submitting...";

    } else if (paymentSubmitted) {

        submitButtonText.textContent =

            "Payment Details Submitted";

    } else if (rejected) {

        submitButtonText.textContent = "Resubmit UTR";

    } else {

        submitButtonText.textContent =

            "Submit Payment Details";

    }

}


// ========================================
// APPROVED PAYMENT SCREEN
// ========================================

function showPayment(order) {

    if (!validAmounts(order)) {

        showError("Invalid approved payment amount.");

        return;

    }

    clearScreens();

    paymentCard.hidden = false;

    displaySummary(order);

    const reason = String(

        order.paymentRejectionReason || ""

    ).trim();

    const rejected = reason.length > 0;


    // RESET RETRY STATE AFTER A NEW REJECTION

    if (reason !== lastRejectionReason) {

        showRejectedPaymentOptions = false;

        transactionInput.value = "";

        lastRejectionReason = reason;

    }


    // REJECTED PAYMENT SCREEN

    if (rejected) {

        rejectionCard.hidden = false;

        rejectionReason.textContent = reason;

        $("confirmation-title").textContent =

            "Resubmit Payment Details";

        $("confirmation-description").textContent =

            "Enter the correct transaction reference " +

            "from your completed UPI payment.";

        transactionInput.placeholder =

            "Enter correct UTR";

        if (showRejectedPaymentOptions) {

            configurePaymentOptions(order);

            showOptionsButton.hidden = true;

        } else {

            paymentOptions.hidden = true;

            showOptionsButton.hidden = false;

        }

    } else {

        // NORMAL APPROVED PAYMENT SCREEN

        rejectionCard.hidden = true;

        rejectionReason.textContent = "";

        showOptionsButton.hidden = true;

        $("confirmation-title").textContent =

            "Already Paid?";

        $("confirmation-description").textContent =

            "Submit your transaction reference " +

            "for payment verification.";

        transactionInput.placeholder =

            "Enter transaction reference";

        configurePaymentOptions(order);

    }

    updateSubmitButton();

}


// ========================================
// SHOW PAYMENT OPTIONS AFTER REJECTION
// ========================================

showOptionsButton.addEventListener("click", function () {

    if (

        !connected ||

        listenerFailed ||

        !currentOrder ||

        currentOrder.status !== "approved" ||

        paymentSubmitted ||

        submitting

    ) return;

    const confirmed = confirm(

        "Only continue if you have NOT already paid. " +

        "Have you confirmed that no payment was completed?"

    );

    if (!confirmed) return;

    showRejectedPaymentOptions = true;

    renderOrder();

});


// ========================================
// VERIFIED PAYMENT SCREEN
// ========================================

function showVerified(order) {

    if (

        !validAmounts(order) ||

        !Number.isFinite(order.verifiedAt) ||

        order.verifiedAt <= 0

    ) {

        showError(

            "Verified payment details are unavailable. " +

            "Please contact StudySupport."

        );

        return;

    }

    clearScreens();

    verifiedCard.hidden = false;

    $("verified-order-id").textContent = orderID;

    $("verified-paid-amount").textContent =

        formatPrice(order.advanceAmount);

    $("verified-final-amount").textContent =

        formatPrice(order.finalAmount);

    $("verified-advance").textContent =

        formatPrice(order.advanceAmount);

    $("verified-balance").textContent =

        formatPrice(remainingBalance(order));

    $("verified-date").textContent =

        formatDate(order.verifiedAt);


    // WHATSAPP SUPPORT MESSAGE

    const message =

        "*STUDYSUPPORT - ORDER UPDATE*\n\n" +

        "Order ID: " + orderID + "\n" +

        "Advance Verified: " +

        formatPrice(order.advanceAmount) + "\n" +

        "Remaining Balance: " +

        formatPrice(remainingBalance(order)) + "\n\n" +

        "Please provide an update regarding my order.";

    $("payment-support").href =

        "https://wa.me/" +

        BUSINESS_WHATSAPP +

        "?text=" +

        encodeURIComponent(message);

}


// ========================================
// COPY UPI ID
// ========================================

$("copy-upi").addEventListener(

    "click",

    async function () {

        try {

            await navigator.clipboard.writeText(UPI_ID);

            this.innerHTML =

                '<i class="fa-solid fa-check"></i> UPI ID Copied!';

            setTimeout(() => {

                this.innerHTML =

                    '<i class="fa-solid fa-copy"></i> Copy UPI ID';

            }, 2000);

        } catch (error) {

            alert("UPI ID: " + UPI_ID);

        }

    }

);


// ========================================
// SCHEDULE LIVE RENDER
// ========================================

function scheduleRender() {

    if (renderScheduled) return;

    renderScheduled = true;

    queueMicrotask(() => {

        renderScheduled = false;

        renderOrder();

    });

}


// ========================================
// RENDER LIVE ORDER STATUS
// ========================================

function renderOrder() {

    if (listenerFailed) return;

    if (!orderLoaded || !submissionLoaded) {

        return;

    }

    if (!currentOrder) {

        showError("Order not found.");

        return;

    }

    if (!connected) {

        clearScreens();

        connectionMessage.hidden = false;

        connectionMessage.textContent =

            "Connection lost. Reconnecting to payment system...";

        return;

    }

    connectionMessage.hidden = true;


    // HANDLE LIVE ORDER STATUS

    switch (currentOrder.status) {

        case "pending":

            showWaiting();

            break;


        case "approved":

            if (submitting) {

                showStatus(

                    "Submitting Payment Details",

                    "Please wait while your transaction " +

                    "reference is being submitted."

                );

            } else if (paymentSubmitted) {

                showRejectedPaymentOptions = false;

                showStatus(

                    "Awaiting Payment Verification",

                    "Your transaction reference has been submitted. " +

                    "Please wait for verification. Do not pay again."

                );

            } else {

                showPayment(currentOrder);

            }

            break;


        case "payment_submitted":

            showStatus(

                "Awaiting Payment Verification",

                "Your payment details are being verified. " +

                "Please do not pay again."

            );

            break;


        case "paid":

            showVerified(currentOrder);

            break;


        case "completed":

            showStatus(

                "Order Completed",

                "Thank you for choosing StudySupport."

            );

            break;


        case "cancelled":

            showError("This order has been cancelled.");

            break;


        default:

            showError("Unknown order status.");

    }

    updateSubmitButton();

}


// ========================================
// SUBMIT TRANSACTION ID / UTR
// ========================================

confirmationForm.addEventListener(

    "submit",

    async function (event) {

        event.preventDefault();

        if (submitting || paymentSubmitted) return;

        if (

            !connected ||

            listenerFailed ||

            !orderLoaded ||

            !submissionLoaded ||

            !currentOrder ||

            currentOrder.status !== "approved" ||

            !validAmounts(currentOrder) ||

            auth.currentUser?.uid !== currentOrder.customerUid

        ) {

            alert("Payment submission is currently unavailable.");

            return;

        }


        // NORMALIZE TRANSACTION ID

        const transactionID =

            transactionInput.value.trim().toUpperCase();


        // VALIDATE TRANSACTION ID

        if (!/^[A-Z0-9-]{6,50}$/.test(transactionID)) {

            alert("Enter a valid transaction ID or UTR.");

            return;

        }

        submitting = true;

        showRejectedPaymentOptions = false;

        updateSubmitButton();

        scheduleRender();

        try {

            await set(

                ref(

                    database,

                    "paymentSubmissions/" +

                    orderID +

                    "/advance"

                ),

                {

                    transactionId: transactionID,

                    submittedAt: serverTimestamp()

                }

            );

            transactionInput.value = "";

            console.log(

                "Payment reference submitted successfully."

            );

            // The Firebase listener controls paymentSubmitted.
            // Do not manually mark the payment as verified.

        } catch (error) {

            console.error(

                "Payment submission error:", error

            );

            alert(

                "Unable to submit payment details. " +

                "If you have already paid, do not pay again. " +

                "Please contact StudySupport if needed."

            );

        } finally {

            submitting = false;

            updateSubmitButton();

            scheduleRender();

        }

    }

);


// ========================================
// FIREBASE LIVE CONNECTION
// ========================================

async function initializePayment() {

    try {

        // VALIDATE ORDER ID

        if (!/^[A-Za-z0-9_-]{1,80}$/.test(orderID)) {

            showError("Invalid Order ID.");

            return;

        }


        // CHECK CUSTOMER AUTHENTICATION

        await auth.authStateReady();

        if (!auth.currentUser) {

            showError(

                "Please open this order in your original browser."

            );

            return;

        }

        const customerUID = auth.currentUser.uid;


        // ORDER REFERENCE

        const orderRef = ref(

            database,

            "orders/" + orderID

        );


        // PAYMENT SUBMISSION REFERENCE

        const submissionRef = ref(

            database,

            "paymentSubmissions/" +

            orderID +

            "/advance"

        );


        // CHECK FIREBASE CONNECTION

        onValue(

            ref(database, ".info/connected"),

            snapshot => {

                connected = snapshot.val() === true;

                if (listenerFailed) return;

                if (!connected) {

                    clearScreens();

                    connectionMessage.hidden = false;

                    connectionMessage.textContent =

                        "Connecting to payment system...";

                }

                scheduleRender();

            }

        );


        // LIVE ORDER LISTENER

        onValue(

            orderRef,

            snapshot => {

                if (!snapshot.exists()) {

                    currentOrder = null;

                    orderLoaded = false;

                    listenerFailed = true;

                    showError("Order not found.");

                    return;

                }

                const order = snapshot.val();


                // VERIFY ORDER OWNERSHIP

                if (

                    !auth.currentUser ||

                    auth.currentUser.uid !== customerUID ||

                    order.customerUid !== customerUID

                ) {

                    currentOrder = null;

                    orderLoaded = false;

                    listenerFailed = true;

                    showError("You cannot access this order.");

                    return;

                }

                currentOrder = order;

                orderLoaded = true;

                console.log(

                    "Live order status:", order.status

                );

                scheduleRender();

            },

            error => {

                currentOrder = null;

                orderLoaded = false;

                listenerFailed = true;

                console.error(

                    "Order listener error:", error

                );

                showError(

                    "Unable to access order details."

                );

            }

        );


        // LIVE PAYMENT SUBMISSION LISTENER

        onValue(

            submissionRef,

            snapshot => {

                const previouslySubmitted = paymentSubmitted;

                paymentSubmitted = snapshot.exists();

                submissionLoaded = true;


                // RESET RETRY CONTROLS AFTER ADMIN ACTION

                if (

                    previouslySubmitted &&

                    !paymentSubmitted

                ) {

                    showRejectedPaymentOptions = false;

                    transactionInput.value = "";

                }

                scheduleRender();

            },

            error => {

                submissionLoaded = false;

                listenerFailed = true;

                console.error(

                    "Submission listener error:", error

                );

                showError(

                    "Unable to check payment submissions."

                );

            }

        );

    } catch (error) {

        console.error(

            "Firebase connection error:", error

        );

        showError(

            "Unable to connect to payment system."

        );

    }

}


// ========================================
// INITIALIZE PAYMENT SYSTEM
// ========================================

initializePayment();
