/**
 * KISE_LOVE_SHOP — Интерактивная логика DEMO-версии (ES6+)
 */
document.addEventListener('DOMContentLoaded', () => {
    // =========================================================================
    // 1. Состояние приложения
    // =========================================================================
    const state = {
        products: PRODUCTS_DATA,
        filteredProducts: [...PRODUCTS_DATA],
        cart: JSON.parse(localStorage.getItem('kise_love_cart')) || [],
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

    // =========================================================================
    // 2. DOM-элементы
    // =========================================================================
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

    // =========================================================================
    // 3. Вспомогательные функции
    // =========================================================================
    const formatPrice = (num) => {
        return new Intl.NumberFormat('ru-RU').format(num) + ' ₽';
    };

    const showToast = (message) => {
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

    const saveCart = () => {
        localStorage.setItem('kise_love_cart', JSON.stringify(state.cart));
    };

    const closeAllModals = () => {
        elements.cartDrawer.classList.remove('active');
        elements.productModal.classList.remove('active');
        elements.checkoutModal.classList.remove('active');
        elements.backdrop.classList.remove('active');
        document.body.style.overflow = '';
    };

    // =========================================================================
    // 4. Каталог и живые фильтры
    // =========================================================================
    const applyFilters = () => {
        const { category, size, color, maxPrice, search, sort } = state.filters;

        let result = state.products.filter((item) => {
            const matchCategory = category === 'all' || item.category === category;
            const matchSize = size === 'all' || item.sizes.includes(size);
            const matchColor = color === 'all' || item.color === color;
            const matchPrice = item.price <= maxPrice;
            const matchSearch =
                search.trim() === '' ||
                item.name.toLowerCase().includes(search.toLowerCase()) ||
                item.description.toLowerCase().includes(search.toLowerCase()) ||
                item.categoryLabel.toLowerCase().includes(search.toLowerCase());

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

    // =========================================================================
    // 5. Модальное окно карточки товара
    // =========================================================================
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

        // Переключение размера
        const sizeButtons = document.querySelectorAll('#modalSizeOptions .size-btn');
        sizeButtons.forEach((btn) => {
            btn.addEventListener('click', () => {
                sizeButtons.forEach((b) => b.classList.remove('active'));
                btn.classList.add('active');
                selectedSize = btn.dataset.size;
            });
        });

        // Добавление в корзину из модалки
        document.getElementById('modalAddToCartBtn').addEventListener('click', () => {
            addToCart(product.id, selectedSize);
            closeAllModals();
        });

        elements.backdrop.classList.add('active');
        elements.productModal.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    // =========================================================================
    // 6. Корзина
    // =========================================================================
    const addToCart = (productId, size = null) => {
        const product = state.products.find((p) => p.id === Number(productId));
        if (!product) return;

        const chosenSize = size || product.sizes[0];
        const existingIndex = state.cart.findIndex(
            (item) => item.id === product.id && item.size === chosenSize
        );

        if (existingIndex > -1) {
            state.cart[existingIndex].qty += 1;
        } else {
            state.cart.push({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                color: product.color,
                size: chosenSize,
                qty: 1
            });
        }

        saveCart();
        renderCart();
        showToast(`«${product.name}» (${chosenSize}) добавлен в корзину`);
    };

    const updateCartQty = (index, delta) => {
        if (!state.cart[index]) return;
        state.cart[index].qty += delta;
        if (state.cart[index].qty <= 0) {
            state.cart.splice(index, 1);
        }
        saveCart();
        renderCart();
    };

    const removeFromCart = (index) => {
        state.cart.splice(index, 1);
        saveCart();
        renderCart();
    };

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
            return;
        }

        elements.cartFooter.style.display = 'block';
        elements.cartBody.innerHTML = state.cart
            .map(
                (item, idx) => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <div class="cart-item-title">${item.name}</div>
                    <div class="cart-item-meta">Размер: ${item.size} &bull; ${item.color}</div>
                    <div class="cart-item-controls">
                        <div class="qty-control">
                            <button type="button" class="qty-btn js-qty-dec" data-index="${idx}">-</button>
                            <span class="qty-value">${item.qty}</span>
                            <button type="button" class="qty-btn js-qty-inc" data-index="${idx}">+</button>
                        </div>
                        <strong>${formatPrice(item.price * item.qty)}</strong>
                    </div>
                    <div style="text-align: right; margin-top: 6px;">
                        <button type="button" class="remove-item-btn js-remove-item" data-index="${idx}">Удалить</button>
                    </div>
                </div>
            </div>
        `
            )
            .join('');
    };

    const openCart = () => {
        renderCart();
        elements.backdrop.classList.add('active');
        elements.cartDrawer.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    // =========================================================================
    // 7. ИИ-Стилист (алгоритм подбора образа)
    // =========================================================================
    const generateAIOutfit = (gender, height, occasion, budget) => {
        // Определяем рекомендуемый размер по росту
        let recommendedSize = 'M';
        if (height < 164) recommendedSize = 'XS';
        else if (height < 172) recommendedSize = 'S';
        else if (height < 180) recommendedSize = 'M';
        else if (height < 188) recommendedSize = 'L';
        else recommendedSize = 'XL';

        // Фильтруем подходящие вещи по полу и поводу
        const suitable = state.products.filter((p) => {
            const genderOk = gender === 'unisex' ? true : p.gender === gender || p.gender === 'unisex';
            const occasionOk = p.occasions.includes(occasion);
            return genderOk && occasionOk;
        });

        // Группируем по слотам образа
        const topsPool = suitable.filter((p) => p.category === 'tops' || p.category === 'knitwear');
        const bottomsPool = suitable.filter((p) => p.category === 'bottoms');
        const outerwearPool = suitable.filter((p) => p.category === 'outerwear');
        const accPool = suitable.filter((p) => p.category === 'accessories');

        // Сортируем от недорогих к дорогим, чтобы легче уложиться в бюджет
        const sortAsc = (arr) => [...arr].sort((a, b) => a.price - b.price);

        const outfit = [];
        let currentSum = 0;

        // 1. Обязательно берем верх
        if (topsPool.length > 0) {
            const top = topsPool[Math.floor(Math.random() * topsPool.length)];
            outfit.push({ ...top, role: 'Базовый верх' });
            currentSum += top.price;
        }

        // 2. Обязательно берем низ
        if (bottomsPool.length > 0) {
            const affordableBottoms = bottomsPool.filter((b) => currentSum + b.price <= budget);
            const bottom =
                affordableBottoms.length > 0
                    ? affordableBottoms[Math.floor(Math.random() * affordableBottoms.length)]
                    : sortAsc(bottomsPool)[0];
            if (bottom) {
                outfit.push({ ...bottom, role: 'Низ / Силуэт' });
                currentSum += bottom.price;
            }
        }

        // 3. Добавляем верхнюю одежду, если позволяет бюджет
        if (outerwearPool.length > 0) {
            const affordableOuter = outerwearPool.filter((o) => currentSum + o.price <= budget);
            if (affordableOuter.length > 0) {
                const outer = affordableOuter[Math.floor(Math.random() * affordableOuter.length)];
                outfit.push({ ...outer, role: 'Верхний слой' });
                currentSum += outer.price;
            }
        }

        // 4. Добавляем аксессуар или обувь, если позволяет бюджет
        if (accPool.length > 0) {
            const affordableAcc = accPool.filter((a) => currentSum + a.price <= budget);
            if (affordableAcc.length > 0) {
                const acc = affordableAcc[Math.floor(Math.random() * affordableAcc.length)];
                outfit.push({ ...acc, role: 'Завершающий акцент' });
                currentSum += acc.price;
            }
        }

        // Подбираем правильный размер для каждой вещи из наличия
        const finalOutfit = outfit.map((item) => {
            let bestSize = item.sizes.includes(recommendedSize) ? recommendedSize : item.sizes[0];
            if (item.sizes.includes('ONE SIZE')) bestSize = 'ONE SIZE';
            return { ...item, recommendedSize: bestSize };
        });

        state.currentOutfit = finalOutfit;

        // Комментарий ИИ-стилиста
        const occasionLabels = {
            casual: 'повседневных городских прогулок',
            office: 'деловых встреч и офиса',
            evening: 'вечернего выхода и особых случаев'
        };

        const heightAdvice =
            height >= 178
                ? 'Учитывая ваш высокий рост, я подобрал удлиненные силуэты, которые подчеркнут пропорции.'
                : 'Собранный комплект визуально вытягивает силуэт и создает гармоничные пропорции.';

        elements.aiComment.textContent = `Образ подобран для ${occasionLabels[occasion]} (рекомендуемый размер: ${recommendedSize}). ${heightAdvice}`;
        elements.aiTotalPrice.textContent = formatPrice(currentSum);

        elements.aiOutfitGrid.innerHTML = finalOutfit
            .map(
                (item) => `
            <div class="ai-item-card">
                <img src="${item.image}" alt="${item.name}">
                <span class="ai-item-role">${item.role}</span>
                <div class="ai-item-name">${item.name}</div>
                <div class="ai-item-meta">
                    <span>Размер: <strong>${item.recommendedSize}</strong></span>
                    <strong>${formatPrice(item.price)}</strong>
                </div>
            </div>
        `
            )
            .join('');

        elements.aiResult.style.display = 'block';
        elements.aiResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };

    // =========================================================================
    // 8. Обработчики событий
    // =========================================================================

    // Фильтры каталога
    elements.filterCategory.addEventListener('change', (e) => {
        state.filters.category = e.target.value;
        applyFilters();
    });

    elements.filterSize.addEventListener('change', (e) => {
        state.filters.size = e.target.value;
        applyFilters();
    });

    elements.filterColor.addEventListener('change', (e) => {
        state.filters.color = e.target.value;
        applyFilters();
    });

    elements.filterPrice.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        state.filters.maxPrice = val;
        elements.filterPriceValue.textContent = formatPrice(val);
        applyFilters();
    });

    elements.sortProducts.addEventListener('change', (e) => {
        state.filters.sort = e.target.value;
        applyFilters();
    });

    elements.headerSearchInput.addEventListener('input', (e) => {
        state.filters.search = e.target.value;
        applyFilters();
    });

    elements.resetFiltersBtn.addEventListener('click', resetFilters);
    elements.emptyResetBtn.addEventListener('click', resetFilters);

    // Делегирование кликов по карточкам каталога
    elements.productsGrid.addEventListener('click', (e) => {
        const quickAddBtn = e.target.closest('.js-quick-add');
        if (quickAddBtn) {
            addToCart(quickAddBtn.dataset.id);
            return;
        }

        const openProductEl = e.target.closest('.js-open-product');
        if (openProductEl) {
            openProductModal(openProductEl.dataset.id);
        }
    });

    // Корзина: открытие/закрытие и изменение количества
    elements.openCartBtn.addEventListener('click', openCart);
    elements.closeCartBtn.addEventListener('click', closeAllModals);
    elements.closeProductModal.addEventListener('click', closeAllModals);
    elements.closeCheckoutModal.addEventListener('click', closeAllModals);
    elements.backdrop.addEventListener('click', closeAllModals);

    elements.cartBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('js-qty-inc')) {
            updateCartQty(Number(e.target.dataset.index), 1);
        } else if (e.target.classList.contains('js-qty-dec')) {
            updateCartQty(Number(e.target.dataset.index), -1);
        } else if (e.target.classList.contains('js-remove-item')) {
            removeFromCart(Number(e.target.dataset.index));
        }
    });

    // Переход к оформлению заказа
    elements.proceedToCheckoutBtn.addEventListener('click', () => {
        elements.cartDrawer.classList.remove('active');
        elements.checkoutFormStep.style.display = 'block';
        elements.checkoutSuccessStep.style.display = 'none';
        elements.checkoutModal.classList.add('active');
    });

    // Переключение способа оплаты (СБП / Карта)
    document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'sbp') {
                elements.sbpQrBox.style.display = 'flex';
                elements.cardInputBox.style.display = 'none';
            } else {
                elements.sbpQrBox.style.display = 'none';
                elements.cardInputBox.style.display = 'block';
            }
        });
    });

    // Отправка формы заказа (имитация оплаты)
    elements.checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const orderNumber = `#KLS-${Math.floor(1000 + Math.random() * 9000)}`;
        elements.orderNumberDisplay.textContent = orderNumber;

        // Очищаем корзину
        state.cart = [];
        saveCart();
        renderCart();

        elements.checkoutFormStep.style.display = 'none';
        elements.checkoutSuccessStep.style.display = 'block';
        elements.checkoutForm.reset();
    });

    elements.closeSuccessBtn.addEventListener('click', closeAllModals);

    // ИИ-Стилист: отправка формы и добавление всего образа
    elements.aiStylistForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const gender = document.getElementById('aiGender').value;
        const height = Number(document.getElementById('aiHeight').value);
        const occasion = document.getElementById('aiOccasion').value;
        const budget = Number(document.getElementById('aiBudget').value);

        generateAIOutfit(gender, height, occasion, budget);
    });

    elements.addEntireOutfitBtn.addEventListener('click', () => {
        if (state.currentOutfit.length === 0) return;
        state.currentOutfit.forEach((item) => {
            addToCart(item.id, item.recommendedSize);
        });
        openCart();
    });

    // Мобильное меню
    elements.mobileMenuBtn.addEventListener('click', () => {
        elements.mainNav.classList.toggle('active');
    });

    elements.mainNav.querySelectorAll('.nav-link').forEach((link) => {
        link.addEventListener('click', () => {
            elements.mainNav.classList.remove('active');
        });
    });

    // =========================================================================
    // 9. Инициализация при запуске
    // =========================================================================
    renderCatalog();
    renderCart();
});
