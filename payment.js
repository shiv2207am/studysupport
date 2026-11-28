
// ========================================
// STUDYSUPPORT LIVE PAYMENT SYSTEM
// ========================================

import {
    database,
    auth
} from "./firebase-config.js";

import {
    ref,
    onValue,
    push,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


// ========================================
// BUSINESS CONFIGURATION
// ========================================

const UPI_ID = "YOUR_UPI_ID@upi";

const RECEIVER_NAME = "YOUR_ACCOUNT_NAME";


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

const paymentCard =
    document.getElementById("payment-card");

const waitingCard =
    document.getElementById("payment-waiting");

const paymentError =
    document.getElementById("payment-error");

let currentOrder = null;


// ========================================
// PRICE FORMAT
// ========================================

function formatPrice(amount) {

    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

}


// ========================================
// ERROR SCREEN
// ========================================

function showError(message) {

    paymentCard.hidden = true;

    waitingCard.hidden = true;

    paymentError.hidden = false;

    paymentError.textContent = message;

}


// ========================================
// WAITING SCREEN
// ========================================

function showWaiting() {

    paymentError.hidden = true;

    paymentCard.hidden = true;

    waitingCard.hidden = false;

    document.getElementById("waiting-order-id")
        .textContent = orderID;

}


// ========================================
// APPROVED PAYMENT SCREEN
// ========================================

function showPayment(order) {

    const finalAmount = Number(order.finalAmount);

    const advanceAmount = Number(order.advanceAmount);

    if (
        !Number.isFinite(finalAmount) ||
        !Number.isFinite(advanceAmount) ||
        finalAmount <= 0 ||
        advanceAmount <= 0 ||
        advanceAmount > finalAmount
    ) {

        showError("Invalid approved payment amount.");

        return;

    }

    if (
        UPI_ID === "8401985669-1@naviaxis" ||
        RECEIVER_NAME === "SHIVAM PRAJAPATI" 
    ) {

        showError("UPI account is not configured.");

        return;

    }

    const remainingAmount =
        Math.round((finalAmount - advanceAmount) * 100) / 100;

    paymentError.hidden = true;

    waitingCard.hidden = true;

    paymentCard.hidden = false;


    // DISPLAY PAYMENT DETAILS

    document.getElementById("payment-order-id")
        .textContent = orderID;

    document.getElementById("final-amount")
        .textContent = formatPrice(finalAmount);

    document.getElementById("advance-amount")
        .textContent = formatPrice(advanceAmount);

    document.getElementById("remaining-amount")
        .textContent = formatPrice(remainingAmount);

    document.getElementById("payable-amount")
        .textContent = formatPrice(advanceAmount);

    document.getElementById("receiver-name")
        .textContent = RECEIVER_NAME;

    document.getElementById("receiver-upi")
        .textContent = UPI_ID;


    // GENERATE UPI LINK

    const upiParams = new URLSearchParams({

        pa: UPI_ID,

        pn: RECEIVER_NAME,

        am: advanceAmount.toFixed(2),

        cu: "INR",

        tn: "StudySupport " + orderID

    });

    const upiLink =
        "upi://pay?" + upiParams.toString();

    document.getElementById("upi-payment-link")
        .href = upiLink;

    document.getElementById("pay-button-text")
        .textContent =
            "Pay " + formatPrice(advanceAmount) + " via UPI";


    // GENERATE QR CODE

    const qrContainer =
        document.getElementById("payment-qr");

    qrContainer.innerHTML = "";

    qrContainer.hidden = false;

    try {

        new window.QRCode(qrContainer, {

            text: upiLink,

            width: 200,

            height: 200,

            colorDark: "#000000",

            colorLight: "#FFFFFF",

            correctLevel: window.QRCode.CorrectLevel.M

        });

    } catch (error) {

        qrContainer.hidden = true;

        document.getElementById("qr-message")
            .textContent =
                "QR unavailable. Please use the UPI ID.";

        console.error(error);

    }

}


// ========================================
// COPY UPI ID
// ========================================

document.getElementById("copy-upi")
    .addEventListener("click", async function () {

        try {

            await navigator.clipboard.writeText(UPI_ID);

            this.textContent = "UPI ID Copied!";

        } catch (error) {

            alert("UPI ID: " + UPI_ID);

        }

    });


// ========================================
// SUBMIT PAYMENT REFERENCE
// ========================================

document.getElementById("payment-confirmation-form")
    .addEventListener("submit", async function (event) {

        event.preventDefault();

        if (!currentOrder ||
            currentOrder.status !== "approved") {

            alert("Payment is not approved yet.");

            return;

        }

        const transactionID = document
            .getElementById("transaction-id")
            .value.trim();

        if (!/^[A-Za-z0-9-]{6,50}$/.test(transactionID)) {

            alert("Please enter a valid transaction reference.");

            return;

        }

        const button = this.querySelector(
            'button[type="submit"]'
        );

        button.disabled = true;

        try {

            await push(

                ref(
                    database,
                    "paymentSubmissions/" + orderID
                ),

                {

                    transactionId: transactionID,

                    submittedAt: serverTimestamp()

                }

            );

            alert(
                "Payment details submitted. Awaiting verification."
            );

            button.textContent = "Payment Details Submitted";

        } catch (error) {

            console.error(error);

            alert("Unable to submit payment details.");

            button.disabled = false;

        }

    });


// ========================================
// LIVE FIREBASE PAYMENT LISTENER
// ========================================

async function initializePayment() {

    try {

        if (!/^[A-Za-z0-9_-]{1,80}$/.test(orderID)) {

            showError("Invalid Order ID.");

            return;

        }

        await auth.authStateReady();

        if (!auth.currentUser) {

            showError(
                "Order session not found. Please use your original browser."
            );

            return;

        }

        const orderRef = ref(
            database,
            "orders/" + orderID
        );

        onValue(orderRef, snapshot => {

            if (!snapshot.exists()) {

                showError("Order not found.");

                return;

            }

            const order = snapshot.val();

            if (order.customerUid !== auth.currentUser.uid) {

                showError("You cannot access this order.");

                return;

            }

            currentOrder = order;

            console.log("Live order status:", order.status);

            if (order.status === "pending") {

                showWaiting();

            } else if (order.status === "approved") {

                showPayment(order);

            } else if (order.status === "payment_submitted") {

                showError("Payment is awaiting verification.");

            } else if (order.status === "paid") {

                showError("Payment has been verified.");

            } else if (order.status === "completed") {

                showError("Your order has been completed.");

            } else if (order.status === "cancelled") {

                showError("This order has been cancelled.");

            } else {

                showError("Unknown order status.");

            }

        }, error => {

            console.error("Firebase listener error:", error);

            showError("Unable to access order details.");

        });

    } catch (error) {

        console.error(error);

        showError("Unable to connect to payment system.");

    }

}

initializePayment();
