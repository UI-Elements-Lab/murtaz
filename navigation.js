// Навигация и общие функции

class Navigation {
    constructor() {
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.highlightCurrentPage();
        this.updateCartCount();
    }
    
    setupEventListeners() {
        // Обработчики для навигации
        document.querySelectorAll('.nav-menu a').forEach(link => {
            link.addEventListener('click', this.handleNavigation.bind(this));
        });
    }
    
    handleNavigation(event) {
        // Можно добавить логику перед переходом
        console.log('Переход на страницу:', event.target.href);
    }
    
    highlightCurrentPage() {
        const currentPage = window.location.pathname.split('/').pop();
        document.querySelectorAll('.nav-menu a').forEach(link => {
            const linkPage = link.getAttribute('href');
            if (linkPage === currentPage || 
                (currentPage === '' && linkPage === 'index.html')) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    }
    
    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const count = cart.reduce((total, item) => total + item.quantity, 0);
        document.querySelectorAll('.cart-count').forEach(element => {
            element.textContent = count;
        });
    }
    
    navigateTo(page) {
        window.location.href = page;
    }
    
    showNotification(message, type = 'info') {
        // Создание уведомления
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Инициализация навигации при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    window.appNavigation = new Navigation();
});