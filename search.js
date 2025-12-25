// Поисковая система

class SearchSystem {
    constructor() {
        this.searchIndex = [];
        this.init();
    }
    
    async init() {
        await this.buildSearchIndex();
        this.setupSearchListeners();
    }
    
    async buildSearchIndex() {
        // В реальном приложении здесь будет загрузка данных с сервера
        this.searchIndex = [
            { id: 1, type: 'order', title: 'Заказ #001', content: 'Замена масла двигателя Toyota Camry', tags: ['масло', 'Toyota'] },
            { id: 2, type: 'client', title: 'Иванов А.П.', content: 'Постоянный клиент, 5 заказов', tags: ['постоянный'] },
            { id: 3, type: 'service', title: 'Диагностика', content: 'Полная компьютерная диагностика автомобиля', tags: ['диагностика'] },
            // ... другие данные
        ];
    }
    
    setupSearchListeners() {
        const searchInput = document.getElementById('searchInput');
        const searchBtn = document.getElementById('searchBtn');
        
        if (searchInput && searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.performSearch();
            });
        }
    }
    
    performSearch() {
        const query = document.getElementById('searchInput').value.toLowerCase().trim();
        
        if (!query) {
            this.showSearchResults([]);
            return;
        }
        
        const results = this.searchIndex.filter(item => {
            const searchableText = `${item.title} ${item.content} ${item.tags.join(' ')}`.toLowerCase();
            return searchableText.includes(query);
        });
        
        this.showSearchResults(results);
    }
    
    showSearchResults(results) {
        // Определяем текущую страницу для отображения результатов
        const currentPage = window.location.pathname;
        
        if (currentPage.includes('orders.html')) {
            this.filterOrdersTable(results);
        } else if (currentPage.includes('clients.html')) {
            this.filterClientsTable(results);
        } else {
            this.showGlobalSearchResults(results);
        }
    }
    
    filterOrdersTable(results) {
        const tableRows = document.querySelectorAll('#ordersTableBody tr');
        const orderIds = results.filter(r => r.type === 'order').map(r => r.id);
        
        tableRows.forEach(row => {
            const rowId = parseInt(row.dataset.id);
            if (orderIds.includes(rowId)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }
    
    showGlobalSearchResults(results) {
        // Создаем модальное окно с результатами поиска
        const modal = document.createElement('div');
        modal.className = 'search-results-modal';
        modal.innerHTML = `
            <div class="search-results-content">
                <h3>Результаты поиска: "${document.getElementById('searchInput').value}"</h3>
                <div class="results-list">
                    ${results.map(result => `
                        <div class="search-result-item" data-type="${result.type}" data-id="${result.id}">
                            <h4>${result.title}</h4>
                            <p>${result.content}</p>
                            <span class="result-type">${this.getTypeName(result.type)}</span>
                        </div>
                    `).join('')}
                    ${results.length === 0 ? '<p>Ничего не найдено</p>' : ''}
                </div>
                <button class="btn" onclick="this.parentElement.parentElement.remove()">Закрыть</button>
            </div>
        `;
        
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.5);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;
        
        modal.querySelector('.search-results-content').addEventListener('click', (e) => {
            e.stopPropagation();
        });
        
        modal.addEventListener('click', () => {
            modal.remove();
        });
        
        document.body.appendChild(modal);
    }
    
    getTypeName(type) {
        const typeNames = {
            'order': 'Заказ',
            'client': 'Клиент',
            'service': 'Услуга'
        };
        return typeNames[type] || type;
    }
    
    // Расширенный поиск
    advancedSearch(criteria) {
        return this.searchIndex.filter(item => {
            return Object.keys(criteria).every(key => {
                if (!criteria[key]) return true;
                
                if (key === 'dateFrom' && item.date) {
                    return new Date(item.date) >= new Date(criteria.dateFrom);
                }
                
                if (key === 'dateTo' && item.date) {
                    return new Date(item.date) <= new Date(criteria.dateTo);
                }
                
                if (key === 'status' && item.status) {
                    return item.status === criteria.status;
                }
                
                const searchableText = `${item.title} ${item.content} ${item.tags.join(' ')}`.toLowerCase();
                return searchableText.includes(criteria[key].toLowerCase());
            });
        });
    }
}

// Инициализация поисковой системы
document.addEventListener('DOMContentLoaded', () => {
    window.searchSystem = new SearchSystem();
});