// script.js

// Initialize cart from localStorage or as an empty array
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Function to save the current cart state to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Function to update the cart item count displayed in the header
function updateCartCount() {
    const cartCountElements = document.querySelectorAll('nav ul li a[href="cart.html"]');
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElements.forEach(el => {
        el.textContent = `Cart (${totalItems})`;
    });
}

// Function to check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('isLoggedIn') === 'true';
}

// Function to update navigation based on auth state
function updateNavigation() {
    const authLink = document.getElementById('auth-link');
    if (!authLink) return;

    if (isLoggedIn()) {
        authLink.textContent = 'Logout';
        authLink.href = '#';
        authLink.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('isLoggedIn');
            alert('Logged out successfully.');
            window.location.href = 'index.html';
        });
    } else {
        authLink.textContent = 'Login';
        authLink.href = 'login.html';
    }
}

// Function to add a product to the cart
function addToCart(productName, price, imageUrl) {
    const existingItem = cart.find(item => item.name === productName);
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ name: productName, price: price, imageUrl: imageUrl, quantity: 1 });
    }
    saveCart();
    updateCartCount();
    alert(`${productName} added to cart!`);
}

// Function to remove a product from the cart
function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    saveCart();
    // Re-render cart page if currently on the cart page
    if (document.body.classList.contains('cart-page')) {
        renderCart();
    }
    updateCartCount();
}

// Function to change the quantity of an item in the cart
function changeQuantity(productName, change) {
    const itemIndex = cart.findIndex(item => item.name === productName);
    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;
        if (cart[itemIndex].quantity <= 0) {
            // Remove item if quantity is 0 or less
            cart.splice(itemIndex, 1);
        }
    }
    saveCart();
    updateCartCount();
    // Re-render cart if on cart page to show updated quantities and totals
    if (document.body.classList.contains('cart-page')) {
        renderCart();
    }
}
// Function to calculate the total price of items in the cart
function calculateCartTotal() {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

// Function to dynamically render cart items on the cart page
function renderCart() {
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartTotalElement = document.querySelector('.cart .cart-summary p');
    const checkoutBtn = document.querySelector('.cart .cart-summary .checkout-btn');

    if (!cartItemsContainer) return; // Exit if not on the cart page

    cartItemsContainer.innerHTML = ''; // Clear existing items

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p>Your cart is empty.</p>';
        cartTotalElement.textContent = 'Total: ₱0.00';
        checkoutBtn.style.display = 'none';
        return;
    }

    cart.forEach(item => {
        const cartItemDiv = document.createElement('div');
        cartItemDiv.classList.add('cart-item');
        cartItemDiv.innerHTML = `
            <img src="${item.imageUrl}" alt="${item.name}">
            <h3>${item.name}</h3>
            <div class="quantity-controls">
                <button class="quantity-btn decrease-quantity" data-product-name="${item.name}">-</button>
                <span class="item-quantity">${item.quantity}</span>
                <button class="quantity-btn increase-quantity" data-product-name="${item.name}">+</button>
            </div>
            <p>₱${(item.price * item.quantity).toFixed(2)}</p>
            <button class="remove-from-cart" data-product-name="${item.name}">Remove</button>
        `;
        cartItemsContainer.appendChild(cartItemDiv);
    });

    cartTotalElement.textContent = `Total: ₱${calculateCartTotal().toFixed(2)}`;
    checkoutBtn.style.display = 'inline-block';

    // Intercept checkout click to enforce login
    checkoutBtn.onclick = (e) => {
        if (!isLoggedIn()) {
            e.preventDefault();
            alert('You must be logged in to proceed to checkout.');
            window.location.href = 'login.html';
        }
    };
}

// Function to set up event listeners for product buttons and search on product-related pages
function setupProductInteraction() {
    document.querySelectorAll('.product button').forEach(button => {
        button.addEventListener('click', (event) => {
            const productDiv = event.target.closest('.product');
            const productName = productDiv.querySelector('h3').textContent;
            const priceText = productDiv.querySelector('p').textContent;
            const priceMatch = priceText.match(/₱\s*([\d,.]+)/); // Extract price using regex
            const price = priceMatch ? parseFloat(priceMatch[1].replace(/,/g, '')) : 0;
            const imageUrl = productDiv.querySelector('img').src;
            addToCart(productName, price, imageUrl);
        });
    });

    // Client-side product filtering for the product page
    const searchForm = document.querySelector('.products .search');
    if (searchForm) {
        searchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const searchTerm = searchForm.querySelector('input').value.toLowerCase();
            const products = document.querySelectorAll('.product-grid .product');
            products.forEach(product => {
                const productName = product.querySelector('h3').textContent.toLowerCase();
                product.style.display = productName.includes(searchTerm) ? 'block' : 'none';
            });
        });
    }
}

// Function to handle search from the hero section (redirects to product page with query)
function setupHeroSearch() {
    const heroSearchForm = document.querySelector('.hero .search');
    if (heroSearchForm) {
        heroSearchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const searchTerm = heroSearchForm.querySelector('input').value;
            window.location.href = `product.html?search=${encodeURIComponent(searchTerm)}`;
        });
    }
}

// Function to apply search filter if coming from a URL query parameter
function applySearchFilterFromURL() {
    const urlParams = new URLSearchParams(window.location.search);
    const searchTerm = urlParams.get('search');
    if (searchTerm) {
        const searchInput = document.querySelector('.products .search input');
        if (searchInput) {
            searchInput.value = searchTerm; // Pre-fill search input
            // Manually trigger the search filter
            const products = document.querySelectorAll('.product-grid .product');
            products.forEach(product => {
                const productName = product.querySelector('h3').textContent.toLowerCase();
                product.style.display = productName.includes(searchTerm.toLowerCase()) ? 'block' : 'none';
            });
        }
    }
}

// Function to handle checkout form submission
function setupCheckoutPageListeners() {
    // Redirect if not logged in
    if (!isLoggedIn()) {
        alert('You must be logged in to access this page.');
        window.location.href = 'login.html';
        return;
    }

    const checkoutForm = document.querySelector('.checkout form');
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', (event) => {
            event.preventDefault();
            // In a real application, this would send payment data to a server.
            // For this client-side demo, we'll just confirm and clear the cart.
            alert('Payment successful! Your order has been placed.');
            cart = []; // Clear cart after successful checkout
            saveCart();
            updateCartCount();
            window.location.href = 'index.html'; // Redirect to home page
        });
    }
}

// Function to handle contact form submission
function setupContactPageListeners() {
    const contactForm = document.querySelector('.contact form');
    if (contactForm) {
        contactForm.addEventListener('submit', (event) => {
            event.preventDefault();
            // In a real application, this would send the form data to a server.
            alert('Thank you for your inquiry! We will get back to you shortly.');
            contactForm.reset(); // Clear the form fields
        });
    }
}

// Function to handle login form submission
function setupLoginPage() {
    const loginForm = document.querySelector('.login form');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            // Simulate login success
            localStorage.setItem('isLoggedIn', 'true');
            alert('Login successful!');
            window.location.href = 'cart.html'; // Redirect to cart
        });
    }
}

// Function to handle sign up form submission
function setupSignupPage() {
    const signupForm = document.querySelector('.signup form');
    if (signupForm) {
        signupForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const password = signupForm.querySelector('#password').value;
            const confirmPassword = signupForm.querySelector('#confirm-password').value;

            if (password !== confirmPassword) {
                alert('Passwords do not match. Please try again.');
                return;
            }

            // In a real application, you would create a new user account on the server.
            alert('Sign up successful! You can now log in.');
            window.location.href = 'login.html'; // Redirect to login page
        });
    }
}

// Function to setup hamburger menu
function setupHamburger() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.querySelector('nav ul');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('show');
        });
    }
}

// Initialize functionality when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    updateCartCount(); // Always update cart count in header
    updateNavigation(); // Update login/logout link
    setupHamburger(); // Setup hamburger menu

    // Identify current page by checking for specific section elements
    if (document.querySelector('.hero')) {
        document.body.classList.add('home-page'); // Add class for potential future styling/JS targeting
        setupHeroSearch();
        setupProductInteraction(); // For featured products on home page
    }
    if (document.querySelector('.products')) {
        document.body.classList.add('product-page');
        setupProductInteraction();
        applySearchFilterFromURL(); // Apply filter if redirected from home page search
    }
    if (document.querySelector('.cart')) {
        document.body.classList.add('cart-page');
        renderCart();

        // Event delegation for all cart actions (remove, increase, decrease)
        document.getElementById('cart-items-container').addEventListener('click', (event) => {
            const target = event.target;
            // Find the closest button with a product name
            const button = target.closest('button[data-product-name]');
            if (!button) return;

            const productName = button.dataset.productName;

            if (button.classList.contains('remove-from-cart')) {
                removeFromCart(productName);
            } else if (button.classList.contains('increase-quantity')) {
                changeQuantity(productName, 1);
            } else if (button.classList.contains('decrease-quantity')) {
                changeQuantity(productName, -1);
            }
        });
    }
    if (document.querySelector('.checkout')) {
        document.body.classList.add('checkout-page');
        setupCheckoutPageListeners();
    }
    if (document.querySelector('.contact')) {
        document.body.classList.add('contact-page');
        setupContactPageListeners();
    }
    if (document.querySelector('.login')) {
        document.body.classList.add('login-page');
        setupLoginPage();
    }
    if (document.querySelector('.signup')) {
        document.body.classList.add('signup-page');
        setupSignupPage();
    }
});