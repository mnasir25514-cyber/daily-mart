/* =========================================================
   DAILY MART
   Receipt + WhatsApp Order System
   Frontend Only
========================================================= */


/* =========================================================
   SETTINGS
========================================================= */

/*
   IMPORTANT:
   Replace this number with the shop's WhatsApp number.

   Use country code WITHOUT:
   + sign
   spaces
   brackets
   or leading 0

   Example for Pakistan:

   923141322340
*/

const SHOP_WHATSAPP_NUMBER = "923141322340";


/* =========================================================
   DOM
========================================================= */

const receiptContent =
    document.getElementById("receiptContent");


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    renderReceipt();

});


/* =========================================================
   GET ORDER
========================================================= */

function getOrder() {

    try {

        const savedOrder =
            localStorage.getItem(
                "dailyMartOrder"
            );


        if (!savedOrder) {
            return null;
        }


        const order =
            JSON.parse(savedOrder);


        if (
            !order ||
            !Array.isArray(order.items) ||
            order.items.length === 0
        ) {

            return null;

        }


        return order;

    } catch (error) {

        console.error(
            "Unable to read order:",
            error
        );

        return null;

    }

}


/* =========================================================
   RENDER RECEIPT
========================================================= */

function renderReceipt() {

    if (!receiptContent) {
        return;
    }


    const order =
        getOrder();


    /*
       No order available
    */

    if (!order) {

        receiptContent.innerHTML = `

            <div class="empty-order">

                <h2>
                    No Order Found
                </h2>

                <p>
                    There is no active order to display.
                </p>

                <a
                    href="index.html"
                    class="empty-order-btn"
                >
                    Back to DAILY MART
                </a>

            </div>

        `;

        return;

    }


    const orderDate =
        formatDate(
            order.createdAt
        );


    const orderNumber =
        generateOrderNumber(
            order.createdAt
        );


    const total =
        calculateOrderTotal(
            order.items
        );


    receiptContent.innerHTML = `

        <!-- =====================================
             ORDER INFORMATION
        ====================================== -->

        <div class="order-info">

            <div class="order-info-box">

                <span class="order-info-label">
                    Order Number
                </span>

                <span class="order-info-value">
                    ${escapeHTML(orderNumber)}
                </span>

            </div>


            <div class="order-info-box">

                <span class="order-info-label">
                    Date
                </span>

                <span class="order-info-value">
                    ${escapeHTML(orderDate)}
                </span>

            </div>

        </div>


        <!-- =====================================
             ORDER ITEMS
        ====================================== -->

        <h3 class="receipt-section-title">
            Your Items
        </h3>


        <div class="receipt-items">

            ${order.items.map(
                item => renderReceiptItem(item)
            ).join("")}

        </div>


        <!-- =====================================
             TOTAL
        ====================================== -->

        <div class="receipt-total-box">

            <div class="receipt-total-row">

                <span class="receipt-total-label">
                    Total Amount
                </span>

                <span class="receipt-total-value">
                    PKR ${formatPrice(total)}
                </span>

            </div>

        </div>


        <!-- =====================================
             CUSTOMER INFORMATION
        ====================================== -->

        <div class="customer-section">

            <h3 class="receipt-section-title">
                Delivery Information
            </h3>


            <form
                class="customer-form"
                id="customerForm"
            >

                <div class="customer-field">

                    <label for="customerName">
                        Customer Name
                    </label>

                    <input
                        type="text"
                        id="customerName"
                        name="customerName"
                        placeholder="Enter your name"
                        autocomplete="name"
                        required
                    >

                </div>


                <div class="customer-field">

                    <label for="customerPhone">
                        Phone Number
                    </label>

                    <input
                        type="tel"
                        id="customerPhone"
                        name="customerPhone"
                        placeholder="03XXXXXXXXX"
                        autocomplete="tel"
                        inputmode="tel"
                        required
                    >

                </div>


                <div class="customer-field">

                    <label for="deliveryAddress">
                        Delivery Address
                    </label>

                    <textarea
                        id="deliveryAddress"
                        name="deliveryAddress"
                        placeholder="Enter your complete delivery address"
                        autocomplete="street-address"
                        required
                    ></textarea>

                </div>


                <!-- =================================
                     BUTTONS
                ================================== -->

                <div class="receipt-actions">

                    <button
                        type="submit"
                        class="receipt-action-btn whatsapp-btn"
                    >
                        Send Order on WhatsApp
                    </button>


                    <button
                        type="button"
                        class="receipt-action-btn back-btn"
                        id="backToShopBtn"
                    >
                        Back to Shop
                    </button>

                </div>

            </form>


            <div
                class="receipt-message"
                id="receiptMessage"
            ></div>

        </div>

    `;


    setupReceiptEvents();

}


/* =========================================================
   RENDER INDIVIDUAL RECEIPT ITEM
========================================================= */

function renderReceiptItem(item) {

    const name =
        escapeHTML(
            item.name || "Product"
        );


    const size =
        escapeHTML(
            item.size || "Regular"
        );


    const quantity =
        Number(item.quantity) || 1;


    const price =
        Number(item.price) || 0;


    const itemTotal =
        price * quantity;


    return `

        <div class="receipt-item">

            <div>

                <div class="receipt-item-name">
                    ${name}
                </div>

                <div class="receipt-item-details">

                    Size:
                    ${size}

                    &nbsp; | &nbsp;

                    Qty:
                    ${quantity}

                </div>

            </div>


            <div class="receipt-item-price">

                PKR ${formatPrice(itemTotal)}

            </div>

        </div>

    `;

}


/* =========================================================
   RECEIPT EVENTS
========================================================= */

function setupReceiptEvents() {

    const customerForm =
        document.getElementById(
            "customerForm"
        );


    const backButton =
        document.getElementById(
            "backToShopBtn"
        );


    /*
       Submit order
    */

    if (customerForm) {

        customerForm.addEventListener(
            "submit",
            handleOrderSubmit
        );

    }


    /*
       Back to shop
    */

    if (backButton) {

        backButton.addEventListener(
            "click",
            () => {

                window.location.href =
                    "index.html";

            }
        );

    }


    /*
       Load previously entered customer
       information if available.
    */

    loadCustomerInformation();

}


/* =========================================================
   HANDLE ORDER SUBMIT
========================================================= */

function handleOrderSubmit(event) {

    event.preventDefault();


    const order =
        getOrder();


    if (!order) {

        showMessage(
            "Your order could not be found. Please go back and create the order again.",
            "error"
        );

        return;

    }


    const customerName =
        getInputValue(
            "customerName"
        );


    const customerPhone =
        getInputValue(
            "customerPhone"
        );


    const deliveryAddress =
        getInputValue(
            "deliveryAddress"
        );


    /*
       Validation
    */

    if (!customerName) {

        showMessage(
            "Please enter your name.",
            "error"
        );

        return;

    }


    if (!customerPhone) {

        showMessage(
            "Please enter your phone number.",
            "error"
        );

        return;

    }


    if (!isValidPhoneNumber(customerPhone)) {

        showMessage(
            "Please enter a valid phone number.",
            "error"
        );

        return;

    }


    if (!deliveryAddress) {

        showMessage(
            "Please enter your delivery address.",
            "error"
        );

        return;

    }


    /*
       Save customer information locally
       so refreshing the receipt doesn't
       erase it.
    */

    saveCustomerInformation(
        customerName,
        customerPhone,
        deliveryAddress
    );


    /*
       Create WhatsApp message
    */

    const message =
        createWhatsAppMessage(
            order,
            customerName,
            customerPhone,
            deliveryAddress
        );


    /*
       Open WhatsApp
    */

    openWhatsApp(
        message
    );

}


/* =========================================================
   CREATE WHATSAPP MESSAGE
========================================================= */

function createWhatsAppMessage(
    order,
    customerName,
    customerPhone,
    deliveryAddress
) {

    const total =
        calculateOrderTotal(
            order.items
        );


    const orderNumber =
        generateOrderNumber(
            order.createdAt
        );


    /*
       IMPORTANT:

       We create NORMAL readable text here.

       encodeURIComponent() happens ONLY
       when creating the WhatsApp URL.

       This prevents %0A etc. from
       appearing inside the actual message.
    */

    let message = "";


    message +=
        "DAILY MART - NEW ORDER\n";

    message +=
        "============================\n\n";


    message +=
        "Order Number: " +
        orderNumber +
        "\n";


    message +=
        "Date: " +
        formatDate(order.createdAt) +
        "\n\n";


    message +=
        "CUSTOMER DETAILS\n";

    message +=
        "----------------------------\n";


    message +=
        "Name: " +
        customerName +
        "\n";


    message +=
        "Phone: " +
        customerPhone +
        "\n";


    message +=
        "Address: " +
        deliveryAddress +
        "\n\n";


    message +=
        "ORDER DETAILS\n";

    message +=
        "----------------------------\n";


    /*
       Add every product
    */

    order.items.forEach(
        (item, index) => {

            const quantity =
                Number(item.quantity) || 1;


            const price =
                Number(item.price) || 0;


            const itemTotal =
                quantity * price;


            message +=
                (index + 1) +
                ". " +
                item.name +
                "\n";


            message +=
                "   Size: " +
                item.size +
                "\n";


            message +=
                "   Quantity: " +
                quantity +
                "\n";


            message +=
                "   Price: PKR " +
                formatPrice(price) +
                "\n";


            message +=
                "   Subtotal: PKR " +
                formatPrice(itemTotal) +
                "\n\n";

        }
    );


    message +=
        "============================\n";


    message +=
        "TOTAL: PKR " +
        formatPrice(total) +
        "\n";


    message +=
        "Payment: Cash on Delivery\n";


    message +=
        "============================\n\n";


    message +=
        "Thank you for shopping with DAILY MART!";


    return message;

}


/* =========================================================
   OPEN WHATSAPP
========================================================= */

function openWhatsApp(message) {

    /*
       Validate the shop WhatsApp number
    */

    if (
        !SHOP_WHATSAPP_NUMBER ||
        SHOP_WHATSAPP_NUMBER ===
            "923001234567"
    ) {

        showMessage(
            "Please add the shop's WhatsApp number inside receipt.js first.",
            "error"
        );

        return;

    }


    /*
       Properly encode the complete message
       for the URL.

       WhatsApp will decode it back into
       readable text.
    */

    const encodedMessage =
        encodeURIComponent(message);


    const whatsappURL =
        `https://wa.me/${SHOP_WHATSAPP_NUMBER}?text=${encodedMessage}`;


    /*
       Open WhatsApp in a new tab/window.
    */

    const whatsappWindow =
        window.open(
            whatsappURL,
            "_blank"
        );


    /*
       Some browsers can block popups.
    */

    if (!whatsappWindow) {

        showMessage(
            "WhatsApp was blocked by your browser. Please allow pop-ups and try again.",
            "error"
        );

        return;

    }


    showMessage(
        "Your order has been prepared. WhatsApp is opening with the complete order details.",
        "success"
    );

}


/* =========================================================
   CUSTOMER INFORMATION
========================================================= */

function saveCustomerInformation(
    name,
    phone,
    address
) {

    try {

        const customer = {

            name:
                name,

            phone:
                phone,

            address:
                address

        };


        localStorage.setItem(
            "dailyMartCustomer",
            JSON.stringify(customer)
        );

    } catch (error) {

        console.error(
            "Unable to save customer information:",
            error
        );

    }

}


function loadCustomerInformation() {

    try {

        const savedCustomer =
            localStorage.getItem(
                "dailyMartCustomer"
            );


        if (!savedCustomer) {
            return;
        }


        const customer =
            JSON.parse(
                savedCustomer
            );


        const nameInput =
            document.getElementById(
                "customerName"
            );


        const phoneInput =
            document.getElementById(
                "customerPhone"
            );


        const addressInput =
            document.getElementById(
                "deliveryAddress"
            );


        if (
            nameInput &&
            customer.name
        ) {

            nameInput.value =
                customer.name;

        }


        if (
            phoneInput &&
            customer.phone
        ) {

            phoneInput.value =
                customer.phone;

        }


        if (
            addressInput &&
            customer.address
        ) {

            addressInput.value =
                customer.address;

        }

    } catch (error) {

        console.error(
            "Unable to load customer information:",
            error
        );

    }

}


/* =========================================================
   GET INPUT VALUE
========================================================= */

function getInputValue(id) {

    const element =
        document.getElementById(id);


    if (!element) {
        return "";
    }


    return element.value.trim();

}


/* =========================================================
   PHONE VALIDATION
========================================================= */

function isValidPhoneNumber(phone) {

    /*
       Accepts common Pakistani formats
       such as:

       03001234567
       +923001234567
       923001234567
    */

    const cleaned =
        phone.replace(
            /[\s\-()]/g,
            ""
        );


    return /^(\+92|92|0)3\d{9}$/.test(
        cleaned
    );

}


/* =========================================================
   CALCULATE ORDER TOTAL
========================================================= */

function calculateOrderTotal(items) {

    if (!Array.isArray(items)) {
        return 0;
    }


    return items.reduce(
        (total, item) => {

            const price =
                Number(item.price) || 0;


            const quantity =
                Number(item.quantity) || 0;


            return total +
                (
                    price *
                    quantity
                );

        },
        0
    );

}


/* =========================================================
   ORDER NUMBER
========================================================= */

function generateOrderNumber(
    createdAt
) {

    const date =
        createdAt
            ? new Date(createdAt)
            : new Date();


    /*
       Example:

       DM-20260828-4832
    */

    const year =
        date.getFullYear();


    const month =
        String(
            date.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            date.getDate()
        ).padStart(
            2,
            "0"
        );


    const random =
        String(
            Math.floor(
                Math.random() * 10000
            )
        ).padStart(
            4,
            "0"
        );


    return (
        "DM-" +
        year +
        month +
        day +
        "-" +
        random
    );

}


/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(dateValue) {

    const date =
        dateValue
            ? new Date(dateValue)
            : new Date();


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return "N/A";

    }


    return date.toLocaleString(
        "en-PK",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        }
    );

}


/* =========================================================
   PRICE FORMAT
========================================================= */

function formatPrice(price) {

    const number =
        Number(price);


    if (!Number.isFinite(number)) {
        return "0";
    }


    return number.toLocaleString(
        "en-PK"
    );

}


/* =========================================================
   HTML ESCAPE
========================================================= */

function escapeHTML(value) {

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   MESSAGE
========================================================= */

function showMessage(
    message,
    type
) {

    const element =
        document.getElementById(
            "receiptMessage"
        );


    if (!element) {
        return;
    }


    element.textContent =
        message;


    element.className =
        "receipt-message show";


    element.classList.add(
        type
    );


    /*
       Automatically hide success
       messages after a few seconds.
    */

    if (type === "success") {

        setTimeout(() => {

            element.classList.remove(
                "show"
            );

        }, 6000);

    }

}