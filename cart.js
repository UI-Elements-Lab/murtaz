// Система корзины для услуг СТО

class CartSystem {
    constructor() {
        this.cart = [];
        this.services = [];
        this.init();
    }
    
    init() {
        this.loadCartFromStorage();
        this.loadServices();
        this.setupEventListeners();
        this.updateCartDisplay();
    }
    
    loadCartFromStorage() {
        const savedCart = localStorage.getItem('cart');
        this.cart = savedCart ? JSON.parse(savedCart) : [];
    }
    
    saveCartToStorage() {
        localStorage.setItem('cart', JSON.stringify(this.cart));
        this.updateCartCount();
    }
    
    async loadServices() {
        // В реальном приложении здесь будет запрос к серверу
        this.services = [
            { id: 1, name: 'Замена масла двигателя', price: 3000, category: 'ТО', duration: '1 час' },
            { id: 2, name: 'Замена масла в АКПП', price: 4500, category: 'ТО', duration: '1.5 часа' },
            { id: 3, name: 'Компьютерная диагностика', price: 2000, category: 'Диагностика', duration: '30 мин' },
            { id: 4, name: 'Замена тормозных колодок', price: 4000, category: 'Тормозная система', duration: '2 часа' },
            { id: 5, name: 'Замена фильтров', price: 2500, category: 'ТО', duration: '45 мин' },
            { id: 6, name: 'Шиномонтаж (4 колеса)', price: 4000, category: 'Колеса', duration: '1 час' },
            { id: 7, name: 'Развал-схождение', price: 3500, category: 'Колеса', duration: '1.5 часа' },
            { id: 8, name: 'Замена свечей зажигания', price: 3000, category: 'Двигатель', duration: '1 час' }
        ];
        
        if (document.getElementById('servicesGrid')) {
            this.displayAvailableServices();
        }
    }
    
    setupEventListeners() {
        // Обработчики для кнопок в корзине
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('add-to-cart')) {
                const serviceId = parseInt(e.target.dataset.id);
                this.addToCart(serviceId);
            }
            
            if (e.target.classList.contains('remove-from-cart')) {
                const serviceId = parseInt(e.target.dataset.id);
                this.removeFromCart(serviceId);
            }
            
            if (e.target.classList.contains('increase-quantity')) {
                const serviceId = parseInt(e.target.dataset.id);
                this.updateQuantity(serviceId, 1);
            }
            
            if (e.target.classList.contains('decrease-quantity')) {
                const serviceId = parseInt(e.target.dataset.id);
                this.updateQuantity(serviceId, -1);
            }
            
            if (e.target.classList.contains('clear-cart-btn')) {
                this.clearCart();
            }
        });
    }
    
    addToCart(serviceId) {
        const service = this.services.find(s => s.id === serviceId);
        if (!service) return;
        
        const existingItem = this.cart.find(item => item.id === serviceId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            this.cart.push({
                ...service,
                quantity: 1,
                addedDate: new Date().toISOString()
            });
        }
        
        this.saveCartToStorage();
        this.updateCartDisplay();
        this.showNotification(`"${service.name}" добавлено в корзину`, 'success');
    }
    
    removeFromCart(serviceId) {
        this.cart = this.cart.filter(item => item.id !== serviceId);
        this.saveCartToStorage();
        this.updateCartDisplay();
        this.showNotification('Услуга удалена из корзины', 'info');
    }
    
    updateQuantity(serviceId, change) {
        const item = this.cart.find(item => item.id === serviceId);
        
        if (item) {
            item.quantity += change;
            
            if (item.quantity <= 0) {
                this.removeFromCart(serviceId);
            } else {
                this.saveCartToStorage();
                this.updateCartDisplay();
            }
        }
    }
    
    clearCart() {
        if (confirm('Вы уверены, что хотите очистить корзину?')) {
            this.cart = [];
            this.saveCartToStorage();
            this.updateCartDisplay();
            this.showNotification('Корзина очищена', 'info');
        }
    }
    
    updateCartDisplay() {
        // Обновление отображения корзины на странице cart.html
        if (document.getElementById('cartItems')) {
            this.displayCartItems();
            this.updateCartSummary();
        }
        
        // Обновление счетчика в шапке
        this.updateCartCount();
    }
    
    displayCartItems() {
        const container = document.getElementById('cartItems');
        
        if (this.cart.length === 0) {
            container.innerHTML = `
                <div class="empty-cart">
                    <i class="fas fa-shopping-cart fa-3x"></i>
                    <h3>Корзина пуста</h3>
                    <p>Добавьте услуги из списка ниже</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = this.cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="item-info">
                    <h4>${item.name}</h4>
                    <p class="item-category">${item.category} • ${item.duration}</p>
                    <p class="item-price">${this.formatPrice(item.price)} ₽</p>
                </div>
                
                <div class="item-controls">
                    <div class="quantity-controls">
                        <button class="btn-small decrease-quantity" data-id="${item.id}">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="btn-small increase-quantity" data-id="${item.id}">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    
                    <div class="item-total">
                        ${this.formatPrice(item.price * item.quantity)} ₽
                    </div>
                    
                    <button class="btn-small btn-danger remove-from-cart" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    displayAvailableServices() {
        const container = document.getElementById('servicesGrid');
        
        container.innerHTML = this.services.map(service => `
            <div class="service-card">
                <h4>${service.name}</h4>
                <p class="service-category">${service.category}</p>
                <p class="service-duration"><i class="far fa-clock"></i> ${service.duration}</p>
                <div class="service-footer">
                    <span class="service-price">${this.formatPrice(service.price)} ₽</span>
                    <button class="btn btn-primary add-to-cart" data-id="${service.id}">
                        <i class="fas fa-cart-plus"></i> Добавить
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    updateCartSummary() {
        const subtotal = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const discount = this.calculateDiscount(subtotal);
        const total = subtotal - discount;
        
        document.getElementById('subtotal').textContent = `${this.formatPrice(subtotal)} ₽`;
        document.getElementById('discount').textContent = `${this.formatPrice(discount)} ₽`;
        document.getElementById('total').textContent = `${this.formatPrice(total)} ₽`;
    }
    
    calculateDiscount(subtotal) {
        // Пример логики скидок
        if (subtotal > 20000) return subtotal * 0.1; // 10% скидка при заказе от 20,000 ₽
        if (subtotal > 10000) return subtotal * 0.05; // 5% скидка при заказе от 10,000 ₽
        return 0;
    }
    
    updateCartCount() {
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll('.cart-count').forEach(element => {
            element.textContent = totalItems;
        });
    }
    
    formatPrice(price) {
        return new Intl.NumberFormat('ru-RU').format(price);
    }
    
    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `cart-notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#2ecc71' : '#3498db'};
            color: white;
            padding: 15px 20px;
            border-radius: 4px;
            display: flex;
            align-items: center;
            gap: 10px;
            z-index: 1000;
            animation: slideIn 0.3s ease;
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    // Оформление заказа
    checkout() {
        if (this.cart.length === 0) {
            alert('Корзина пуста! Добавьте услуги для оформления заказа.');
            return;
        }
        
        // В реальном приложении здесь будет отправка данных на сервер
        const orderData = {
            orderId: `ORD-${Date.now()}`,
            date: new Date().toISOString(),
            items: this.cart,
            subtotal: this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            discount: this.calculateDiscount(this.subtotal),
            total: this.total
        };
        
        // Сохраняем заказ в localStorage (временное решение)
        const orders = JSON.parse(localStorage.getItem('orders') || '[]');
        orders.push(orderData);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Очищаем корзину
        this.clearCart();
        
        // Перенаправляем на страницу заказов
        window.location.href = `orders.html?order=${orderData.orderId}`;
        
        this.showNotification('Заказ успешно оформлен!', 'success');
    }
}

// Инициализация корзины
document.addEventListener('DOMContentLoaded', () => {
    window.cartSystem = new CartSystem();
});