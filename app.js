/* =========================================================
   DAILY MART
   Main Website JavaScript
   Frontend Only
========================================================= */


/* =========================================================
   SETTINGS
========================================================= */

const PRODUCTS_PER_LOAD = 24;

const CART_STORAGE_KEY = "dailyMartCart";
const ORDER_STORAGE_KEY = "dailyMartOrder";


/* =========================================================
   STATE
========================================================= */

let visibleProductCount = PRODUCTS_PER_LOAD;

let currentCategory = "All";

let currentSearch = "";

let cart = loadCart();


/* =========================================================
   DOM
========================================================= */

const productsContainer =
    document.getElementById("productsContainer");

const categoriesContainer =
    document.getElementById("categoriesContainer");

const searchInput =
    document.getElementById("searchInput");

const productsTitle =
    document.getElementById("productsTitle");

const productCount =
    document.getElementById("productCount");

const loadMoreBtn =
    document.getElementById("loadMoreBtn");

const cartButton =
    document.getElementById("cartButton");

const cartCount =
    document.getElementById("cartCount");

const cartPanel =
    document.getElementById("cartPanel");

const cartOverlay =
    document.getElementById("cartOverlay");

const closeCartBtn =
    document.getElementById("closeCartBtn");

const cartItems =
    document.getElementById("cartItems");

const cartTotal =
    document.getElementById("cartTotal");

const checkoutBtn =
    document.getElementById("checkoutBtn");

const shopNowBtn =
    document.getElementById("shopNowBtn");

const scrollTopBtn =
    document.getElementById("scrollTopBtn");


/* =========================================================
   INITIALIZE
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    createFloatingCartButton();

    createCategories();

    renderProducts();

    updateCartUI();

    setupEventListeners();

});


/* =========================================================
   EVENT LISTENERS
========================================================= */

function setupEventListeners() {

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            handleSearch
        );

    }


    if (cartButton) {

        cartButton.addEventListener(
            "click",
            openCart
        );

    }


    if (closeCartBtn) {

        closeCartBtn.addEventListener(
            "click",
            closeCart
        );

    }


    if (cartOverlay) {

        cartOverlay.addEventListener(
            "click",
            closeCart
        );

    }


    if (loadMoreBtn) {

        loadMoreBtn.addEventListener(
            "click",
            loadMoreProducts
        );

    }


    if (shopNowBtn) {

        shopNowBtn.addEventListener(
            "click",
            scrollToProducts
        );

    }


    if (checkoutBtn) {

        checkoutBtn.addEventListener(
            "click",
            proceedToCheckout
        );

    }


    if (scrollTopBtn) {

        scrollTopBtn.addEventListener(
            "click",
            () => {

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            }
        );

    }


    if (productsContainer) {

        productsContainer.addEventListener(
            "change",
            handleProductSizeChange
        );

        productsContainer.addEventListener(
            "click",
            handleProductClick
        );

    }


    if (cartItems) {

        cartItems.addEventListener(
            "click",
            handleCartClick
        );

    }


    /*
       ESC closes cart.
       Very useful on desktop.
    */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape" &&
                cartPanel?.classList.contains("active")
            ) {

                closeCart();

            }

        }
    );


    window.addEventListener(
        "scroll",
        handleScroll
    );

}


/* =========================================================
   SEARCH
========================================================= */

function handleSearch() {

    currentSearch =
        searchInput
            ? searchInput.value.trim().toLowerCase()
            : "";

    visibleProductCount =
        PRODUCTS_PER_LOAD;

    renderProducts();

}


/* =========================================================
   SHOP NOW
========================================================= */

function scrollToProducts() {

    const section =
        document.getElementById(
            "productsSection"
        );

    if (!section) {
        return;
    }

    section.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


/* =========================================================
   CATEGORIES
========================================================= */

function createCategories() {

    if (!categoriesContainer) {
        return;
    }

    categoriesContainer.innerHTML = "";


    const categorySet = new Set();


    getSafeProducts().forEach(
        product => {

            const category =
                String(
                    product.category || ""
                ).trim();

            if (category) {
                categorySet.add(category);
            }

        }
    );


    const categories =
        Array.from(categorySet)
            .sort((a, b) =>
                a.localeCompare(b)
            );


    categoriesContainer.appendChild(
        createCategoryButton(
            "All",
            currentCategory === "All"
        )
    );


    categories.forEach(category => {

        categoriesContainer.appendChild(
            createCategoryButton(
                category,
                currentCategory === category
            )
        );

    });

}


/* =========================================================
   CATEGORY BUTTON
========================================================= */

function createCategoryButton(
    category,
    active
) {

    const button =
        document.createElement("button");

    button.type = "button";

    button.className =
        "category-btn";

    button.dataset.category =
        category;

    button.textContent =
        category;

    if (active) {

        button.classList.add(
            "active"
        );

    }


    button.addEventListener(
        "click",
        () => {

            currentCategory =
                category;

            visibleProductCount =
                PRODUCTS_PER_LOAD;

            updateCategoryButtons();

            renderProducts();

        }
    );


    return button;

}


/* =========================================================
   UPDATE CATEGORY BUTTONS
========================================================= */

function updateCategoryButtons() {

    if (!categoriesContainer) {
        return;
    }


    categoriesContainer
        .querySelectorAll(
            ".category-btn"
        )
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.category ===
                currentCategory
            );

        });

}


/* =========================================================
   SAFE PRODUCTS
========================================================= */

function getSafeProducts() {

    if (
        typeof products === "undefined" ||
        !Array.isArray(products)
    ) {

        console.error(
            "products.js is missing or products is not an array."
        );

        return [];

    }


    return products.filter(
        product =>
            product &&
            typeof product === "object" &&
            product.id !== undefined &&
            String(product.name || "").trim() !== ""
    );

}


/* =========================================================
   FILTER PRODUCTS
========================================================= */

function getFilteredProducts() {

    return getSafeProducts().filter(
        product => {

            const category =
                String(
                    product.category || ""
                ).trim();


            const matchesCategory =
                currentCategory === "All" ||
                category === currentCategory;


            const name =
                String(
                    product.name || ""
                );


            const sizes =
                Array.isArray(product.sizes)
                    ? product.sizes
                    : [];


            const searchableText =
                [
                    name,
                    category,
                    ...sizes.map(
                        size => String(size)
                    )
                ]
                    .join(" ")
                    .toLowerCase();


            const matchesSearch =
                currentSearch === "" ||
                searchableText.includes(
                    currentSearch
                );


            return (
                matchesCategory &&
                matchesSearch
            );

        }
    );

}


/* =========================================================
   RENDER PRODUCTS
========================================================= */

function renderProducts() {

    if (!productsContainer) {
        return;
    }


    const filteredProducts =
        getFilteredProducts();


    const productsToShow =
        filteredProducts.slice(
            0,
            visibleProductCount
        );


    productsContainer.innerHTML = "";


    if (
        filteredProducts.length === 0
    ) {

        productsContainer.innerHTML = `

            <div class="no-products">

                <h3>No products found</h3>

                <p>
                    Try another product name
                    or choose another category.
                </p>

            </div>

        `;

        updateProductInfo(0, 0);

        updateLoadMoreButton(0, 0);

        return;

    }


    productsToShow.forEach(
        product => {

            productsContainer.appendChild(
                createProductCard(product)
            );

        }
    );


    updateProductInfo(
        productsToShow.length,
        filteredProducts.length
    );


    updateLoadMoreButton(
        productsToShow.length,
        filteredProducts.length
    );

}


/* =========================================================
   PRODUCT CARD
========================================================= */

function createProductCard(product) {

    const card =
        document.createElement("div");

    card.className =
        "product-card";


    const productName =
        escapeHTML(
            product.name || "Product"
        );


    const category =
        escapeHTML(
            product.category || "General"
        );


    const sizes =
        Array.isArray(product.sizes) &&
        product.sizes.length > 0

            ? product.sizes

            : ["Regular"];


    const prices =
        Array.isArray(product.prices) &&
        product.prices.length > 0

            ? product.prices

            : [0];


    const variants =
        sizes.map(
            (size, index) => ({

                size:
                    String(
                        size ||
                        `Size ${index + 1}`
                    ),

                price:
                    normalizePrice(
                        prices[index]
                    )

            })
        );


    const firstPrice =
        variants[0]?.price || 0;


    const isInStock =
        product.stock === true;


    let variantHTML = "";


    if (variants.length > 1) {

        variantHTML = `

            <select
                class="product-sizes"
                data-product-id="${escapeHTML(product.id)}"
                aria-label="Select size"
            >

                ${variants.map(
                    (variant, index) => `

                    <option
                        value="${index}"
                    >
                        ${escapeHTML(
                            variant.size
                        )}
                        - PKR ${formatPrice(
                            variant.price
                        )}
                    </option>

                `
                ).join("")}

            </select>

        `;

    } else {

        variantHTML = `

            <div class="product-default-size">
                ${escapeHTML(
                    variants[0].size
                )}
            </div>

        `;

    }


    card.innerHTML = `

        <div class="product-category">
            ${category}
        </div>

        <h3 class="product-name">
            ${productName}
        </h3>

        <div class="product-variant-area">

            ${variantHTML}

        </div>

        <div class="product-price">

            PKR ${formatPrice(firstPrice)}

        </div>

        ${
            isInStock

                ? `

                    <button
                        type="button"
                        class="add-to-cart-btn"
                        data-action="add"
                        data-product-id="${escapeHTML(product.id)}"
                        data-price-index="0"
                    >
                        Add to Cart
                    </button>

                `

                : `

                    <button
                        type="button"
                        class="out-of-stock-btn"
                        disabled
                    >
                        Out of Stock
                    </button>

                `
        }

    `;


    return card;

}


/* =========================================================
   SIZE CHANGE
========================================================= */

function handleProductSizeChange(event) {

    const select =
        event.target.closest(
            ".product-sizes"
        );


    if (!select) {
        return;
    }


    const product =
        findProduct(
            select.dataset.productId
        );


    if (!product) {
        return;
    }


    const selectedIndex =
        Number(select.value) || 0;


    const prices =
        Array.isArray(product.prices)
            ? product.prices
            : [0];


    const price =
        normalizePrice(
            prices[selectedIndex]
        );


    const card =
        select.closest(
            ".product-card"
        );


    if (!card) {
        return;
    }


    const priceElement =
        card.querySelector(
            ".product-price"
        );


    if (priceElement) {

        priceElement.textContent =
            `PKR ${formatPrice(price)}`;

    }


    const addButton =
        card.querySelector(
            '[data-action="add"]'
        );


    if (addButton) {

        addButton.dataset.priceIndex =
            String(selectedIndex);

    }

}


/* =========================================================
   PRODUCT CLICK
========================================================= */

function handleProductClick(event) {

    const button =
        event.target.closest(
            '[data-action="add"]'
        );


    if (!button) {
        return;
    }


    addToCart(
        button.dataset.productId,
        Number(
            button.dataset.priceIndex
        ) || 0,
        button
    );

}


/* =========================================================
   FIND PRODUCT
========================================================= */

function findProduct(id) {

    return getSafeProducts()
        .find(
            product =>
                String(product.id) ===
                String(id)
        );

}


/* =========================================================
   ADD TO CART
========================================================= */

function addToCart(
    productId,
    priceIndex,
    button
) {

    const product =
        findProduct(productId);


    if (!product) {

        console.error(
            "Product not found:",
            productId
        );

        return;

    }


    if (product.stock !== true) {

        showNotice(
            "This product is currently out of stock."
        );

        return;

    }


    const sizes =
        Array.isArray(product.sizes) &&
        product.sizes.length
            ? product.sizes
            : ["Regular"];


    const prices =
        Array.isArray(product.prices) &&
        product.prices.length
            ? product.prices
            : [0];


    if (
        priceIndex < 0 ||
        priceIndex >= sizes.length
    ) {

        priceIndex = 0;

    }


    const selectedSize =
        String(
            sizes[priceIndex] ||
            "Regular"
        );


    const selectedPrice =
        normalizePrice(
            prices[priceIndex]
        );


    const existingItem =
        cart.find(
            item =>
                String(item.productId) ===
                    String(productId) &&
                String(item.size) ===
                    selectedSize
        );


    if (existingItem) {

        existingItem.quantity =
            Math.min(
                Number(existingItem.quantity) + 1,
                999
            );

    } else {

        cart.push({

            cartItemId:
                createCartItemId(),

            productId:
                String(product.id),

            name:
                String(product.name),

            category:
                String(
                    product.category || ""
                ),

            size:
                selectedSize,

            price:
                selectedPrice,

            quantity:
                1

        });

    }


    saveCart();

    updateCartUI();

    animateCartButton();


    if (button) {

        showAddToCartFeedback(
            button
        );

    }

}


/* =========================================================
   BUTTON FEEDBACK
========================================================= */

function showAddToCartFeedback(button) {

    if (!button) {
        return;
    }


    const originalText =
        button.textContent;


    button.textContent =
        "Added ✓";


    button.disabled = true;


    setTimeout(() => {

        button.textContent =
            originalText;

        button.disabled = false;

    }, 850);

}


/* =========================================================
   FLOATING CART
========================================================= */

function createFloatingCartButton() {

    if (
        document.getElementById(
            "floatingCartBtn"
        )
    ) {
        return;
    }


    const button =
        document.createElement("button");


    button.type = "button";

    button.id =
        "floatingCartBtn";

    button.className =
        "floating-cart-btn";

    button.setAttribute(
        "aria-label",
        "Open shopping cart"
    );


    button.innerHTML = `

        🛒

        <span
            class="floating-cart-count"
            id="floatingCartCount"
        >
            0
        </span>

    `;


    button.addEventListener(
        "click",
        openCart
    );


    document.body.appendChild(
        button
    );

}


/* =========================================================
   UPDATE FLOATING CART COUNT
========================================================= */

function updateFloatingCartCount() {

    const element =
        document.getElementById(
            "floatingCartCount"
        );


    if (!element) {
        return;
    }


    const count =
        calculateCartItemCount();


    element.textContent =
        count > 99
            ? "99+"
            : String(count);

}


/* =========================================================
   CART UI
========================================================= */

function updateCartUI() {

    updateCartCount();

    updateFloatingCartCount();

    renderCartItems();

    updateCartTotal();

}


/* =========================================================
   CART COUNT
========================================================= */

function calculateCartItemCount() {

    return cart.reduce(
        (total, item) => {

            const quantity =
                Number(
                    item.quantity
                ) || 0;

            return total + quantity;

        },
        0
    );

}


function updateCartCount() {

    if (!cartCount) {
        return;
    }


    const count =
        calculateCartItemCount();


    cartCount.textContent =
        count > 99
            ? "99+"
            : String(count);

}


/* =========================================================
   RENDER CART
========================================================= */

function renderCartItems() {

    if (!cartItems) {
        return;
    }


    if (cart.length === 0) {

        cartItems.innerHTML = `

            <p class="empty-cart-message">
                Your cart is empty.
            </p>

        `;

        return;

    }


    cartItems.innerHTML =
        cart.map(
            item => {

                const price =
                    normalizePrice(
                        item.price
                    );


                const quantity =
                    Math.max(
                        1,
                        Number(
                            item.quantity
                        ) || 1
                    );


                const itemTotal =
                    price * quantity;


                return `

                    <div
                        class="cart-item"
                        data-cart-id="${escapeHTML(
                            item.cartItemId
                        )}"
                    >

                        <div class="cart-item-info">

                            <h4>
                                ${escapeHTML(
                                    item.name
                                )}
                            </h4>

                            <p>
                                ${escapeHTML(
                                    item.size
                                )}
                            </p>

                            <strong>
                                PKR ${formatPrice(
                                    price
                                )}
                            </strong>

                        </div>


                        <div class="cart-item-controls">

                            <button
                                type="button"
                                class="quantity-btn"
                                data-cart-action="decrease"
                                data-cart-id="${escapeHTML(
                                    item.cartItemId
                                )}"
                                aria-label="Decrease quantity"
                            >
                                −
                            </button>


                            <span class="cart-item-quantity">
                                ${quantity}
                            </span>


                            <button
                                type="button"
                                class="quantity-btn"
                                data-cart-action="increase"
                                data-cart-id="${escapeHTML(
                                    item.cartItemId
                                )}"
                                aria-label="Increase quantity"
                            >
                                +
                            </button>


                            <button
                                type="button"
                                class="remove-cart-btn"
                                data-cart-action="remove"
                                data-cart-id="${escapeHTML(
                                    item.cartItemId
                                )}"
                                aria-label="Remove item"
                            >
                                ✕
                            </button>

                        </div>


                        <div class="cart-item-total">

                            PKR ${formatPrice(
                                itemTotal
                            )}

                        </div>

                    </div>

                `;

            }
        ).join("");

}


/* =========================================================
   CART ACTIONS
========================================================= */

function handleCartClick(event) {

    const button =
        event.target.closest(
            "[data-cart-action]"
        );


    if (!button) {
        return;
    }


    const action =
        button.dataset.cartAction;


    const cartItemId =
        button.dataset.cartId;


    const index =
        cart.findIndex(
            item =>
                String(
                    item.cartItemId
                ) ===
                String(cartItemId)
        );


    if (index === -1) {
        return;
    }


    if (action === "increase") {

        cart[index].quantity =
            Math.min(
                Number(
                    cart[index].quantity
                ) + 1,
                999
            );

    }


    if (action === "decrease") {

        cart[index].quantity =
            Number(
                cart[index].quantity
            ) - 1;


        if (
            cart[index].quantity <= 0
        ) {

            cart.splice(
                index,
                1
            );

        }

    }


    if (action === "remove") {

        cart.splice(
            index,
            1
        );

    }


    saveCart();

    updateCartUI();

}


/* =========================================================
   TOTAL
========================================================= */

function calculateCartTotal() {

    return cart.reduce(
        (total, item) => {

            return total +
                (
                    normalizePrice(
                        item.price
                    ) *
                    (
                        Number(
                            item.quantity
                        ) || 0
                    )
                );

        },
        0
    );

}


function updateCartTotal() {

    if (!cartTotal) {
        return;
    }


    cartTotal.textContent =
        formatPrice(
            calculateCartTotal()
        );

}


/* =========================================================
   OPEN CART
========================================================= */

function openCart() {

    if (!cartPanel) {
        return;
    }


    cartPanel.classList.add(
        "active"
    );


    if (cartOverlay) {

        cartOverlay.classList.add(
            "active"
        );

    }


    document.body.classList.add(
        "cart-open"
    );

}


/* =========================================================
   CLOSE CART
========================================================= */

function closeCart() {

    if (cartPanel) {

        cartPanel.classList.remove(
            "active"
        );

    }


    if (cartOverlay) {

        cartOverlay.classList.remove(
            "active"
        );

    }


    document.body.classList.remove(
        "cart-open"
    );

}


/* =========================================================
   CART ANIMATION
========================================================= */

function animateCartButton() {

    const button =
        document.getElementById(
            "floatingCartBtn"
        );


    if (!button) {
        return;
    }


    button.animate(
        [
            {
                transform: "scale(1)"
            },
            {
                transform: "scale(1.14)"
            },
            {
                transform: "scale(1)"
            }
        ],
        {
            duration: 350,
            easing: "ease-out"
        }
    );

}


/* =========================================================
   LOAD MORE
========================================================= */

function loadMoreProducts() {

    visibleProductCount +=
        PRODUCTS_PER_LOAD;

    renderProducts();

}


/* =========================================================
   LOAD MORE BUTTON
========================================================= */

function updateLoadMoreButton(
    shown,
    total
) {

    if (!loadMoreBtn) {
        return;
    }


    if (
        total === 0 ||
        shown >= total
    ) {

        loadMoreBtn.style.display =
            "none";

        return;

    }


    loadMoreBtn.style.display =
        "inline-block";


    loadMoreBtn.textContent =
        `Load More Products (${total - shown} remaining)`;

}


/* =========================================================
   PRODUCT INFO
========================================================= */

function updateProductInfo(
    shown,
    total
) {

    if (productCount) {

        if (total === 0) {

            productCount.textContent =
                "No products found.";

        } else {

            productCount.textContent =
                currentSearch

                    ? `Showing ${shown} of ${total} matching products`

                    : `Showing ${shown} of ${total} products`;

        }

    }


    if (productsTitle) {

        productsTitle.textContent =
            currentCategory === "All"

                ? (
                    currentSearch
                        ? "Search Results"
                        : "All Products"
                )

                : currentCategory;

    }

}


/* =========================================================
   SCROLL
========================================================= */

function handleScroll() {

    if (!scrollTopBtn) {
        return;
    }


    if (window.scrollY > 350) {

        scrollTopBtn.classList.add(
            "show"
        );

    } else {

        scrollTopBtn.classList.remove(
            "show"
        );

    }

}


/* =========================================================
   CHECKOUT
========================================================= */

function proceedToCheckout() {

    if (cart.length === 0) {

        showNotice(
            "Your cart is empty. Please add a product first."
        );

        return;

    }


    const orderData = {

        items:
            cart.map(
                item => ({

                    productId:
                        item.productId,

                    name:
                        item.name,

                    category:
                        item.category,

                    size:
                        item.size,

                    price:
                        normalizePrice(
                            item.price
                        ),

                    quantity:
                        Number(
                            item.quantity
                        ) || 1

                })
            ),

        total:
            calculateCartTotal(),

        createdAt:
            new Date().toISOString()

    };


    try {

        localStorage.setItem(
            ORDER_STORAGE_KEY,
            JSON.stringify(orderData)
        );


        window.location.href =
            "receipt.html";

    } catch (error) {

        console.error(
            "Unable to save order:",
            error
        );

        showNotice(
            "Unable to prepare your order. Please try again."
        );

    }

}


/* =========================================================
   LOCAL STORAGE - SAVE
========================================================= */

function saveCart() {

    try {

        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cart)
        );

    } catch (error) {

        console.error(
            "Unable to save cart:",
            error
        );

    }

}


/* =========================================================
   LOCAL STORAGE - LOAD
========================================================= */

function loadCart() {

    try {

        const saved =
            localStorage.getItem(
                CART_STORAGE_KEY
            );


        if (!saved) {
            return [];
        }


        const parsed =
            JSON.parse(saved);


        if (!Array.isArray(parsed)) {
            return [];
        }


        return parsed
            .filter(
                item =>
                    item &&
                    typeof item === "object" &&
                    item.productId !== undefined &&
                    String(item.name || "").trim() &&
                    String(item.size || "").trim() &&
                    Number(item.quantity) > 0
            )
            .map(
                item => ({

                    cartItemId:
                        String(
                            item.cartItemId ||
                            createCartItemId()
                        ),

                    productId:
                        String(
                            item.productId
                        ),

                    name:
                        String(
                            item.name
                        ),

                    category:
                        String(
                            item.category || ""
                        ),

                    size:
                        String(
                            item.size
                        ),

                    price:
                        normalizePrice(
                            item.price
                        ),

                    quantity:
                        Math.min(
                            Math.max(
                                1,
                                Number(
                                    item.quantity
                                ) || 1
                            ),
                            999
                        )

                })
            );

    } catch (error) {

        console.error(
            "Unable to load saved cart:",
            error
        );

        return [];

    }

}


/* =========================================================
   CART ID
========================================================= */

function createCartItemId() {

    return (
        Date.now().toString(36) +
        "-" +
        Math.random()
            .toString(36)
            .slice(2, 9)
    );

}


/* =========================================================
   PRICE NORMALIZATION
========================================================= */

function normalizePrice(value) {

    const number =
        Number(
            String(value)
                .replace(
                    /,/g,
                    ""
                )
                .trim()
        );


    if (
        !Number.isFinite(number) ||
        number < 0
    ) {

        return 0;

    }


    return number;

}


/* =========================================================
   PRICE FORMAT
========================================================= */

function formatPrice(value) {

    return normalizePrice(
        value
    ).toLocaleString(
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
   SIMPLE NOTICE
========================================================= */

function showNotice(message) {

    /*
       Keep a lightweight notice system
       without adding another HTML file.
    */

    let notice =
        document.getElementById(
            "dailyMartNotice"
        );


    if (!notice) {

        notice =
            document.createElement(
                "div"
            );

        notice.id =
            "dailyMartNotice";


        Object.assign(
            notice.style,
            {
                position: "fixed",
                left: "50%",
                bottom: "24px",
                transform: "translateX(-50%)",
                zIndex: "5000",
                padding: "12px 18px",
                background: "#176b3a",
                color: "#ffffff",
                borderRadius: "9px",
                boxShadow: "0 8px 22px rgba(0,0,0,.15)",
                fontSize: "14px",
                fontWeight: "700",
                maxWidth: "90vw",
                textAlign: "center"
            }
        );


        document.body.appendChild(
            notice
        );

    }


    notice.textContent =
        message;


    clearTimeout(
        notice._timer
    );


    notice._timer =
        setTimeout(
            () => {

                notice.remove();

            },
            2800
        );

}