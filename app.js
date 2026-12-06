/**
 * KISE_LOVE_SHOP — Интерактивная логика DEMO-версии (ES6+)
 */
(function () {
    const initApp = () => {
        // =====================================================================
        // 1. Безопасная работа с данными и хранилищем
        // =====================================================================
        const productsSource = Array.isArray(window.PRODUCTS_DATA) ? window.PRODUCTS_DATA : [];

        const loadCart = () => {
            try {
                const raw = localStorage.getItem('kise_love_cart');
                return raw ? JSON.parse(raw) : [];
            } catch (err) {
                return [];
            }
        };

        const saveCart = (cart) => {
            try {
                localStorage.setItem('kise_love_cart', JSON.stringify(cart));
            } catch (err) {
                // Игнорируем ограничения localStorage в изолированных iframe
            }
        };

        // =====================================================================
        // 2. Состояние приложения
        // =====================================================================
        const state = {
            products: productsSource,
            filteredProducts: [...productsSource],
            cart: loadCart(),
            currentOutfit: [],
            filters: {
                category: 'all',
                size: 'all',
                color: 'all',
                maxPrice: 50000,
                search: '',
                sort: 'default'
            }
        };

        // =====================================================================
        // 3. DOM-элементы
        // =====================================================================
        const elements = {
            // Каталог и фильтры
            productsGrid: document.getElementById('productsGrid'),
            emptyCatalog: document.getElementById('emptyCatalog'),
            productsCount: document.getElementById('productsCount'),
            filterCategory: document.getElementById('filterCategory'),
            filterSize: document.getElementById('filterSize'),
            filterColor: document.getElementById('filterColor'),
            filterPrice: document.getElementById('filterPrice'),
            filterPriceValue: document.getElementById('filterPriceValue'),
            sortProducts: document.getElementById('sortProducts'),
            resetFiltersBtn: document.getElementById('resetFiltersBtn'),
            emptyResetBtn: document.getElementById('emptyResetBtn'),
            headerSearchInput: document.getElementById('headerSearchInput'),

            // Навигация и бэкдроп
            mobileMenuBtn: document.getElementById('mobileMenuBtn'),
            mainNav: document.getElementById('mainNav'),
            backdrop: document.getElementById('backdrop'),

            // Корзина
            cartDrawer: document.getElementById('cartDrawer'),
            openCartBtn: document.getElementById('openCartBtn'),
            closeCartBtn: document.getElementById('closeCartBtn'),
            cartBody: document.getElementById('cartBody'),
            cartFooter: document.getElementById('cartFooter'),
            cartBadge: document.getElementById('cartBadge'),
            cartTotalPrice: document.getElementById('cartTotalPrice'),
            proceedToCheckoutBtn: document.getElementById('proceedToCheckoutBtn'),

            // Модалка товара
            productModal: document.getElementById('productModal'),
            productModalBody: document.getElementById('productModalBody'),
            closeProductModal: document.getElementById('closeProductModal'),

            // Модалка оформления заказа
            checkoutModal: document.getElementById('checkoutModal'),
            closeCheckoutModal: document.getElementById('closeCheckoutModal'),
            checkoutFormStep: document.getElementById('checkoutFormStep'),
            checkoutSuccessStep: document.getElementById('checkoutSuccessStep'),
            checkoutForm: document.getElementById('checkoutForm'),
            checkoutTotalPrice: document.getElementById('checkoutTotalPrice'),
            sbpQrBox: document.getElementById('sbpQrBox'),
            cardInputBox: document.getElementById('cardInputBox'),
            orderNumberDisplay: document.getElementById('orderNumberDisplay'),
            closeSuccessBtn: document.getElementById('closeSuccessBtn'),

            // ИИ-Стилист
            aiStylistForm: document.getElementById('aiStylistForm'),
            aiResult: document.getElementById('aiResult'),
            aiComment: document.getElementById('aiComment'),
            aiTotalPrice: document.getElementById('aiTotalPrice'),
            aiOutfitGrid: document.getElementById('aiOutfitGrid'),
            addEntireOutfitBtn: document.getElementById('addEntireOutfitBtn'),

            // Уведомления
            toastContainer: document.getElementById('toastContainer')
        };

        // =====================================================================
        // 4. Вспомогательные функции
        // =====================================================================
        const formatPrice = (num) => {
            return new Intl.NumberFormat('ru-RU').format(num) + ' ₽';
        };

        const showToast = (message) => {
            if (!elements.toastContainer) return;
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.textContent = message;
            elements.toastContainer.appendChild(toast);

            setTimeout(() => {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(40px)';
                toast.style.transition = 'all 0.3s ease';
                setTimeout(() => toast.remove(), 300);
            }, 3000);
        };

        const closeAllModals = () => {
            elements.cartDrawer.classList.remove('active');
            elements.productModal.classList.remove('active');
            elements.checkoutModal.classList.remove('active');
            elements.backdrop.classList.remove('active');
            document.body.style.overflow = '';
        };

        // =====================================================================
        // 5. Каталог и живые фильтры
        // =====================================================================
        const renderCatalog = () => {
            const list = state.filteredProducts;
            elements.productsCount.textContent = `Найдено: ${list.length} товаров`;

            if (list.length === 0) {
                elements.productsGrid.innerHTML = '';
                elements.emptyCatalog.style.display = 'block';
                return;
            }

            elements.emptyCatalog.style.display = 'none';
            elements.productsGrid.innerHTML = list
                .map(
                    (product) => `
                <article class="product-card" data-id="${product.id}">
                    <div class="product-image-wrap js-open-product" data-id="${product.id}">
                        <img src="${product.image}" alt="${product.name}" loading="lazy">
                        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
                    </div>
                    <div class="product-info">
                        <span class="product-category">${product.categoryLabel}</span>
                        <h3 class="product-title js-open-product" data-id="${product.id}">${product.name}</h3>
                        <div class="product-meta-row">
                            <span>Цвет: ${product.color}</span>
                            <span class="product-price">${formatPrice(product.price)}</span>
                        </div>
                        <div class="product-actions">
                            <button type="button" class="btn btn-primary btn-card js-quick-add" data-id="${product.id}">
                                В корзину
                            </button>
                            <button type="button" class="btn-quick-view js-open-product" data-id="${product.id}" title="Выбрать размер">
                                Подробнее
                            </button>
                        </div>
                    </div>
                </article>
            `
                )
                .join('');
        };

        const applyFilters = () => {
            const { category, size, color, maxPrice, search, sort } = state.filters;

            const result = state.products.filter((item) => {
                const matchCategory = category === 'all' || item.category === category;
                const matchSize = size === 'all' || item.sizes.includes(size);
                const matchColor = color === 'all' || item.color === color;
                const matchPrice = item.price <= maxPrice;
                const query = search.trim().toLowerCase();
                const matchSearch =
                    query === '' ||
                    item.name.toLowerCase().includes(query) ||
                    item.description.toLowerCase().includes(query) ||
                    item.categoryLabel.toLowerCase().includes(query);

                return matchCategory && matchSize && matchColor && matchPrice && matchSearch;
            });

            if (sort === 'price-asc') {
                result.sort((a, b) => a.price - b.price);
            } else if (sort === 'price-desc') {
                result.sort((a, b) => b.price - a.price);
            }

            state.filteredProducts = result;
            renderCatalog();
        };

        const resetFilters = () => {
            state.filters = {
                category: 'all',
                size: 'all',
                color: 'all',
                maxPrice: 50000,
                search: '',
                sort: 'default'
            };
            elements.filterCategory.value = 'all';
            elements.filterSize.value = 'all';
            elements.filterColor.value = 'all';
            elements.filterPrice.value = 50000;
            elements.filterPriceValue.textContent = formatPrice(50000);
            elements.sortProducts.value = 'default';
            elements.headerSearchInput.value = '';
            applyFilters();
        };

        // =====================================================================
        // 6. Модальное окно карточки товара
        // =====================================================================
        const openProductModal = (productId) => {
            const product = state.products.find((p) => p.id === Number(productId));
            if (!product) return;

            let selectedSize = product.sizes[0];

            elements.productModalBody.innerHTML = `
                <img src="${product.image}" alt="${product.name}" class="product-modal-img">
                <div class="product-modal-details">
                    <span class="section-tag">${product.categoryLabel}</span>
                    <h2 style="font-family: var(--font-serif); font-size: 2rem; line-height: 1.15;">${product.name}</h2>
                    <div class="product-modal-price">${formatPrice(product.price)}</div>
                    <p class="product-modal-desc">${product.description}</p>
                    <p style="font-size: 0.85rem; margin-bottom: 18px; color: var(--text-secondary);">
                        <strong>Состав:</strong> ${product.material}<br>
                        <strong>Цвет:</strong> ${product.color}
                    </p>

                    <div class="size-selector">
                        <span class="size-selector-label">Выберите размер:</span>
                        <div class="size-options" id="modalSizeOptions">
                            ${product.sizes
                                .map(
                                    (sz, idx) => `
                                <button type="button" class="size-btn ${idx === 0 ? 'active' : ''}" data-size="${sz}">
                                    ${sz}
                                </button>
                            `
                                )
                                .join('')}
                        </div>
                    </div>

                    <button type="button" class="btn btn-primary btn-full" id="modalAddToCartBtn" style="margin-top: auto;">
                        Добавить в корзину — ${formatPrice(product.price)}
                    </button>
                </div>
            `;

            const sizeButtons = document.querySelectorAll('#modalSizeOptions .size-btn');
            sizeButtons.forEach((btn) => {
                btn.addEventListener('click', () => {
                    sizeButtons.forEach((b) => b.classList.remove('active'));
                    btn.classList.add('active');
                    selectedSize = btn.dataset.size;
                });
            });

            document.getElementById('modalAddToCartBtn').addEventListener('click', () => {
                addToCart(product.id, selectedSize);
                closeAllModals();
            });

            elements.backdrop.classList.add('active');
            elements.productModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        };

        // =====================================================================
        // 7. Корзина
        // =====================================================================
        const getCartTotal = () => {
            return state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);
        };

        const renderCart = () => {
            const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
            const totalPrice = getCartTotal();

            elements.cartBadge.textContent = totalQty;
            elements.cartTotalPrice.textContent = formatPrice(totalPrice);
            elements.checkoutTotalPrice.textContent = formatPrice(totalPrice);

            if (state.cart.length === 0) {
                elements.cartBody.innerHTML = `
                    <div class="cart-empty">
                        <p>Ваша корзина пока пуста.</p>
                        <p style="font-size: 0.85rem; margin-top: 8px;">Выберите вещи в каталоге или доверьте подбор ИИ-стилисту.</p>
                    </div>
                `;
                elements.cartFooter.style.display = 'none';
