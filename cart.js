// Shopping Cart Management
class ShoppingCart {
    constructor() {
        this.storageKey = 'stylesphere_cart';
        this.cart = this.loadCart();
        this.updateCartBadges();
    }

    loadCart() {
        const saved = localStorage.getItem(this.storageKey);
        return saved ? JSON.parse(saved) : [];
    }

    saveCart() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.cart));
        this.updateCartBadges();
    }

    addProduct(product) {
        // Check if product already exists in cart
        const existingProduct = this.cart.find(
            item => item.id === product.id && item.size === product.size
        );

        if (existingProduct) {
            existingProduct.quantity += product.quantity;
        } else {
            this.cart.push(product);
        }

        this.saveCart();
    }

    // helper to add product and expose last-added product
    addProductAndStore(product) {
        this.addProduct(product);
        try {
            sessionStorage.setItem('last_added', JSON.stringify(product));
        } catch (e) {
            console.warn('Could not store last added product', e);
        }
    }

    removeProduct(productId, size) {
        this.cart = this.cart.filter(item => !(item.id === productId && item.size === size));
        this.saveCart();
    }

    updateQuantity(productId, size, quantity) {
        const product = this.cart.find(item => item.id === productId && item.size === size);
        if (product) {
            product.quantity = Math.max(1, quantity);
            this.saveCart();
        }
    }

    getCartCount() {
        return this.cart.reduce((total, item) => total + item.quantity, 0);
    }

    getCartTotal() {
        return this.cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    }

    updateCartBadges() {
        const count = this.getCartCount();
        const badges = document.querySelectorAll('.cart-badge');
        badges.forEach(badge => {
            if (count > 0) {
                badge.textContent = count;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        });
    }

    clear() {
        this.cart = [];
        this.saveCart();
    }
}

// Initialize cart on page load
let cart = new ShoppingCart();

// Handle Add to Cart button clicks
document.addEventListener('DOMContentLoaded', function() {
    // For product listing pages (shop.html, etc.)
    const listingCartButtons = document.querySelectorAll('.add-to-cart-btn');
    listingCartButtons.forEach(btn => {
        if (!btn.id) { // Skip if it's the detail page button
            btn.addEventListener('click', function(e) {
                e.preventDefault();
                const card = this.closest('.product-card');
                const title = card.querySelector('h4').textContent;
                const price = parseFloat(card.querySelector('.price').textContent.replace('$', '').split(' ')[0]);
                const brand = card.querySelector('.brand').textContent;
                const img = card.querySelector('img').src;
                const link = card.querySelector('a').href;
                
                // Create product ID from the page URL
                const productId = link.split('/').pop().replace('.html', '');

                const product = {
                    id: productId,
                    title: title,
                    brand: brand,
                    price: price,
                    image: img,
                    quantity: 1,
                    size: 'M' // Default size for listing pages
                };

                // Add product and open cart page showing added product
                cart.addProductAndStore(product);
                window.location.href = 'shoppingcart.html?from=add';
            });
        }
    });

    // For detail pages (red.html, white.html, etc.)
    const detailCartBtn = document.getElementById('add-to-cart-btn');
    if (detailCartBtn && detailCartBtn.classList.contains('cart-btn')) {
        detailCartBtn.addEventListener('click', function() {
            const sizeSelector = document.getElementById('size-selector');
            const selectedSize = sizeSelector ? sizeSelector.value : 'M';
            
            if (sizeSelector && selectedSize === 'default') {
                const toast = document.getElementById('notification-toast') || createToast();
                toast.textContent = 'Please select a size';
                toast.style.backgroundColor = '#EF4444';
                showToast(toast);
                return;
            }

            // Get product details from page
            const title = document.querySelector('h1').textContent;
            const price = parseFloat(document.querySelector('.product-price-lg').textContent.replace('$', ''));
            const brand = document.querySelector('.brand').textContent;
            const img = document.querySelector('.main-image img').src;
            
            // Extract product ID from current page URL
            const currentPage = window.location.pathname.split('/').pop().replace('.html', '');
            
            const product = {
                id: currentPage,
                title: title,
                brand: brand,
                price: price,
                image: img,
                quantity: parseInt(document.getElementById('qtyInput').value) || 1,
                size: selectedSize
            };

            // Add product and navigate to cart page which will show confirmation
            cart.addProductAndStore(product);
            window.location.href = 'shoppingcart.html?from=add';
        });
    }
});

function createToast() {
    const toast = document.createElement('div');
    toast.id = 'notification-toast';
    toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: #22c55e;
        color: white;
        padding: 16px 20px;
        border-radius: 8px;
        font-weight: 500;
        z-index: 9999;
        animation: slideIn 0.3s ease-out;
    `;
    document.body.appendChild(toast);
    return toast;
}

function showToast(toast) {
    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// Add animation styles
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    #notification-toast.show {
        animation: slideIn 0.3s ease-out;
    }
    
    .cart-badge {
        position: absolute;
        top: -8px;
        right: -8px;
        background-color: #EF4444;
        color: white;
        border-radius: 50%;
        width: 24px;
        height: 24px;
        display: none;
        align-items: center;
        justify-content: center;
        font-size: 12px;
        font-weight: bold;
        z-index: 10;
    }
`;
document.head.appendChild(style);
