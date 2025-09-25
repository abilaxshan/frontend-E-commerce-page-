/**
 * ModernShop Store - React-inspired State Management
 * Centralized store with observer pattern for state management
 */

class ModernShopStore {
    constructor() {
        this.state = {
            products: [],
            filteredProducts: [],
            cart: [],
            filters: {
                category: '',
                priceRange: '',
                searchQuery: '',
                sortBy: 'featured'
            },
            ui: {
                isLoading: false,
                cartOpen: false,
                selectedProduct: null,
                productModalOpen: false
            }
        };

        this.observers = [];
        this.init();
    }

    // Initialize store with sample data
    init() {
        this.loadProducts();
        this.loadCartFromStorage();
    }

    // Observer pattern for state management
    subscribe(callback) {
        this.observers.push(callback);
        return () => {
            this.observers = this.observers.filter(obs => obs !== callback);
        };
    }

    notify(changes = {}) {
        this.observers.forEach(callback => callback(this.state, changes));
    }

    // State updater with immutability
    setState(newState, changes = {}) {
        this.state = { ...this.state, ...newState };
        this.notify(changes);
    }

    // Update nested state objects
    updateState(path, value, changes = {}) {
        const keys = path.split('.');
        const newState = { ...this.state };
        let current = newState;

        for (let i = 0; i < keys.length - 1; i++) {
            current[keys[i]] = { ...current[keys[i]] };
            current = current[keys[i]];
        }

        current[keys[keys.length - 1]] = value;
        this.state = newState;
        this.notify(changes);
    }

    // Load sample products data
    loadProducts() {
        this.updateState('ui.isLoading', true, { type: 'LOADING_START' });

        // Simulate API call delay
        setTimeout(() => {
            const products = [
                {
                    id: 1,
                    name: "Premium Wireless Headphones",
                    price: 199.99,
                    originalPrice: 249.99,
                    category: "electronics",
                    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop",
                    rating: 4.8,
                    reviews: 124,
                    description: "Experience premium sound quality with these wireless noise-canceling headphones. Features 30-hour battery life and crystal-clear audio.",
                    inStock: true,
                    features: ["Noise Canceling", "30h Battery", "Wireless", "Premium Audio"]
                },
                {
                    id: 2,
                    name: "Smart Fitness Watch",
                    price: 299.99,
                    category: "electronics",
                    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=300&fit=crop",
                    rating: 4.6,
                    reviews: 89,
                    description: "Track your fitness goals with this advanced smartwatch. Features heart rate monitoring, GPS, and 7-day battery life.",
                    inStock: true,
                    features: ["Heart Rate Monitor", "GPS", "7-day Battery", "Water Resistant"]
                },
                {
                    id: 3,
                    name: "Organic Cotton T-Shirt",
                    price: 29.99,
                    originalPrice: 39.99,
                    category: "clothing",
                    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=300&fit=crop",
                    rating: 4.4,
                    reviews: 256,
                    description: "Comfortable and sustainable organic cotton t-shirt. Perfect for casual wear with a modern fit.",
                    inStock: true,
                    features: ["Organic Cotton", "Sustainable", "Modern Fit", "Machine Washable"]
                },
                {
                    id: 4,
                    name: "Modern Desk Lamp",
                    price: 89.99,
                    category: "home",
                    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=300&fit=crop",
                    rating: 4.7,
                    reviews: 67,
                    description: "Sleek LED desk lamp with adjustable brightness and color temperature. Perfect for work and study.",
                    inStock: true,
                    features: ["LED Lighting", "Adjustable", "Energy Efficient", "Modern Design"]
                },
                {
                    id: 5,
                    name: "Professional Backpack",
                    price: 79.99,
                    category: "clothing",
                    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=300&fit=crop",
                    rating: 4.5,
                    reviews: 143,
                    description: "Durable and stylish backpack perfect for professionals and students. Features laptop compartment and water-resistant material.",
                    inStock: true,
                    features: ["Laptop Compartment", "Water Resistant", "Ergonomic", "Professional Design"]
                },
                {
                    id: 6,
                    name: "Bluetooth Speaker",
                    price: 59.99,
                    originalPrice: 79.99,
                    category: "electronics",
                    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=300&fit=crop",
                    rating: 4.3,
                    reviews: 98,
                    description: "Portable Bluetooth speaker with rich bass and 12-hour battery life. Perfect for outdoor adventures.",
                    inStock: true,
                    features: ["Wireless", "12h Battery", "Water Resistant", "Rich Bass"]
                },
                {
                    id: 7,
                    name: "Running Shoes",
                    price: 129.99,
                    category: "sports",
                    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=300&fit=crop",
                    rating: 4.6,
                    reviews: 201,
                    description: "Comfortable running shoes with advanced cushioning and breathable material. Perfect for daily runs.",
                    inStock: false,
                    features: ["Advanced Cushioning", "Breathable", "Lightweight", "Durable"]
                },
                {
                    id: 8,
                    name: "Coffee Maker",
                    price: 149.99,
                    category: "home",
                    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&h=300&fit=crop",
                    rating: 4.8,
                    reviews: 167,
                    description: "Premium coffee maker with programmable settings and thermal carafe. Brew perfect coffee every time.",
                    inStock: true,
                    features: ["Programmable", "Thermal Carafe", "Auto Shut-off", "Premium Quality"]
                }
            ];

            this.setState({
                products,
                filteredProducts: products,
                ui: { ...this.state.ui, isLoading: false }
            }, { type: 'PRODUCTS_LOADED', products });
        }, 1500);
    }

    // Filter products based on current filters
    applyFilters() {
        let filtered = [...this.state.products];
        const { category, priceRange, searchQuery, sortBy } = this.state.filters;

        // Category filter
        if (category) {
            filtered = filtered.filter(product => product.category === category);
        }

        // Price range filter
        if (priceRange) {
            const [min, max] = priceRange.includes('+') 
                ? [parseInt(priceRange.replace('+', '')), Infinity]
                : priceRange.split('-').map(p => parseInt(p));
            
            filtered = filtered.filter(product => 
                product.price >= min && (max === Infinity || product.price <= max)
            );
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(product =>
                product.name.toLowerCase().includes(query) ||
                product.description.toLowerCase().includes(query) ||
                product.category.toLowerCase().includes(query)
            );
        }

        // Sort products
        switch (sortBy) {
            case 'price-low':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-high':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                filtered.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'rating':
                filtered.sort((a, b) => b.rating - a.rating);
                break;
            default: // featured
                // Keep original order for featured
                break;
        }

        this.updateState('filteredProducts', filtered, { type: 'FILTERS_APPLIED' });
    }

    // Filter actions
    setFilter(filterType, value) {
        const newFilters = { ...this.state.filters, [filterType]: value };
        this.updateState('filters', newFilters, { type: 'FILTER_CHANGED', filterType, value });
        this.applyFilters();
    }

    // Cart actions
    addToCart(productId, quantity = 1) {
        const product = this.state.products.find(p => p.id === productId);
        if (!product || !product.inStock) return;

        const existingItem = this.state.cart.find(item => item.productId === productId);
        let newCart;

        if (existingItem) {
            newCart = this.state.cart.map(item =>
                item.productId === productId
                    ? { ...item, quantity: item.quantity + quantity }
                    : item
            );
        } else {
            newCart = [...this.state.cart, {
                productId,
                quantity,
                addedAt: Date.now()
            }];
        }

        this.updateState('cart', newCart, { type: 'CART_ITEM_ADDED', productId, quantity });
        this.saveCartToStorage();
        this.showToast(`${product.name} added to cart!`, 'success');
    }

    removeFromCart(productId) {
        const newCart = this.state.cart.filter(item => item.productId !== productId);
        const product = this.state.products.find(p => p.id === productId);
        
        this.updateState('cart', newCart, { type: 'CART_ITEM_REMOVED', productId });
        this.saveCartToStorage();
        
        if (product) {
            this.showToast(`${product.name} removed from cart`, 'info');
        }
    }

    updateCartItemQuantity(productId, quantity) {
        if (quantity <= 0) {
            this.removeFromCart(productId);
            return;
        }

        const newCart = this.state.cart.map(item =>
            item.productId === productId
                ? { ...item, quantity }
                : item
        );

        this.updateState('cart', newCart, { type: 'CART_ITEM_UPDATED', productId, quantity });
        this.saveCartToStorage();
    }

    clearCart() {
        this.updateState('cart', [], { type: 'CART_CLEARED' });
        this.saveCartToStorage();
        this.showToast('Cart cleared', 'info');
    }

    // Cart calculations
    getCartTotal() {
        return this.state.cart.reduce((total, item) => {
            const product = this.state.products.find(p => p.id === item.productId);
            return total + (product ? product.price * item.quantity : 0);
        }, 0);
    }

    getCartItemsCount() {
        return this.state.cart.reduce((count, item) => count + item.quantity, 0);
    }

    getCartItemsWithProducts() {
        return this.state.cart.map(item => {
            const product = this.state.products.find(p => p.id === item.productId);
            return { ...item, product };
        }).filter(item => item.product);
    }

    // UI actions
    toggleCart() {
        this.updateState('ui.cartOpen', !this.state.ui.cartOpen, { type: 'CART_TOGGLED' });
    }

    openCart() {
        this.updateState('ui.cartOpen', true, { type: 'CART_OPENED' });
    }

    closeCart() {
        this.updateState('ui.cartOpen', false, { type: 'CART_CLOSED' });
    }

    openProductModal(productId) {
        const product = this.state.products.find(p => p.id === productId);
        this.setState({
            ui: {
                ...this.state.ui,
                selectedProduct: product,
                productModalOpen: true
            }
        }, { type: 'PRODUCT_MODAL_OPENED', product });
    }

    closeProductModal() {
        this.updateState('ui.productModalOpen', false, { type: 'PRODUCT_MODAL_CLOSED' });
        setTimeout(() => {
            this.updateState('ui.selectedProduct', null);
        }, 300);
    }

    // Utility methods
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerHTML = `
            <div class="flex items-center space-x-2">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
                <span>${message}</span>
            </div>
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (document.body.contains(toast)) {
                    document.body.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }

    // Storage methods
    saveCartToStorage() {
        try {
            localStorage.setItem('modernshop_cart', JSON.stringify(this.state.cart));
        } catch (error) {
            console.warn('Failed to save cart to localStorage:', error);
        }
    }

    loadCartFromStorage() {
        try {
            const saved = localStorage.getItem('modernshop_cart');
            if (saved) {
                const cart = JSON.parse(saved);
                this.updateState('cart', cart, { type: 'CART_LOADED' });
            }
        } catch (error) {
            console.warn('Failed to load cart from localStorage:', error);
        }
    }
}

// Create and export store instance
window.store = new ModernShopStore();