/**
 * ModernShop Components - React-inspired Component System
 * Reusable UI components with state management
 */

class Component {
    constructor(element, props = {}) {
        this.element = element;
        this.props = props;
        this.unsubscribe = null;
    }

    // Subscribe to store changes
    connectStore(callback) {
        this.unsubscribe = window.store.subscribe(callback);
    }

    // Clean up subscriptions
    destroy() {
        if (this.unsubscribe) {
            this.unsubscribe();
        }
    }

    // Utility method to create elements
    createElement(tag, className = '', innerHTML = '') {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (innerHTML) element.innerHTML = innerHTML;
        return element;
    }

    // Utility method to format currency
    formatCurrency(amount) {
        // Format as Rs with two decimals
        return `Rs ${amount.toFixed(2)}`;
    }

    // Utility method to generate star rating
    generateStars(rating, maxRating = 5) {
        const fullStars = Math.floor(rating);
        const hasHalfStar = rating % 1 !== 0;
        let starsHTML = '';

        for (let i = 0; i < fullStars; i++) {
            starsHTML += '<i class="fas fa-star star-filled"></i>';
        }

        if (hasHalfStar) {
            starsHTML += '<i class="fas fa-star-half-alt star-filled"></i>';
        }

        const emptyStars = maxRating - fullStars - (hasHalfStar ? 1 : 0);
        for (let i = 0; i < emptyStars; i++) {
            starsHTML += '<i class="far fa-star star-empty"></i>';
        }

        return starsHTML;
    }
}

// Product Card Component
class ProductCard extends Component {
    constructor(element, product) {
        super(element, { product });
        this.render();
        this.attachEventListeners();
    }

    render() {
        const { product } = this.props;
        const discountPercentage = product.originalPrice 
            ? Math.round((1 - product.price / product.originalPrice) * 100)
            : 0;

        this.element.className = 'product-card bg-white rounded-lg shadow-md overflow-hidden relative';
        this.element.innerHTML = `
            ${!product.inStock ? '<div class="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded text-xs font-semibold z-10">Out of Stock</div>' : ''}
            ${discountPercentage > 0 ? `<div class="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded text-xs font-semibold z-10">-${discountPercentage}%</div>` : ''}
            
            <div class="relative overflow-hidden">
                <img 
                    src="${product.image}" 
                    alt="${product.name}"
                    class="product-image w-full h-48 object-cover"
                    loading="lazy"
                >
                <div class="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-20 transition-all duration-300 flex items-center justify-center opacity-0 hover:opacity-100">
                    <button class="view-product bg-white text-gray-900 px-4 py-2 rounded-lg font-semibold transform translate-y-4 hover:translate-y-0 transition-transform duration-300">
                        Quick View
                    </button>
                </div>
            </div>
            
            <div class="p-4">
                <div class="mb-2">
                    <span class="text-xs text-gray-500 uppercase tracking-wide">${this.getCategoryDisplayName(product.category)}</span>
                </div>
                
                <h3 class="font-semibold text-gray-900 mb-2 line-clamp-2">${product.name}</h3>
                
                <div class="flex items-center mb-2">
                    <div class="flex items-center mr-2">
                        ${this.generateStars(product.rating)}
                    </div>
                    <span class="text-sm text-gray-500">(${product.reviews})</span>
                </div>
                
                <p class="text-sm text-gray-600 mb-3 line-clamp-2">${product.description}</p>
                
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-2">
                        <span class="text-lg font-bold text-gray-900 price-tag">${this.formatCurrency(product.price)}</span>
                        ${product.originalPrice ? `<span class="text-sm text-gray-500 line-through">${this.formatCurrency(product.originalPrice)}</span>` : ''}
                    </div>
                    
                    <button 
                        class="add-to-cart btn-primary bg-primary-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-primary-700 transition-colors ${!product.inStock ? 'opacity-50 cursor-not-allowed' : ''}"
                        ${!product.inStock ? 'disabled' : ''}
                    >
                        <i class="fas fa-shopping-cart mr-2"></i>
                        ${product.inStock ? 'Add to Cart' : 'Sold Out'}
                    </button>
                </div>
            </div>
        `;
    }

    getCategoryDisplayName(category) {
        const categoryMap = {
            'electronics': 'Electronics',
            'clothing': 'Clothing',
            'home': 'Home & Garden',
            'sports': 'Sports'
        };
        return categoryMap[category] || category;
    }

    attachEventListeners() {
        const addToCartBtn = this.element.querySelector('.add-to-cart');
        const viewProductBtn = this.element.querySelector('.view-product');

        if (addToCartBtn && !addToCartBtn.disabled) {
            addToCartBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.store.addToCart(this.props.product.id);
                
                // Visual feedback
                addToCartBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Added!';
                setTimeout(() => {
                    addToCartBtn.innerHTML = '<i class="fas fa-shopping-cart mr-2"></i>Add to Cart';
                }, 1500);
            });
        }

        if (viewProductBtn) {
            viewProductBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                window.store.openProductModal(this.props.product.id);
            });
        }

        // Click on card to view product
        this.element.addEventListener('click', () => {
            window.store.openProductModal(this.props.product.id);
        });
    }
}

// Cart Item Component
class CartItem extends Component {
    constructor(element, cartItem) {
        super(element, { cartItem });
        this.render();
        this.attachEventListeners();
    }

    render() {
        const { cartItem } = this.props;
        const { product } = cartItem;
        
        if (!product) return;

        this.element.className = 'cart-item border-b border-gray-200 pb-4 last:border-b-0';
        this.element.innerHTML = `
            <div class="flex space-x-4">
                <img 
                    src="${product.image}" 
                    alt="${product.name}"
                    class="w-16 h-16 object-cover rounded-lg"
                >
                
                <div class="flex-1">
                    <h4 class="font-semibold text-gray-900 mb-1">${product.name}</h4>
                    <p class="text-sm text-gray-500 mb-2">${this.formatCurrency(product.price)} each</p>
                    
                    <div class="flex items-center justify-between">
                        <div class="flex items-center space-x-2">
                            <button class="quantity-decrease w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">
                                <i class="fas fa-minus text-xs"></i>
                            </button>
                            <span class="quantity-display w-8 text-center font-semibold">${cartItem.quantity}</span>
                            <button class="quantity-increase w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center">
                                <i class="fas fa-plus text-xs"></i>
                            </button>
                        </div>
                        
                        <div class="flex items-center space-x-3">
                            <span class="font-bold text-primary-600">${this.formatCurrency(product.price * cartItem.quantity)}</span>
                            <button class="remove-item text-red-500 hover:text-red-700 p-1">
                                <i class="fas fa-trash-alt"></i>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }

    attachEventListeners() {
        const decreaseBtn = this.element.querySelector('.quantity-decrease');
        const increaseBtn = this.element.querySelector('.quantity-increase');
        const removeBtn = this.element.querySelector('.remove-item');

        decreaseBtn.addEventListener('click', () => {
            const newQuantity = this.props.cartItem.quantity - 1;
            window.store.updateCartItemQuantity(this.props.cartItem.productId, newQuantity);
        });

        increaseBtn.addEventListener('click', () => {
            const newQuantity = this.props.cartItem.quantity + 1;
            window.store.updateCartItemQuantity(this.props.cartItem.productId, newQuantity);
        });

        removeBtn.addEventListener('click', () => {
            window.store.removeFromCart(this.props.cartItem.productId);
        });
    }
}

// Products Grid Component
class ProductsGrid extends Component {
    constructor(element) {
        super(element);
        this.productCards = [];
        this.connectStore(this.handleStateChange.bind(this));
    }

    handleStateChange(state, changes) {
        if (changes.type === 'PRODUCTS_LOADED' || changes.type === 'FILTERS_APPLIED') {
            this.render(state.filteredProducts, state.ui.isLoading);
        } else if (changes.type === 'LOADING_START') {
            this.showLoading();
        }
    }

    showLoading() {
        const loadingEl = document.getElementById('loadingState');
        const gridEl = document.getElementById('productsGrid');
        const noResultsEl = document.getElementById('noResults');

        if (loadingEl) loadingEl.classList.remove('hidden');
        if (gridEl) gridEl.classList.add('hidden');
        if (noResultsEl) noResultsEl.classList.add('hidden');
    }

    render(products, isLoading) {
        const loadingEl = document.getElementById('loadingState');
        const gridEl = document.getElementById('productsGrid');
        const noResultsEl = document.getElementById('noResults');
        const countEl = document.getElementById('productCount');

        // Hide loading
        if (loadingEl) loadingEl.classList.add('hidden');

        // Update product count
        if (countEl) {
            countEl.textContent = `${products.length} products found`;
        }

        // Clean up existing product cards
        this.productCards.forEach(card => card.destroy());
        this.productCards = [];

        if (products.length === 0) {
            if (gridEl) gridEl.classList.add('hidden');
            if (noResultsEl) noResultsEl.classList.remove('hidden');
            return;
        }

        // Show grid and hide no results
        if (gridEl) gridEl.classList.remove('hidden');
        if (noResultsEl) noResultsEl.classList.add('hidden');

        // Clear grid
        this.element.innerHTML = '';

        // Create product cards
        products.forEach(product => {
            const cardElement = this.createElement('div');
            const productCard = new ProductCard(cardElement, product);
            this.productCards.push(productCard);
            this.element.appendChild(cardElement);
        });
    }

    destroy() {
        super.destroy();
        this.productCards.forEach(card => card.destroy());
    }
}

// Shopping Cart Component
class ShoppingCart extends Component {
    constructor(element) {
        super(element);
        this.cartItems = [];
        this.connectStore(this.handleStateChange.bind(this));
        this.render();
    }

    handleStateChange(state, changes) {
        if (changes.type?.startsWith('CART_') || changes.type === 'PRODUCTS_LOADED') {
            this.updateCartDisplay(state);
        }
    }

    render() {
        // Cart is rendered in HTML, we just need to update content
        this.updateCartDisplay(window.store.state);
    }

    updateCartDisplay(state) {
        const cartItems = window.store.getCartItemsWithProducts();
        const cartCount = window.store.getCartItemsCount();
        const cartTotal = window.store.getCartTotal();

        // Update cart count badge
        const cartCountEl = document.getElementById('cartCount');
        if (cartCountEl) {
            cartCountEl.textContent = cartCount;
            if (cartCount > 0) {
                cartCountEl.classList.add('cart-badge-updated');
                setTimeout(() => {
                    cartCountEl.classList.remove('cart-badge-updated');
                }, 600);
            }
        }

        // Update cart total
        const cartTotalEl = document.getElementById('cartTotal');
        if (cartTotalEl) {
            cartTotalEl.textContent = this.formatCurrency(cartTotal);
        }

        // Show/hide empty cart state
        const emptyCartEl = document.getElementById('emptyCart');
        const cartFooterEl = document.getElementById('cartFooter');
        
        if (emptyCartEl) {
            emptyCartEl.style.display = cartItems.length === 0 ? 'block' : 'none';
        }
        
        if (cartFooterEl) {
            cartFooterEl.style.display = cartItems.length === 0 ? 'none' : 'block';
        }

        // Update cart items
        const cartItemsContainer = document.getElementById('cartItems');
        if (cartItemsContainer) {
            // Clean up existing cart items
            this.cartItems.forEach(item => item.destroy());
            this.cartItems = [];

            // Clear container
            cartItemsContainer.innerHTML = '';

            // Create cart items
            cartItems.forEach(cartItem => {
                const itemElement = this.createElement('div', 'mb-4');
                const cartItemComponent = new CartItem(itemElement, cartItem);
                this.cartItems.push(cartItemComponent);
                cartItemsContainer.appendChild(itemElement);
            });
        }
    }

    destroy() {
        super.destroy();
        this.cartItems.forEach(item => item.destroy());
    }
}

// Product Modal Component
class ProductModal extends Component {
    constructor(element) {
        super(element);
        this.connectStore(this.handleStateChange.bind(this));
    }

    handleStateChange(state, changes) {
        if (changes.type === 'PRODUCT_MODAL_OPENED') {
            this.show(state.ui.selectedProduct);
        } else if (changes.type === 'PRODUCT_MODAL_CLOSED') {
            this.hide();
        }
    }

    show(product) {
        if (!product) return;

        this.updateContent(product);
        this.element.classList.remove('hidden');
        this.element.classList.add('modal-enter');
        document.body.style.overflow = 'hidden';
    }

    hide() {
        this.element.classList.add('hidden');
        this.element.classList.remove('modal-enter');
        document.body.style.overflow = 'auto';
    }

    updateContent(product) {
        // Update modal content
        const titleEl = document.getElementById('modalTitle');
        const categoryEl = document.getElementById('modalCategory');
        const priceEl = document.getElementById('modalPrice');
        const imageEl = document.getElementById('modalImage');
        const ratingEl = document.getElementById('modalRating');
        const descriptionEl = document.getElementById('modalDescription');

        if (titleEl) titleEl.textContent = product.name;
        if (categoryEl) categoryEl.textContent = this.getCategoryDisplayName(product.category);
        if (priceEl) priceEl.textContent = this.formatCurrency(product.price);
        if (imageEl) {
            imageEl.src = product.image;
            imageEl.alt = product.name;
        }
        if (ratingEl) {
            ratingEl.innerHTML = `
                ${this.generateStars(product.rating)}
                <span class="text-sm text-gray-500">(${product.reviews} reviews)</span>
            `;
        }
        if (descriptionEl) descriptionEl.textContent = product.description;

        // Update add to cart button
        const addToCartBtn = document.getElementById('modalAddToCart');
        if (addToCartBtn) {
            addToCartBtn.disabled = !product.inStock;
            addToCartBtn.textContent = product.inStock ? 'Add to Cart' : 'Out of Stock';
            addToCartBtn.className = `flex-1 py-3 rounded-lg font-semibold transition-colors ${
                product.inStock 
                    ? 'bg-primary-600 text-white hover:bg-primary-700' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`;

            // Remove existing event listeners and add new one
            const newBtn = addToCartBtn.cloneNode(true);
            addToCartBtn.parentNode.replaceChild(newBtn, addToCartBtn);

            if (product.inStock) {
                newBtn.addEventListener('click', () => {
                    const quantityInput = document.getElementById('modalQuantity');
                    const quantity = quantityInput ? parseInt(quantityInput.value) || 1 : 1;
                    window.store.addToCart(product.id, quantity);
                    window.store.closeProductModal();
                });
            }
        }
    }

    getCategoryDisplayName(category) {
        const categoryMap = {
            'electronics': 'Electronics',
            'clothing': 'Clothing',
            'home': 'Home & Garden',
            'sports': 'Sports'
        };
        return categoryMap[category] || category;
    }
}

// Export components for use in app.js
window.Components = {
    ProductCard,
    CartItem,
    ProductsGrid,
    ShoppingCart,
    ProductModal
};