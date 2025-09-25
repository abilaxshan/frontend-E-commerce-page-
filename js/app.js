/**
 * ModernShop Main Application
 * Initializes and manages the e-commerce application
 */

class ModernShopApp {
    constructor() {
        this.components = {};
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }

    initialize() {
        this.setupComponents();
        this.setupEventListeners();
        this.setupKeyboardNavigation();
        
        console.log('ModernShop initialized successfully');
    }

    setupComponents() {
        // Initialize Products Grid
        const productsGrid = document.getElementById('productsGrid');
        if (productsGrid) {
            this.components.productsGrid = new window.Components.ProductsGrid(productsGrid);
        }

        // Initialize Shopping Cart
        const cartSidebar = document.getElementById('cartSidebar');
        if (cartSidebar) {
            this.components.shoppingCart = new window.Components.ShoppingCart(cartSidebar);
        }

        // Initialize Product Modal
        const productModal = document.getElementById('productModal');
        if (productModal) {
            this.components.productModal = new window.Components.ProductModal(productModal);
        }
    }

    setupEventListeners() {
        this.setupNavigationEvents();
        this.setupCartEvents();
        this.setupSearchEvents();
        this.setupFilterEvents();
        this.setupModalEvents();
        this.setupMobileMenuEvents();
    }

    setupNavigationEvents() {
        // Smooth scrolling for navigation links
        const navLinks = document.querySelectorAll('nav a[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const target = document.querySelector(link.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // Header scroll effect
        let lastScrollY = window.scrollY;
        const header = document.querySelector('nav');
        
        window.addEventListener('scroll', () => {
            const currentScrollY = window.scrollY;
            
            if (header) {
                if (currentScrollY > lastScrollY && currentScrollY > 100) {
                    // Scrolling down
                    header.style.transform = 'translateY(-100%)';
                } else {
                    // Scrolling up
                    header.style.transform = 'translateY(0)';
                }
            }
            
            lastScrollY = currentScrollY;
        });
    }

    setupCartEvents() {
        // Cart toggle button
        const cartToggle = document.getElementById('cartToggle');
        if (cartToggle) {
            cartToggle.addEventListener('click', () => {
                window.store.toggleCart();
            });
        }

        // Close cart button
        const closeCart = document.getElementById('closeCart');
        if (closeCart) {
            closeCart.addEventListener('click', () => {
                window.store.closeCart();
            });
        }

        // Cart overlay
        const cartOverlay = document.getElementById('cartOverlay');
        if (cartOverlay) {
            cartOverlay.addEventListener('click', () => {
                window.store.closeCart();
            });
        }

        // Checkout button
        const checkoutBtn = document.getElementById('checkoutBtn');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                this.handleCheckout();
            });
        }

        // Subscribe to cart state changes for sidebar visibility
        window.store.subscribe((state, changes) => {
            if (changes.type === 'CART_OPENED' || changes.type === 'CART_CLOSED' || changes.type === 'CART_TOGGLED') {
                this.updateCartSidebarVisibility(state.ui.cartOpen);
            }
        });
    }

    updateCartSidebarVisibility(isOpen) {
        const cartSidebar = document.getElementById('cartSidebar');
        const cartOverlay = document.getElementById('cartOverlay');

        if (cartSidebar && cartOverlay) {
            if (isOpen) {
                cartSidebar.classList.remove('translate-x-full');
                cartSidebar.classList.add('translate-x-0');
                cartOverlay.classList.remove('hidden');
                document.body.style.overflow = 'hidden';
            } else {
                cartSidebar.classList.remove('translate-x-0');
                cartSidebar.classList.add('translate-x-full');
                cartOverlay.classList.add('hidden');
                document.body.style.overflow = 'auto';
            }
        }
    }

    setupSearchEvents() {
        const searchInput = document.getElementById('searchInput');
        const mobileSearchInput = document.getElementById('mobileSearchInput');
        
        const handleSearch = (input) => {
            let searchTimeout;
            input.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    window.store.setFilter('searchQuery', e.target.value.trim());
                }, 300); // Debounce search
            });

            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    clearTimeout(searchTimeout);
                    window.store.setFilter('searchQuery', e.target.value.trim());
                }
            });
        };

        if (searchInput) handleSearch(searchInput);
        if (mobileSearchInput) handleSearch(mobileSearchInput);

        // Sync search inputs
        const syncSearch = (source, target) => {
            if (source && target) {
                source.addEventListener('input', () => {
                    target.value = source.value;
                });
            }
        };

        syncSearch(searchInput, mobileSearchInput);
        syncSearch(mobileSearchInput, searchInput);
    }

    setupFilterEvents() {
        // Category filter
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                window.store.setFilter('category', e.target.value);
            });
        }

        // Price filter
        const priceFilter = document.getElementById('priceFilter');
        if (priceFilter) {
            priceFilter.addEventListener('change', (e) => {
                window.store.setFilter('priceRange', e.target.value);
            });
        }

        // Sort filter
        const sortFilter = document.getElementById('sortFilter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                window.store.setFilter('sortBy', e.target.value);
            });
        }

        // Reset filters button (if you want to add one)
        this.createResetFiltersButton();
    }

    createResetFiltersButton() {
        const filtersSection = document.querySelector('section.bg-white.py-6.border-b');
        if (filtersSection) {
            const resetBtn = document.createElement('button');
            resetBtn.className = 'text-primary-600 hover:text-primary-700 font-medium text-sm';
            resetBtn.innerHTML = '<i class="fas fa-refresh mr-1"></i> Reset Filters';
            resetBtn.addEventListener('click', () => {
                // Reset all filters
                window.store.setState({
                    filters: {
                        category: '',
                        priceRange: '',
                        searchQuery: '',
                        sortBy: 'featured'
                    }
                });

                // Reset form inputs
                const categoryFilter = document.getElementById('categoryFilter');
                const priceFilter = document.getElementById('priceFilter');
                const sortFilter = document.getElementById('sortFilter');
                const searchInput = document.getElementById('searchInput');
                const mobileSearchInput = document.getElementById('mobileSearchInput');

                if (categoryFilter) categoryFilter.value = '';
                if (priceFilter) priceFilter.value = '';
                if (sortFilter) sortFilter.value = 'featured';
                if (searchInput) searchInput.value = '';
                if (mobileSearchInput) mobileSearchInput.value = '';

                // Apply filters
                window.store.applyFilters();
            });

            // Add reset button to filters section
            const container = filtersSection.querySelector('.max-w-7xl > div');
            if (container) {
                container.appendChild(resetBtn);
            }
        }
    }

    setupModalEvents() {
        // Close modal button
        const closeModal = document.getElementById('closeModal');
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                window.store.closeProductModal();
            });
        }

        // Modal overlay click to close
        const productModal = document.getElementById('productModal');
        if (productModal) {
            productModal.addEventListener('click', (e) => {
                if (e.target === productModal) {
                    window.store.closeProductModal();
                }
            });
        }

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                if (window.store.state.ui.productModalOpen) {
                    window.store.closeProductModal();
                } else if (window.store.state.ui.cartOpen) {
                    window.store.closeCart();
                }
            }
        });
    }

    setupMobileMenuEvents() {
        const mobileMenuToggle = document.getElementById('mobileMenuToggle');
        const mobileMenu = document.getElementById('mobileMenu');

        if (mobileMenuToggle && mobileMenu) {
            mobileMenuToggle.addEventListener('click', () => {
                mobileMenu.classList.toggle('hidden');
                
                // Toggle hamburger/close icon
                const icon = mobileMenuToggle.querySelector('i');
                if (icon) {
                    if (mobileMenu.classList.contains('hidden')) {
                        icon.className = 'fas fa-bars text-xl';
                    } else {
                        icon.className = 'fas fa-times text-xl';
                    }
                }
            });

            // Close mobile menu when clicking on a link
            const mobileMenuLinks = mobileMenu.querySelectorAll('a');
            mobileMenuLinks.forEach(link => {
                link.addEventListener('click', () => {
                    mobileMenu.classList.add('hidden');
                    const icon = mobileMenuToggle.querySelector('i');
                    if (icon) {
                        icon.className = 'fas fa-bars text-xl';
                    }
                });
            });
        }
    }

    setupKeyboardNavigation() {
        // Add keyboard navigation for better accessibility
        document.addEventListener('keydown', (e) => {
            // Tab navigation improvements
            if (e.key === 'Tab') {
                document.body.classList.add('keyboard-nav');
            }
        });

        document.addEventListener('mousedown', () => {
            document.body.classList.remove('keyboard-nav');
        });

        // Add CSS for keyboard navigation
        const style = document.createElement('style');
        style.textContent = `
            .keyboard-nav *:focus {
                outline: 2px solid #3b82f6 !important;
                outline-offset: 2px !important;
            }
        `;
        document.head.appendChild(style);
    }

    handleCheckout() {
        const cartItems = window.store.getCartItemsWithProducts();

        if (cartItems.length === 0) {
            window.store.showToast('Your cart is empty', 'error');
            return;
        }

        // Redirect to checkout page
        window.location.href = 'checkout.html';
    }

    // Utility methods
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Lazy loading for images (if needed)
    setupLazyLoading() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                });
            });

            const lazyImages = document.querySelectorAll('img[data-src]');
            lazyImages.forEach(img => imageObserver.observe(img));
        }
    }

    // Performance monitoring
    logPerformanceMetrics() {
        if ('performance' in window) {
            window.addEventListener('load', () => {
                setTimeout(() => {
                    const perfData = performance.getEntriesByType('navigation')[0];
                    console.log('Performance Metrics:', {
                        'DOM Content Loaded': perfData.domContentLoadedEventEnd - perfData.domContentLoadedEventStart,
                        'Load Complete': perfData.loadEventEnd - perfData.loadEventStart,
                        'First Paint': performance.getEntriesByType('paint').find(entry => entry.name === 'first-paint')?.startTime
                    });
                }, 0);
            });
        }
    }

    // Cleanup method
    destroy() {
        // Clean up components
        Object.values(this.components).forEach(component => {
            if (component.destroy) {
                component.destroy();
            }
        });

        // Reset scroll behavior
        document.body.style.overflow = 'auto';
        
        console.log('ModernShop app destroyed');
    }
}

// Initialize the application
window.addEventListener('load', () => {
    window.modernShopApp = new ModernShopApp();
});

// Export for potential external use
window.ModernShopApp = ModernShopApp;