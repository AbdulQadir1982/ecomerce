// State Management
const state = {
    cart: JSON.parse(localStorage.getItem('cart')) || [],
    products: []
};

// DOM Elements
const cartCountElement = document.getElementById('cart-count');
const productListElement = document.getElementById('product-list');
const productDetailElement = document.getElementById('product-detail');
const cartItemsElement = document.getElementById('cart-items');
const cartSummaryElement = document.getElementById('cart-summary');
const cartTotalElement = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

// API Base URL
const API_URL = 'https://fakestoreapi.com';


// Helper Functions
const formatPrice = (price) => {
    return `$${price.toFixed(2)}`;
};

const saveCart = () => {
    localStorage.setItem('cart', JSON.stringify(state.cart));
    updateCartCount();
};

const updateCartCount = () => {
    if (cartCountElement) {
        const count = state.cart.reduce((acc, item) => acc + item.quantity, 0);
        cartCountElement.textContent = count;
    }
};

const addToCart = (product) => {
    const existingItem = state.cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }
    saveCart();
    alert('Added to cart!');
};

const removeFromCart = (productId) => {
    state.cart = state.cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
};

// Page Specific Logic

// 1. Home Page: Load Products
const loadProducts = async () => {
    if (!productListElement) return;

    try {
        const response = await fetch(`${API_URL}/products`);
        const products = await response.json();
        state.products = products;

        productListElement.innerHTML = products.map(product => `
            <div class="product-card">
                <img src="${product.image}" alt="${product.title}" class="product-image">
                <div class="product-info">
                    <h3 class="product-title">${product.title}</h3>
                    <div class="product-price">${formatPrice(product.price)}</div>
                    <div style="display: flex; gap: 0.5rem; margin-top: auto;">
                        <a href="product.html?id=${product.id}" class="btn btn-outline" style="flex: 1; text-align: center;">Details</a>
                        <button onclick="addToCartWrapper(${product.id})" class="btn" style="flex: 1;">Add</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        productListElement.innerHTML = '<p>Failed to load products. Please try again later.</p>';
    }
};

// Wrapper for onclick in HTML string
window.addToCartWrapper = (id) => {
    const product = state.products.find(p => p.id === id);
    if (product) {
        addToCart(product);
    }
};

// 2. Product Detail Page
const loadProductDetail = async () => {
    if (!productDetailElement) return;

    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId) {
        productDetailElement.innerHTML = '<p>Product not found.</p>';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/products/${productId}`);
        if (!response.ok) throw new Error('Product not found');

        const product = await response.json();

        productDetailElement.innerHTML = `
            <img src="${product.image}" alt="${product.title}" class="detail-image">
            <div class="detail-info">
                <h1>${product.title}</h1>
                <div class="detail-price">${formatPrice(product.price)}</div>
                <p class="detail-desc">${product.description}</p>
                <button id="add-to-cart-detail-btn" class="btn">Add to Cart</button>
            </div>
        `;

        document.getElementById('add-to-cart-detail-btn').addEventListener('click', () => {
            addToCart(product);
        });

    } catch (error) {
        console.error('Error loading product detail:', error);
        productDetailElement.innerHTML = '<p>Error loading product details.</p>';
    }
};

// 3. Cart Page
const renderCart = () => {
    if (!cartItemsElement) return;

    if (state.cart.length === 0) {
        cartItemsElement.innerHTML = '<p>Your cart is empty.</p>';
        if (cartSummaryElement) cartSummaryElement.style.display = 'none';
        return;
    }

    cartItemsElement.innerHTML = state.cart.map(item => `
        <div class="cart-item">
            <img src="${item.image}" alt="${item.title}">
            <div class="cart-item-details">
                <div class="cart-item-title">${item.title}</div>
                <div class="cart-item-price">${formatPrice(item.price)} x ${item.quantity}</div>
            </div>
            <button onclick="removeFromCart(${item.id})" class="remove-btn">Remove</button>
        </div>
    `).join('');

    if (cartSummaryElement) cartSummaryElement.style.display = 'block';

    const total = state.cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    if (cartTotalElement) cartTotalElement.textContent = total.toFixed(2);
};

const handleCheckout = async () => {
    try {
        const response = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ items: state.cart })
        });

        if (response.ok) {
            alert('Order placed successfully!');
            state.cart = [];
            saveCart();
            renderCart();
            window.location.href = 'index.html';
        } else {
            alert('Failed to place order.');
        }
    } catch (error) {
        console.error('Error placing order:', error);
        alert('Error placing order.');
    }
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    loadProducts();
    loadProductDetail();
    renderCart();

    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', handleCheckout);
    }
});
