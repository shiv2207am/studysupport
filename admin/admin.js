
// ========================================
// STUDYSUPPORT ADMIN DASHBOARD
// ========================================

import {
    database,
    auth,
    ADMIN_UID
} from "../firebase-config.js";

import {
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    setPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
    ref,
    onValue,
    runTransaction,
    get,
    update,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";


// ========================================
// HTML ELEMENTS
// ========================================

const $ = id => document.getElementById(id);

const loginSection = $("login-section");
const dashboard = $("dashboard");
const loginForm = $("login-form");
const loginError = $("login-error");
const ordersContainer = $("orders-container");

let orders = {};
let records = {};
let paymentSubmissions = {};
let subscriptions = [];

const processingPayments = new Set();


// ========================================
// HELPER FUNCTIONS
// ========================================

function money(amount) {

    return Number(amount || 0).toLocaleString("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    });

}

function escapeHTML(value) {

    const element = document.createElement("div");

    element.textContent = String(value ?? "");

    return element.innerHTML
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

}

function formatDate(timestamp) {

    if (!timestamp) return "--";

    return new Date(timestamp).toLocaleString("en-IN");

}

function isAdmin() {

    return auth.currentUser?.uid === ADMIN_UID;

}

function validAmount(amount) {

    return Number.isFinite(amount) &&
        amount > 0 &&
        amount <= 10000000 &&
        Math.abs(amount * 100 -
            Math.round(amount * 100)) < 0.000001;

}

function stopListeners() {

    subscriptions.forEach(unsubscribe => unsubscribe());

    subscriptions = [];

}


// ========================================
// ADMIN LOGIN
// ========================================

loginForm.addEventListener("submit", async event => {

    event.preventDefault();

    loginError.textContent = "";

    const email = $("admin-email").value.trim();
    const password = $("admin-password").value;

    const button = loginForm.querySelector("button");

    button.disabled = true;
    button.textContent = "Signing In...";

    try {

        await setPersistence(
            auth,
            browserSessionPersistence
        );

        const result = await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        if (result.user.uid !== ADMIN_UID) {

            await signOut(auth);

            throw new Error("Unauthorized admin account.");

        }

        loginForm.reset();

    } catch (error) {

        console.error("Login error:", error);

        loginError.textContent =
            "Login failed. Check your admin credentials.";

    } finally {

        button.disabled = false;

        button.innerHTML =
            '<i class="fa-solid fa-right-to-bracket"></i> Login';

    }

});


// ========================================
// AUTHENTICATION STATE
// ========================================

onAuthStateChanged(auth, user => {

    stopListeners();

    orders = {};
    records = {};
    paymentSubmissions = {};

    processingPayments.clear();

    if (user && user.uid === ADMIN_UID) {

        loginSection.hidden = true;
        dashboard.hidden = false;

        loadOrders();
        loadPaymentSubmissions();
        loadPaymentRecords();

    } else {

        dashboard.hidden = true;
        loginSection.hidden = false;

        ordersContainer.textContent = "";

        $("payment-submissions").textContent = "";

        $("payment-records").textContent = "";

    }

});


// ========================================
// ADMIN LOGOUT
// ========================================

$("logout-btn").addEventListener("click", async () => {

    try {

        await signOut(auth);

    } catch (error) {

        console.error("Logout error:", error);

        alert("Unable to logout.");

    }

});


// ========================================
// LOAD CUSTOMER ORDERS
// ========================================

function loadOrders() {

    const unsubscribe = onValue(

        ref(database, "orders"),

        snapshot => {

            orders = snapshot.val() || {};

            renderOrders();
            renderPaymentSubmissions();
            updateStatistics();

        },

        error => {

            console.error(error);

            ordersContainer.textContent =
                "Unable to load customer orders.";

        }

    );

    subscriptions.push(unsubscribe);

}


// ========================================
// ORDER STATUS
// ========================================

function getStatusLabel(status) {

    const labels = {

        pending: "Pending Approval",
        approved: "Payment Approved",
        payment_submitted: "Awaiting Verification",
        paid: "Advance Verified",
        completed: "Completed",
        cancelled: "Cancelled"

    };

    return labels[status] || "Unknown";

}


// ========================================
// RENDER CUSTOMER ORDERS
// ========================================

function renderOrders() {

    ordersContainer.innerHTML = "";

    const orderList = Object.entries(orders)
        .sort((a, b) =>
            Number(b[1].createdAt || 0) -
            Number(a[1].createdAt || 0)
        );

    if (orderList.length === 0) {

        ordersContainer.textContent =
            "No customer orders available.";

        return;

    }

    orderList.forEach(([orderID, order]) => {

        const card = document.createElement("div");

        card.className = "order-card";

        const services = Object.values(
            order.services || {}
        ).map(service => `

            <div class="info-row">

                <span>

                    ${escapeHTML(service.name)}
                    × ${escapeHTML(service.quantity)}

                </span>

                <strong>

                    ${money(service.amount)}

                </strong>

            </div>

        `).join("");

        card.innerHTML = `

            <div class="order-top">

                <h3>${escapeHTML(orderID)}</h3>

                <span class="status ${escapeHTML(order.status)}">

                    ${getStatusLabel(order.status)}

                </span>

            </div>

            <div class="info-row">

                <span>Customer Name</span>

                <strong>
                    ${escapeHTML(order.customerName)}
                </strong>

            </div>

            <div class="info-row">

                <span>WhatsApp Number</span>

                <strong>
                    ${escapeHTML(order.customerPhone)}
                </strong>

            </div>

            <div class="info-row">

                <span>Deadline</span>

                <strong>
                    ${escapeHTML(order.deadline || "Not specified")}
                </strong>

            </div>

            <div class="info-row">

                <span>Order Created</span>

                <strong>
                    ${formatDate(order.createdAt)}
                </strong>

            </div>

            <div class="order-services">

                <h4>Selected Services</h4>

                ${services || "No services listed."}

            </div>

            <div class="info-row">

                <span>Requirements</span>

                <strong>

                    ${escapeHTML(
                        order.requirements || "None"
                    )}

                </strong>

            </div>

            <div class="info-row">

                <span>Estimated Total</span>

                <strong>

                    ${money(order.estimatedTotal)}

                </strong>

            </div>

            <div class="order-action-area"></div>

        `;

        const actionArea =
            card.querySelector(".order-action-area");

        if (order.status === "pending") {

            renderApprovalForm(
                actionArea,
                orderID,
                order
            );

        } else if (

            order.status === "approved" ||
            order.status === "payment_submitted" ||
            order.status === "paid" ||
            order.status === "completed"

        ) {

            const verifiedAmount = Object.values(records)
                .filter(record => record.orderID === orderID)
                .reduce(
                    (sum, record) =>
                        sum + Number(record.amount || 0),
                    0
                );

            const remaining = Math.max(
                0,
                Number(order.finalAmount || 0) -
                verifiedAmount
            );

            actionArea.innerHTML = `

                <div class="approved-message">

                    <div class="info-row">

                        <span>Final Amount</span>

                        <strong>
                            ${money(order.finalAmount)}
                        </strong>

                    </div>

                    <div class="info-row">

                        <span>Requested Advance</span>

                        <strong>
                            ${money(order.advanceAmount)}
                        </strong>

                    </div>

                    <div class="info-row">

                        <span>Verified Amount</span>

                        <strong>
                            ${money(verifiedAmount)}
                        </strong>

                    </div>

                    <div class="info-row">

                        <span>Outstanding Balance</span>

                        <strong>
                            ${money(remaining)}
                        </strong>

                    </div>

                    <p class="${
                        order.status === "paid"
                            ? "payment-verified"
                            : "payment-pending"
                    }">

                        ${order.status === "paid"
                            ? "Advance payment verified."
                            : order.status === "completed"
                            ? "Order completed."
                            : paymentSubmissions[orderID]?.advance
                            ? "UTR submitted. Check Payment Submissions."
                            : "Awaiting customer payment."}

                    </p>

                </div>

            `;

            if (order.paymentRejectionReason &&
                order.status === "approved") {

                const message = document.createElement("p");

                message.className = "payment-rejected";

                message.textContent =
                    "Last rejection: " +
                    order.paymentRejectionReason;

                actionArea.appendChild(message);

            }

        }

        ordersContainer.appendChild(card);

    });

}


// ========================================
// PAYMENT APPROVAL FORM
// ========================================

function renderApprovalForm(container, orderID, order) {

    container.innerHTML = `

        <form class="approval-form">

            <h4>Approve Payment Amount</h4>

            <div class="amount-grid">

                <div class="form-group">

                    <label>Final Order Amount (₹)</label>

                    <input
                        type="number"
                        class="final-input"
                        min="0.01"
                        max="10000000"
                        step="0.01"
                        value="${Number(order.estimatedTotal || 0)}"
                        required
                    >

                </div>

                <div class="form-group">

                    <label>Advance Amount (₹)</label>

                    <input
                        type="number"
                        class="advance-input"
                        min="0.01"
                        max="10000000"
                        step="0.01"
                        placeholder="Enter advance"
                        required
                    >

                </div>

            </div>

            <div class="balance-display">

                Remaining After Advance:

                <strong class="remaining-value">

                    ${money(order.estimatedTotal)}

                </strong>

            </div>

            <button type="submit" class="btn approve-btn">

                <i class="fa-solid fa-check"></i>

                Approve Payment

            </button>

        </form>

    `;

    const form =
        container.querySelector(".approval-form");

    const finalInput =
        form.querySelector(".final-input");

    const advanceInput =
        form.querySelector(".advance-input");

    const remainingValue =
        form.querySelector(".remaining-value");

    const button = form.querySelector("button");

    function calculateBalance() {

        const finalAmount = Number(finalInput.value);
        const advanceAmount = Number(advanceInput.value);

        remainingValue.textContent = money(
            Math.max(0, finalAmount - advanceAmount)
        );

    }

    finalInput.addEventListener(
        "input",
        calculateBalance
    );

    advanceInput.addEventListener(
        "input",
        calculateBalance
    );

    form.addEventListener("submit", async event => {

        event.preventDefault();

        if (!isAdmin()) return;

        const finalAmount = Number(finalInput.value);
        const advanceAmount = Number(advanceInput.value);

        if (

            !validAmount(finalAmount) ||
            !validAmount(advanceAmount) ||
            advanceAmount > finalAmount

        ) {

            alert("Please enter valid payment amounts.");

            return;

        }

        if (!confirm(

            "Approve this payment?\n\n" +
            "Final Amount: " + money(finalAmount) + "\n" +
            "Advance: " + money(advanceAmount)

        )) return;

        button.disabled = true;

        button.textContent = "Approving...";

        try {

            const result = await runTransaction(

                ref(database, "orders/" + orderID),

                current => {

                    if (!current ||
                        current.status !== "pending") {

                        return;

                    }

                    return {

                        ...current,

                        finalAmount,

                        advanceAmount,

                        status: "approved"

                    };

                },

                { applyLocally: false }

            );

            if (!result.committed) {

                throw new Error(
                    "Order has already been updated."
                );

            }

            alert(

                "Payment approved successfully!\n" +
                "Customer QR is now ready."

            );

        } catch (error) {

            console.error("Approval error:", error);

            alert(
                "Unable to approve payment.\n" +
                error.message
            );

        } finally {

            button.disabled = false;

            button.innerHTML =
                '<i class="fa-solid fa-check"></i> Approve Payment';

        }

    });

}


// ========================================
// LOAD PAYMENT SUBMISSIONS
// ========================================

function loadPaymentSubmissions() {

    const unsubscribe = onValue(

        ref(database, "paymentSubmissions"),

        snapshot => {

            paymentSubmissions = snapshot.val() || {};

            renderPaymentSubmissions();

            renderOrders();

        },

        error => {

            console.error(error);

            $("payment-submissions").textContent =
                "Unable to load payment submissions.";

        }

    );

    subscriptions.push(unsubscribe);

}


// ========================================
// RENDER PAYMENT SUBMISSIONS
// ========================================

function renderPaymentSubmissions() {

    const container = $("payment-submissions");

    container.innerHTML = "";

    let count = 0;

    Object.entries(paymentSubmissions)
        .forEach(([orderID, submissions]) => {

            const order = orders[orderID];

            const payment = submissions.advance;

            if (!order || !payment) return;

            if (order.status !== "approved") return;

            count++;

            const card = document.createElement("div");

            card.className = "submission-card";

            const remainingAmount = Math.max(

                0,

                Number(order.finalAmount) -
                Number(order.advanceAmount)

            );

            card.innerHTML = `

                <h3>${escapeHTML(orderID)}</h3>

                <div class="info-row">

                    <span>Customer Name</span>

                    <strong>

                        ${escapeHTML(order.customerName)}

                    </strong>

                </div>

                <div class="info-row">

                    <span>WhatsApp Number</span>

                    <strong>

                        ${escapeHTML(order.customerPhone)}

                    </strong>

                </div>

                <div class="info-row">

                    <span>Final Order Amount</span>

                    <strong>

                        ${money(order.finalAmount)}

                    </strong>

                </div>

                <div class="info-row">

                    <span>Expected Advance</span>

                    <strong class="transaction-value">

                        ${money(order.advanceAmount)}

                    </strong>

                </div>

                <div class="info-row">

                    <span>Transaction ID / UTR</span>

                    <strong class="transaction-value">

                        ${escapeHTML(payment.transactionId)}

                        <button
                            type="button"
                            class="copy-utr-btn"
                            title="Copy UTR"
                            aria-label="Copy UTR"
                        >

                            <i class="fa-solid fa-copy"></i>

                        </button>

                    </strong>

                </div>

                <div class="info-row">

                    <span>Remaining After Verification</span>

                    <strong>

                        ${money(remainingAmount)}

                    </strong>

                </div>

                <div class="info-row">

                    <span>Submitted At</span>

                    <strong>

                        ${formatDate(payment.submittedAt)}

                    </strong>

                </div>

                <p class="payment-pending">

                    <i class="fa-solid fa-clock"></i>

                    Awaiting Manual Verification

                </p>

                <div class="payment-actions">

                    <button type="button" class="verify-btn">

                        <i class="fa-solid fa-check-circle"></i>

                        Verify Payment

                    </button>

                    <button type="button" class="reject-btn">

                        <i class="fa-solid fa-xmark"></i>

                        Reject Payment

                    </button>

                </div>

            `;

            const verifyButton =
                card.querySelector(".verify-btn");

            const rejectButton =
                card.querySelector(".reject-btn");

            const copyButton =
                card.querySelector(".copy-utr-btn");

            verifyButton.disabled =
                processingPayments.has(orderID);

            rejectButton.disabled =
                processingPayments.has(orderID);


            // COPY UTR

            copyButton.addEventListener("click", async () => {

                try {

                    await navigator.clipboard.writeText(
                        payment.transactionId
                    );

                    copyButton.innerHTML =
                        '<i class="fa-solid fa-check"></i>';

                    setTimeout(() => {

                        copyButton.innerHTML =
                            '<i class="fa-solid fa-copy"></i>';

                    }, 2000);

                } catch (error) {

                    alert("UTR: " + payment.transactionId);

                }

            });


            // VERIFY PAYMENT

            verifyButton.addEventListener("click", () => {

                verifyPayment(
                    orderID,
                    payment.transactionId,
                    payment.submittedAt
                );

            });


            // REJECT PAYMENT

            rejectButton.addEventListener("click", () => {

                rejectPayment(
                    orderID,
                    payment.transactionId,
                    payment.submittedAt
                );

            });

            container.appendChild(card);

        });

    if (count === 0) {

        container.textContent =
            "No pending payment submissions.";

    }

}


// ========================================
// VERIFY PAYMENT
// ========================================

async function verifyPayment(
    orderID,
    expectedUTR,
    expectedTimestamp
) {

    if (!isAdmin()) return;

    if (processingPayments.has(orderID)) return;

    processingPayments.add(orderID);

    renderPaymentSubmissions();

    try {

        const [orderSnapshot, paymentSnapshot] =
            await Promise.all([

                get(ref(
                    database,
                    "orders/" + orderID
                )),

                get(ref(
                    database,
                    "paymentSubmissions/" +
                    orderID + "/advance"
                ))

            ]);

        const order = orderSnapshot.val();

        const payment = paymentSnapshot.val();

        if (!order || order.status !== "approved") {

            throw new Error(
                "Order is not awaiting payment."
            );

        }

        if (

            !payment ||
            payment.transactionId !== expectedUTR ||
            payment.submittedAt !== expectedTimestamp

        ) {

            throw new Error(
                "Payment submission has changed."
            );

        }

        const transactionID =
            payment.transactionId.trim().toUpperCase();

        if (!/^[A-Z0-9-]{6,50}$/.test(transactionID)) {

            throw new Error("Invalid transaction reference.");

        }

        const amount = Number(order.advanceAmount);

        if (

            !validAmount(amount) ||
            !validAmount(Number(order.finalAmount)) ||
            amount > Number(order.finalAmount)

        ) {

            throw new Error("Invalid payment amount.");

        }


        // DUPLICATE TRANSACTION CHECK

        const recordSnapshot = await get(

            ref(
                database,
                "paymentRecords/" + transactionID
            )

        );

        if (recordSnapshot.exists()) {

            throw new Error(

                "This transaction ID has already " +
                "been verified."

            );

        }


        // DUPLICATE ORDER PAYMENT CHECK

        const allRecordsSnapshot = await get(

            ref(database, "paymentRecords")

        );

        const existingRecords =
            allRecordsSnapshot.val() || {};

        const alreadyVerified = Object.values(
            existingRecords
        ).some(record =>

            record.orderID === orderID &&
            record.paymentType === "advance"

        );

        if (alreadyVerified) {

            throw new Error(
                "Advance payment already verified for this order."
            );

        }


        // MANUAL BANK VERIFICATION

        const confirmed = confirm(

            "CONFIRM PAYMENT VERIFICATION\n\n" +

            "Order ID: " + orderID + "\n" +

            "Customer: " + order.customerName + "\n" +

            "Transaction ID: " + transactionID + "\n" +

            "Received Amount: " + money(amount) + "\n\n" +

            "Click OK only if you have confirmed " +
            "this exact transaction and amount " +
            "in your Slice account."

        );

        if (!confirmed) return;


        // ATOMIC FIREBASE UPDATE

        const updates = {};

        updates[
            "paymentRecords/" + transactionID
        ] = {

            orderID: orderID,

            transactionId: transactionID,

            amount: amount,

            verifiedAt: serverTimestamp(),

            verifiedBy: ADMIN_UID,

            paymentType: "advance"

        };

        updates[
            "orders/" + orderID + "/status"
        ] = "paid";

        updates[
            "orders/" + orderID + "/verifiedAt"
        ] = serverTimestamp();

        updates[
            "orders/" + orderID +
            "/paymentRejectionReason"
        ] = null;

        updates[
            "paymentSubmissions/" +
            orderID + "/advance"
        ] = null;

        await update(ref(database), updates);

        alert(

            "Payment Verified Successfully!\n\n" +

            "Received: " + money(amount) + "\n" +

            "Remaining: " + money(
                Math.max(
                    0,
                    Number(order.finalAmount) - amount
                )
            )

        );

    } catch (error) {

        console.error("Verification error:", error);

        alert(

            "Payment verification failed.\n\n" +

            error.message

        );

    } finally {

        processingPayments.delete(orderID);

        renderPaymentSubmissions();

    }

}


// ========================================
// REJECT PAYMENT
// ========================================

async function rejectPayment(
    orderID,
    expectedUTR,
    expectedTimestamp
) {

    if (!isAdmin()) return;

    if (processingPayments.has(orderID)) return;

    const input = prompt(

        "Enter payment rejection reason:",

        "Payment not found. Please check your transaction ID."

    );

    if (input === null) return;

    const reason = input.trim();

    if (!reason || reason.length > 300) {

        alert("Enter a reason of 1–300 characters.");

        return;

    }

    processingPayments.add(orderID);

    renderPaymentSubmissions();

    try {

        const [orderSnapshot, paymentSnapshot] =
            await Promise.all([

                get(ref(
                    database,
                    "orders/" + orderID
                )),

                get(ref(
                    database,
                    "paymentSubmissions/" +
                    orderID + "/advance"
                ))

            ]);

        const order = orderSnapshot.val();

        const payment = paymentSnapshot.val();

        if (!order || order.status !== "approved") {

            throw new Error(

                "Order is no longer awaiting verification."

            );

        }

        if (

            !payment ||
            payment.transactionId !== expectedUTR ||
            payment.submittedAt !== expectedTimestamp

        ) {

            throw new Error(

                "Payment submission has changed."

            );

        }

        const updates = {};

        updates[
            "orders/" + orderID +
            "/paymentRejectionReason"
        ] = reason;

        updates[
            "paymentSubmissions/" +
            orderID + "/advance"
        ] = null;

        await update(ref(database), updates);

        alert(

            "Payment submission rejected.\n" +

            "Customer can submit the correct UTR again."

        );

    } catch (error) {

        console.error("Rejection error:", error);

        alert(

            "Unable to reject payment.\n\n" +

            error.message

        );

    } finally {

        processingPayments.delete(orderID);

        renderPaymentSubmissions();

    }

}


// ========================================
// LOAD VERIFIED PAYMENT RECORDS
// ========================================

function loadPaymentRecords() {

    const unsubscribe = onValue(

        ref(database, "paymentRecords"),

        snapshot => {

            records = snapshot.val() || {};

            renderPaymentRecords();

            renderOrders();

            updateStatistics();

        },

        error => {

            console.error(error);

            $("payment-records").innerHTML = `

                <tr>

                    <td colspan="4">

                        Unable to load payment records.

                    </td>

                </tr>

            `;

        }

    );

    subscriptions.push(unsubscribe);

}


// ========================================
// RENDER VERIFIED PAYMENT HISTORY
// ========================================

function renderPaymentRecords() {

    const container = $("payment-records");

    container.innerHTML = "";

    const recordList = Object.values(records)
        .sort((a, b) =>

            Number(b.verifiedAt || 0) -
            Number(a.verifiedAt || 0)

        );

    if (recordList.length === 0) {

        container.innerHTML = `

            <tr>

                <td colspan="4">

                    No verified payments available.

                </td>

            </tr>

        `;

        return;

    }

    recordList.forEach(record => {

        const row = document.createElement("tr");

        row.innerHTML = `

            <td>

                ${escapeHTML(record.orderID)}

            </td>

            <td title="${escapeHTML(
                formatDate(record.verifiedAt)
            )}">

                ${escapeHTML(record.transactionId)}

            </td>

            <td>

                ${money(record.amount)}

            </td>

            <td>

                <span class="payment-verified">

                    <i class="fa-solid fa-circle-check"></i>

                    Verified

                </span>

            </td>

        `;

        container.appendChild(row);

    });

}


// ========================================
// DASHBOARD STATISTICS
// ========================================

function updateStatistics() {

    const orderList = Object.entries(orders);

    const recordList = Object.values(records);

    const totalOrders = orderList.length;

    const pendingOrders = orderList.filter(

        ([orderID, order]) =>
            order.status === "pending"

    ).length;

    const receivedAmount = recordList.reduce(

        (total, record) =>

            total + Number(record.amount || 0),

        0

    );

    let outstandingAmount = 0;

    orderList.forEach(([orderID, order]) => {

        if (

            order.status === "cancelled" ||
            order.status === "pending"

        ) return;

        const finalAmount =
            Number(order.finalAmount || 0);

        const paidAmount = recordList

            .filter(record =>
                record.orderID === orderID
            )

            .reduce(

                (total, record) =>
                    total + Number(record.amount || 0),

                0

            );

        outstandingAmount += Math.max(

            0,

            finalAmount - paidAmount

        );

    });

    $("total-orders").textContent =
        totalOrders;

    $("pending-orders").textContent =
        pendingOrders;

    $("received-amount").textContent =
        money(receivedAmount);

    $("outstanding-amount").textContent =
        money(outstandingAmount);

}

console.log("StudySupport Admin Dashboard Initialized.");
