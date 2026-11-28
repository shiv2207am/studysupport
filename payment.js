
// ========================================
// STUDYSUPPORT UPI PAYMENT SYSTEM
// ========================================


// ========================================
// 1. BUSINESS CONFIGURATION
// ========================================

// ENTER YOUR ACTUAL UPI ID HERE

const UPI_ID = "8401985669-1@naviaxis";

// ENTER YOUR ACCOUNT HOLDER NAME HERE

const RECEIVER_NAME = "SHIVAM PRAJAPATI";

// BUSINESS WHATSAPP NUMBER

const BUSINESS_WHATSAPP = "918401985669";


// ========================================
// 2. READ PAYMENT LINK DETAILS
// ========================================

const params = new URLSearchParams(
    window.location.search
);

const orderID = (params.get("order") || "").trim();

const finalAmount = Number(params.get("total"));

const advanceAmount = Number(params.get("advance"));


// ========================================
// 3. HTML ELEMENTS
// ========================================

const paymentCard =
    document.getElementById("payment-card");

const paymentError =
    document.getElementById("payment-error");


// ========================================
// 4. ERROR HANDLING
// ========================================

function showError(message) {

    paymentCard.hidden = true;

    paymentError.hidden = false;

    paymentError.textContent = message;

}


// ========================================
// 5. PRICE FORMAT
// ========================================

function formatPrice(amount) {

    return "₹" + amount.toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

}


// ========================================
// 6. PAYMENT INITIALIZATION
// ========================================

function initializePayment() {

    if (
        !/^[A-Za-z0-9_-]{1,80}$/.test(orderID) ||
        !Number.isFinite(finalAmount) ||
        !Number.isFinite(advanceAmount) ||
        finalAmount <= 0 ||
        advanceAmount <= 0 ||
        advanceAmount > finalAmount ||
        finalAmount > 10000000
    ) {

        showError(
            "Invalid payment link. Please contact StudySupport."
        );

        return;

    }

    if (
        UPI_ID === "YOUR_UPI_ID@upi" ||
        RECEIVER_NAME === "YOUR_ACCOUNT_NAME" ||
        !/^[^\s@]+@[^\s@]+$/.test(UPI_ID)
    ) {

        showError(
            "Payment account is not configured."
        );

        return;

    }

    const remainingAmount =
        Math.round((finalAmount - advanceAmount) * 100) / 100;


    // DISPLAY PAYMENT INFORMATION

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


    // ========================================
    // 7. GENERATE UPI PAYMENT LINK
    // ========================================

    const upiParams = new URLSearchParams({

        pa: UPI_ID,

        pn: RECEIVER_NAME,

        am: advanceAmount.toFixed(2),

        cu: "INR",

        tn: "StudySupport " + orderID

    });

    const upiLink =
        "upi://pay?" + upiParams.toString();


    // CONNECT PAYMENT BUTTON

    document.getElementById("upi-payment-link")
        .href = upiLink;

    document.getElementById("pay-button-text")
        .textContent =
            "Pay " + formatPrice(advanceAmount) + " via UPI";


    // ========================================
    // 8. GENERATE SCANNABLE QR CODE
    // ========================================

    const qrContainer =
        document.getElementById("payment-qr");

    qrContainer.innerHTML = "";

    if (typeof QRCode !== "undefined") {

        try {

            new QRCode(qrContainer, {

                text: upiLink,

                width: 200,

                height: 200,

                colorDark: "#000000",

                colorLight: "#FFFFFF",

                correctLevel: QRCode.CorrectLevel.M

            });

        } catch (error) {

            qrContainer.hidden = true;

            document.getElementById("qr-message")
                .textContent =
                    "QR unavailable. Use the UPI ID or payment button.";

        }

    } else {

        qrContainer.hidden = true;

        document.getElementById("qr-message")
            .textContent =
                "QR library unavailable. Copy the UPI ID to pay.";

    }


    // ========================================
    // 9. COPY UPI ID
    // ========================================

    document.getElementById("copy-upi")
        .addEventListener("click", async function () {

            try {

                await navigator.clipboard.writeText(UPI_ID);

                this.textContent = "UPI ID Copied!";

            } catch (error) {

                alert("Copy this UPI ID: " + UPI_ID);

            }

        });


    // ========================================
    // 10. SUBMIT PAYMENT DETAILS
    // ========================================

    document.getElementById("payment-confirmation-form")
        .addEventListener("submit", function (event) {

            event.preventDefault();

            const transactionID = document
                .getElementById("transaction-id")
                .value.trim();

            if (!/^[A-Za-z0-9-]{6,50}$/.test(transactionID)) {

                alert("Please enter a valid transaction reference.");

                return;

            }

            const message = `*STUDYSUPPORT PAYMENT SUBMISSION*

Order ID: ${orderID}

Final Order Amount: ${formatPrice(finalAmount)}

Expected Advance: ${formatPrice(advanceAmount)}

Transaction ID / UTR: ${transactionID}

Payment Method: UPI

Payment Status: Awaiting Verification

Please verify my payment and confirm my order.

Thank you!`;

            const whatsappURL =
                `https://wa.me/${BUSINESS_WHATSAPP}?text=${encodeURIComponent(message)}`;

            window.location.href = whatsappURL;

        });


    // DISPLAY PAYMENT PAGE

    paymentError.hidden = true;

    paymentCard.hidden = false;

}


// START PAYMENT SYSTEM

initializePayment();
