/**
 * ModernShop Checkout Application
 * Handles the multi-step checkout process
 */

class CheckoutApp {
    constructor() {
        this.currentStep = 1;
        this.maxStep = 4;
        this.orderData = {
            customer: {},
            shipping: {},
            payment: {},
            items: [],
            totals: {
                subtotal: 0,
                shipping: 9.99,
                tax: 0,
                discount: 0,
                total: 0
            }
        };

        this.promoCodes = {
            'SAVE10': { type: 'percentage', value: 10, description: '10% off' },
            'SAVE20': { type: 'percentage', value: 20, description: '20% off' },
            'FREE5': { type: 'fixed', value: 5, description: '$5 off' },
            'FREESHIP': { type: 'shipping', value: 0, description: 'Free shipping' }
        };

        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initialize());
        } else {
            this.initialize();
        }
    }

    initialize() {
        this.loadCartData();
        this.setupEventListeners();
        this.updateOrderSummary();
        this.setupFormValidation();
        
        console.log('Checkout initialized');
    }

    loadCartData() {
        // Load cart data from localStorage
        try {
            const cartData = localStorage.getItem('modernshop_cart');
            if (cartData) {
                const cart = JSON.parse(cartData);
                
                // Simulate product data (in real app, this would come from API)
                const products = [
                    {
                        id: 1,
                        name: "Premium Wireless Headphones",
                        price: 199.99,
                        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=100&h=100&fit=crop"
                    },
                    {
                        id: 2,
                        name: "Smart Fitness Watch",
                        price: 299.99,
                        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop"
                    },
                    // Add more products as needed
                ];

                this.orderData.items = cart.map(item => {
                    const product = products.find(p => p.id === item.productId) || {
                        id: item.productId,
                        name: `Product ${item.productId}`,
                        price: 99.99,
                        image: "https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop"
                    };
                    
                    return {
                        ...item,
                        ...product,
                        total: product.price * item.quantity
                    };
                });
            }
        } catch (error) {
            console.warn('Failed to load cart data:', error);
        }

        // If no items, redirect to main page
        if (this.orderData.items.length === 0) {
            alert('Your cart is empty. Redirecting to shop...');
            window.location.href = 'index.html';
        }
    }

    setupEventListeners() {
        // Navigation buttons
        const nextBtn = document.getElementById('nextBtn');
        const backBtn = document.getElementById('backBtn');

        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextStep());
        }

        if (backBtn) {
            backBtn.addEventListener('click', () => this.previousStep());
        }

        // Form submission
        const customerForm = document.getElementById('customerForm');
        const shippingForm = document.getElementById('shippingForm');

        if (customerForm) {
            customerForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveCustomerInfo();
                this.nextStep();
            });
        }

        if (shippingForm) {
            shippingForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveShippingInfo();
                this.nextStep();
            });
        }

        // Promo code
        const applyPromoBtn = document.getElementById('applyPromo');
        if (applyPromoBtn) {
            applyPromoBtn.addEventListener('click', () => this.applyPromoCode());
        }

        const promoInput = document.getElementById('promoCode');
        if (promoInput) {
            promoInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.applyPromoCode();
                }
            });
        }

        // Payment method selection
        this.setupPaymentMethodEvents();

        // Card formatting
        this.setupCardFormatting();
    }

    setupPaymentMethodEvents() {
        const paymentMethods = document.querySelectorAll('input[name="paymentMethod"]');
        paymentMethods.forEach(method => {
            method.addEventListener('change', (e) => {
                this.selectPaymentMethod(e.target.value);
            });
        });
    }

    selectPaymentMethod(method) {
        const cardForm = document.getElementById('cardForm');
        
        // Update visual selection
        document.querySelectorAll('input[name="paymentMethod"]').forEach(input => {
            const container = input.closest('.border');
            if (input.value === method) {
                container.classList.remove('border-gray-300');
                container.classList.add('border-primary-500', 'bg-primary-50');
            } else {
                container.classList.add('border-gray-300');
                container.classList.remove('border-primary-500', 'bg-primary-50');
            }
        });

        // Show/hide card form
        if (cardForm) {
            cardForm.style.display = method === 'card' ? 'block' : 'none';
        }
    }

    setupCardFormatting() {
        const cardNumberInput = document.querySelector('input[name="cardNumber"]');
        const expiryInput = document.querySelector('input[name="expiryDate"]');
        const cvvInput = document.querySelector('input[name="cvv"]');

        if (cardNumberInput) {
            cardNumberInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
                e.target.value = value;
            });
        }

        if (expiryInput) {
            expiryInput.addEventListener('input', (e) => {
                let value = e.target.value.replace(/\D/g, '');
                if (value.length >= 2) {
                    value = value.substring(0, 2) + '/' + value.substring(2, 4);
                }
                e.target.value = value;
            });
        }

        if (cvvInput) {
            cvvInput.addEventListener('input', (e) => {
                e.target.value = e.target.value.replace(/\D/g, '');
            });
        }
    }

    setupFormValidation() {
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            const inputs = form.querySelectorAll('input[required]');
            inputs.forEach(input => {
                input.addEventListener('blur', () => this.validateInput(input));
                input.addEventListener('input', () => this.clearValidationError(input));
            });
        });
    }

    validateInput(input) {
        const isValid = input.checkValidity();
        
        if (!isValid) {
            input.classList.add('border-red-500');
            input.classList.remove('border-gray-300');
            this.showInputError(input, input.validationMessage);
        } else {
            input.classList.remove('border-red-500');
            input.classList.add('border-gray-300');
            this.clearInputError(input);
        }

        return isValid;
    }

    clearValidationError(input) {
        input.classList.remove('border-red-500');
        input.classList.add('border-gray-300');
        this.clearInputError(input);
    }

    showInputError(input, message) {
        this.clearInputError(input);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'text-red-500 text-sm mt-1';
        errorDiv.textContent = message;
        errorDiv.dataset.errorFor = input.name;
        
        input.parentNode.appendChild(errorDiv);
    }

    clearInputError(input) {
        const existingError = input.parentNode.querySelector(`[data-error-for="${input.name}"]`);
        if (existingError) {
            existingError.remove();
        }
    }

    validateCurrentStep() {
        let isValid = true;
        let currentSection;

        switch (this.currentStep) {
            case 1:
                currentSection = document.getElementById('customerForm');
                break;
            case 2:
                currentSection = document.getElementById('shippingForm');
                break;
            case 3:
                currentSection = document.getElementById('paymentMethod');
                break;
            default:
                return true;
        }

        if (currentSection) {
            const requiredInputs = currentSection.querySelectorAll('input[required], select[required]');
            requiredInputs.forEach(input => {
                if (!this.validateInput(input)) {
                    isValid = false;
                }
            });
        }

        return isValid;
    }

    nextStep() {
        if (!this.validateCurrentStep()) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        if (this.currentStep < this.maxStep) {
            this.currentStep++;
            this.updateStepDisplay();
            
            if (this.currentStep === 4) {
                this.processOrder();
            }
        }
    }

    previousStep() {
        if (this.currentStep > 1) {
            this.currentStep--;
            this.updateStepDisplay();
        }
    }

    updateStepDisplay() {
        // Update progress indicators
        for (let i = 1; i <= this.maxStep; i++) {
            const step = document.getElementById(`step${i}`);
            const progress = document.getElementById(`progress${i}`);

            if (step) {
                if (i <= this.currentStep) {
                    step.className = 'w-10 h-10 bg-primary-600 text-white rounded-full flex items-center justify-center font-semibold';
                } else {
                    step.className = 'w-10 h-10 bg-gray-300 text-gray-500 rounded-full flex items-center justify-center font-semibold';
                }
            }

            if (progress) {
                if (i < this.currentStep) {
                    progress.className = 'w-16 h-1 bg-primary-600';
                } else {
                    progress.className = 'w-16 h-1 bg-gray-300';
                }
            }
        }

        // Show/hide sections
        const sections = ['customerInfo', 'shippingAddress', 'paymentMethod', 'orderConfirmation'];
        const navigation = document.getElementById('checkoutNavigation');

        sections.forEach((sectionId, index) => {
            const section = document.getElementById(sectionId);
            if (section) {
                section.style.display = (index + 1 === this.currentStep) ? 'block' : 'none';
            }
        });

        // Update navigation buttons
        const backBtn = document.getElementById('backBtn');
        const nextBtn = document.getElementById('nextBtn');

        if (backBtn) {
            backBtn.style.display = this.currentStep > 1 ? 'block' : 'none';
        }

        if (nextBtn && navigation) {
            if (this.currentStep === 4) {
                navigation.style.display = 'none';
            } else {
                navigation.style.display = 'flex';
                if (this.currentStep === 3) {
                    nextBtn.innerHTML = 'Complete Order <i class="fas fa-check ml-2"></i>';
                } else {
                    nextBtn.innerHTML = 'Continue to Payment <i class="fas fa-arrow-right ml-2"></i>';
                }
            }
        }
    }

    saveCustomerInfo() {
        const form = document.getElementById('customerForm');
        if (form) {
            const formData = new FormData(form);
            this.orderData.customer = Object.fromEntries(formData);
        }
    }

    saveShippingInfo() {
        const form = document.getElementById('shippingForm');
        if (form) {
            const formData = new FormData(form);
            this.orderData.shipping = Object.fromEntries(formData);
        }
    }

    savePaymentInfo() {
        const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked');
        if (paymentMethod) {
            this.orderData.payment.method = paymentMethod.value;
            
            if (paymentMethod.value === 'card') {
                const cardForm = document.getElementById('cardForm');
                if (cardForm) {
                    const formData = new FormData(cardForm);
                    this.orderData.payment.card = Object.fromEntries(formData);
                }
            }
        }
    }

    updateOrderSummary() {
        const orderItemsContainer = document.getElementById('orderItems');
        const subtotalEl = document.getElementById('subtotal');
        const shippingEl = document.getElementById('shipping');
        const taxEl = document.getElementById('tax');
        const finalTotalEl = document.getElementById('finalTotal');

        if (orderItemsContainer) {
            orderItemsContainer.innerHTML = '';
            
            this.orderData.items.forEach(item => {
                const itemEl = document.createElement('div');
                itemEl.className = 'flex items-center space-x-3';
                itemEl.innerHTML = `
                    <img src="${item.image}" alt="${item.name}" class="w-12 h-12 object-cover rounded">
                    <div class="flex-1">
                        <h4 class="font-medium text-sm">${item.name}</h4>
                        <p class="text-xs text-gray-500">Qty: ${item.quantity}</p>
                    </div>
                    <span class="font-semibold">${this.formatCurrency(item.total)}</span>
                `;
                orderItemsContainer.appendChild(itemEl);
            });
        }

        // Calculate totals
        this.calculateTotals();

        // Update display
        if (subtotalEl) subtotalEl.textContent = this.formatCurrency(this.orderData.totals.subtotal);
        if (shippingEl) shippingEl.textContent = this.formatCurrency(this.orderData.totals.shipping);
        if (taxEl) taxEl.textContent = this.formatCurrency(this.orderData.totals.tax);
        if (finalTotalEl) finalTotalEl.textContent = this.formatCurrency(this.orderData.totals.total);
    }

    calculateTotals() {
        // Calculate subtotal
        this.orderData.totals.subtotal = this.orderData.items.reduce((sum, item) => sum + item.total, 0);
        
        // Calculate tax (8.5% for demonstration)
        this.orderData.totals.tax = this.orderData.totals.subtotal * 0.085;
        
        // Calculate total
        this.orderData.totals.total = 
            this.orderData.totals.subtotal + 
            this.orderData.totals.shipping + 
            this.orderData.totals.tax - 
            this.orderData.totals.discount;
    }

    applyPromoCode() {
        const promoInput = document.getElementById('promoCode');
        if (!promoInput) return;

        const code = promoInput.value.trim().toUpperCase();
        const promo = this.promoCodes[code];

        if (!promo) {
            this.showToast('Invalid promo code', 'error');
            return;
        }

        let discount = 0;
        
        switch (promo.type) {
            case 'percentage':
                discount = this.orderData.totals.subtotal * (promo.value / 100);
                break;
            case 'fixed':
                discount = promo.value;
                break;
            case 'shipping':
                this.orderData.totals.shipping = 0;
                document.getElementById('shipping').textContent = 'FREE';
                break;
        }

        if (promo.type !== 'shipping') {
            this.orderData.totals.discount = discount;
            
            const promoDiscountEl = document.getElementById('promoDiscount');
            const discountAmountEl = document.getElementById('discountAmount');
            
            if (promoDiscountEl && discountAmountEl) {
                promoDiscountEl.classList.remove('hidden');
                discountAmountEl.textContent = `-${this.formatCurrency(discount)}`;
            }
        }

        this.calculateTotals();
        this.updateOrderSummary();
        this.showToast(`Promo code applied: ${promo.description}`, 'success');
        
        // Disable promo input
        promoInput.disabled = true;
        document.getElementById('applyPromo').disabled = true;
    }

    processOrder() {
        this.savePaymentInfo();
        
        // Generate order number
        const orderNumber = 'MS' + Date.now().toString().slice(-6);
        document.getElementById('orderNumber').textContent = orderNumber;
        
        // Clear cart
        localStorage.removeItem('modernshop_cart');
        
        // Show success message
        this.showToast('Order placed successfully! 🎉', 'success');
        
        console.log('Order processed:', {
            orderNumber,
            ...this.orderData
        });
    }

    formatCurrency(amount) {
        // Format as Rs with two decimals
        return `Rs ${amount.toFixed(2)}`;
    }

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
}

// Global function for payment method selection (called from HTML)
function selectPaymentMethod(method) {
    if (window.checkoutApp) {
        window.checkoutApp.selectPaymentMethod(method);
    }
}

// Initialize checkout app
window.addEventListener('load', () => {
    window.checkoutApp = new CheckoutApp();
});