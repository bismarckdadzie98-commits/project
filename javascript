
// ========================================
// E-MILLENIAL STORE
// SHOPPING CART AND PAYSTACK
// ========================================

// Replace with your own Paystack TEST public key.
const PAYSTACK_PUBLIC_KEY = "YOUR_PAYSTACK_PUBLIC_KEY";

// ========================================
// PRODUCTS
// ========================================

const products = [
    {
        id: "samsung-tv",
        name: "SAMSUNG TV",
        image: "images/product1.png",
        price: 5000
    },
    {
        id: "pixel-4a",
        name: "PIXEL 4a",
        image: "images/product2.png",
        price: 2500
    },
    {
        id: "ps5",
        name: "PLAYSTATION 5",
        image: "images/product3.png",
        price: 3000
    },
    {
        id: "macbook-air",
        name: "MACBOOK AIR",
        image: "images/product4.png",
        price: 8000
    },
    {
        id: "apple-watch",
        name: "APPLE WATCH",
        image: "images/product5.png",
        price: 950
    },
    {
        id: "air-pods",
        name: "AIR PODS",
        image: "images/product6.png",
        price: 450
    }
];

// ========================================
// CART
// ========================================

let cart = {};

// Format Ghana Cedis
function formatCedis(amount) {
    return new Intl.NumberFormat("en-GH", {
        style: "currency",
        currency: "GHS"
    }).format(amount);
}

// Check whether product is in cart
function inCart(id) {
    return cart[id] !== undefined;
}

// ========================================
// DISPLAY PRODUCTS
// ========================================

function renderProducts() {

    const grid = document.getElementById("productGrid");

    grid.innerHTML = products.map(product => {

        const added = inCart(product.id);

        return `
            <article class="card">

                <img src="${product.image}"
                     alt="${product.name}">

                <h3>${product.name}</h3>

                <p class="price">
                    ${formatCedis(product.price)}
                </p>

                <button class="add-btn ${added ? "added" : ""}"
                        data-id="${product.id}">

                    ${added ? "Remove from Cart" : "Add to Cart"}

                </button>

            </article>
        `;

    }).join("");
}

// ========================================
// ADD PRODUCT
// ========================================

function addItem(id) {

    cart[id] = (cart[id] || 0) + 1;

    updateCart();
}

// ========================================
// REMOVE PRODUCT
// ========================================

function removeItem(id) {

    delete cart[id];

    updateCart();
}

// ========================================
// CHANGE QUANTITY
// ========================================

function setQuantity(id, quantity) {

    if (quantity <= 0) {
        removeItem(id);
        return;
    }

    cart[id] = quantity;

    updateCart();
}

// ========================================
// CART COUNT
// ========================================

function cartCount() {

    return Object.values(cart).reduce(
        (total, quantity) => total + quantity,
        0
    );
}

// ========================================
// TOTAL PRICE
// ========================================

function cartTotal() {

    return products.reduce((total, product) => {

        return total +
            (cart[product.id] || 0) * product.price;

    }, 0);
}

// ========================================
// UPDATE CART
// ========================================

function updateCart() {

    document.getElementById("cartCount").textContent =
        cartCount();

    renderProducts();

    renderCartWindow();
}

// ========================================
// DISPLAY CART ITEMS
// ========================================

function renderCartWindow() {

    const body = document.getElementById("cartItems");

    const items = products.filter(product =>
        inCart(product.id)
    );

    body.innerHTML = items.map((product, index) => {

        return `
            <tr>

                <td>${index + 1}</td>

                <td>${product.name}</td>

                <td>${formatCedis(product.price)}</td>

                <td>
                    <div class="qty">

                        <button data-minus="${product.id}"
                                type="button">-</button>

                        <span>${cart[product.id]}</span>

                        <button data-plus="${product.id}"
                                type="button">+</button>

                    </div>
                </td>

            </tr>
        `;

    }).join("");

    document.getElementById("cartTotal").textContent =
        formatCedis(cartTotal());
}

// ========================================
// OPEN AND CLOSE CART
// ========================================

function openCart() {

    renderCartWindow();

    document.getElementById("cartOverlay").hidden = false;
}

function closeCart() {

    document.getElementById("cartOverlay").hidden = true;
}

// ========================================
// TOAST MESSAGE
// ========================================

function showToast(message) {

    const toast = document.getElementById("toast");

    toast.textContent = message;

    toast.hidden = false;

    clearTimeout(showToast.timer);

    showToast.timer = setTimeout(() => {

        toast.hidden = true;

    }, 3000);
}

// ========================================
// VALIDATE CUSTOMER DETAILS
// ========================================

function validateForm() {

    const name =
        document.getElementById("custName").value.trim();

    const email =
        document.getElementById("custEmail").value.trim();

    const phone =
        document.getElementById("custPhone").value.trim();

    document.getElementById("nameError").textContent =
        name.length < 2 ? "Enter your name" : "";

    document.getElementById("emailError").textContent =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
        ? "" : "Enter a valid email";

    document.getElementById("phoneError").textContent =
        /^\+?[0-9 ]{7,15}$/.test(phone)
        ? "" : "Enter a valid phone number";

    if (
        name.length < 2 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        !/^\+?[0-9 ]{7,15}$/.test(phone)
    ) {
        return null;
    }

    return { name, email, phone };
}

// ========================================
// ORDER SUMMARY
// ========================================

function showOrderSummary(customer, orderItems) {

    document.getElementById("summaryHeader").textContent =
        `Thank You, ${customer.name}! Your Order Has Been Received`;

    const summaryBody =
        document.getElementById("summaryItems");

    summaryBody.innerHTML = orderItems.map((item, index) => {

        return `
            <tr>
                <td>${index + 1}</td>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
            </tr>
        `;

    }).join("");

    document.getElementById("summaryModal").hidden = false;
}

// ========================================
// PAYSTACK CHECKOUT
// ========================================

function checkout() {

    if (cartCount() === 0) {
        showToast("Your cart is empty!");
        return;
    }

    const customer = validateForm();

    if (!customer) {
        return;
    }

    if (
        PAYSTACK_PUBLIC_KEY === "YOUR_PAYSTACK_PUBLIC_KEY"
    ) {
        showToast("Please add your Paystack public key.");
        return;
    }

    if (typeof PaystackPop === "undefined") {
        showToast("Paystack failed to load. Check your internet.");
        return;
    }

    // Save order BEFORE clearing cart.
    const orderItems = products
        .filter(product => inCart(product.id))
        .map(product => ({
            name: product.name,
            quantity: cart[product.id],
            price: product.price
        }));

    const totalAmount = cartTotal();

    closeCart();

    const popup = new PaystackPop();

    popup.newTransaction({

        key: PAYSTACK_PUBLIC_KEY,

        email: customer.email,

        amount: Math.round(totalAmount * 100),

        currency: "GHS",

        metadata: {

            custom_fields: [

                {
                    display_name: "Customer Name",
                    variable_name: "customer_name",
                    value: customer.name
                },

                {
                    display_name: "Phone Number",
                    variable_name: "phone",
                    value: customer.phone
                }

            ]

        },

        onSuccess: function(transaction) {

            cart = {};

            updateCart();

            document.getElementById("checkoutForm").reset();

            showToast(
                "Payment successful! Reference: " +
                transaction.reference
            );

            showOrderSummary(customer, orderItems);

        },

        onCancel: function() {

            showToast("Payment was cancelled.");

        }

    });
}

// ========================================
// WEBSITE EVENT LISTENERS
// ========================================

document.addEventListener("DOMContentLoaded", function() {

    renderProducts();

    // Add or remove products
    document.getElementById("productGrid")
        .addEventListener("click", function(event) {

            const button = event.target.closest(".add-btn");

            if (!button) return;

            const id = button.dataset.id;

            if (inCart(id)) {
                removeItem(id);
            } else {
                addItem(id);
            }

        });

    // Open cart
    document.getElementById("cartBtn")
        .addEventListener("click", openCart);

    // Close cart
    document.getElementById("closeCart")
        .addEventListener("click", closeCart);

    document.getElementById("continueBtn")
        .addEventListener("click", closeCart);

    // Close when clicking outside
    document.getElementById("cartOverlay")
        .addEventListener("click", function(event) {

            if (event.target.id === "cartOverlay") {
                closeCart();
            }

        });

    // Quantity controls
    document.getElementById("cartItems")
        .addEventListener("click", function(event) {

            const plus = event.target.dataset.plus;
            const minus = event.target.dataset.minus;

            if (plus) {
                setQuantity(plus, cart[plus] + 1);
            }

            if (minus) {
                setQuantity(minus, cart[minus] - 1);
            }

        });

    // Checkout
    document.getElementById("checkoutBtn")
        .addEventListener("click", checkout);

    // Close order summary
    document.getElementById("okBtn")
        .addEventListener("click", function() {

            document.getElementById("summaryModal").hidden = true;

        });

    // Escape key
    document.addEventListener("keydown", function(event) {

        if (event.key === "Escape") {
            closeCart();
            document.getElementById("summaryModal").hidden = true;
        }

    });

});
