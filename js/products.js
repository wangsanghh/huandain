// 产品列表页筛选功能

// 筛选状态
let filters = {
    category: 'all',
    occasion: null,
    priceMin: 0,
    priceMax: 99999,
    colors: []
};

// 分类筛选
document.querySelectorAll('#categoryFilter a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('#categoryFilter a').forEach(a => a.classList.remove('active'));
        this.classList.add('active');
        filters.category = this.dataset.category;
        applyFilters();
    });
});

// 场合筛选
document.querySelectorAll('#occasionFilter a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const isActive = this.classList.contains('active');
        document.querySelectorAll('#occasionFilter a').forEach(a => a.classList.remove('active'));
        if (!isActive) {
            this.classList.add('active');
            filters.occasion = this.dataset.occasion;
        } else {
            filters.occasion = null;
        }
        applyFilters();
    });
});

// 价格筛选
document.querySelectorAll('#priceFilter a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('#priceFilter a').forEach(a => a.classList.remove('active'));
        this.classList.add('active');
        filters.priceMin = parseInt(this.dataset.min);
        filters.priceMax = parseInt(this.dataset.max);
        applyFilters();
    });
});

// 自定义价格筛选
const priceRangeBtn = document.querySelector('.price-range button');
if (priceRangeBtn) {
    priceRangeBtn.addEventListener('click', function() {
        const inputs = document.querySelectorAll('.price-range input');
        const min = parseInt(inputs[0].value) || 0;
        const max = parseInt(inputs[1].value) || 99999;
        filters.priceMin = min;
        filters.priceMax = max;
        document.querySelectorAll('#priceFilter a').forEach(a => a.classList.remove('active'));
        applyFilters();
    });
}

// 颜色筛选
document.querySelectorAll('#colorFilter input').forEach(input => {
    input.addEventListener('change', function() {
        this.closest('.color-option').classList.toggle('selected', this.checked);
        const color = this.dataset.color;
        if (this.checked) {
            if (!filters.colors.includes(color)) {
                filters.colors.push(color);
            }
        } else {
            filters.colors = filters.colors.filter(c => c !== color);
        }
        applyFilters();
    });
});

// 应用筛选
function applyFilters() {
    const products = document.querySelectorAll('.products-grid .product-card');
    let visibleCount = 0;

    products.forEach(product => {
        let show = true;

        // 分类筛选
        if (filters.category !== 'all') {
            if (product.dataset.category !== filters.category) {
                show = false;
            }
        }

        // 场合筛选
        if (filters.occasion && show) {
            const occasions = (product.dataset.occasion || '').split(',');
            if (!occasions.includes(filters.occasion)) {
                show = false;
            }
        }

        // 价格筛选
        if (show) {
            const price = parseInt(product.dataset.price) || 0;
            if (price < filters.priceMin || price > filters.priceMax) {
                show = false;
            }
        }

        // 颜色筛选
        if (filters.colors.length > 0 && show) {
            if (!filters.colors.includes(product.dataset.color)) {
                show = false;
            }
        }

        product.style.display = show ? '' : 'none';
        if (show) visibleCount++;
    });

    // 更新结果数量
    const countEl = document.querySelector('.results-count strong');
    if (countEl) {
        countEl.textContent = visibleCount;
    }

    // 显示无结果提示
    showNoResults(visibleCount === 0);
}

// 显示无结果提示
function showNoResults(show) {
    let noResults = document.querySelector('.no-results');
    if (show) {
        if (!noResults) {
            noResults = document.createElement('div');
            noResults.className = 'no-results';
            noResults.innerHTML = `
                <i class="fas fa-search"></i>
                <p>没有找到符合条件的商品</p>
                <button onclick="resetFilters()">重置筛选</button>
            `;
            document.querySelector('.products-grid').appendChild(noResults);
        }
        noResults.style.display = 'block';
    } else if (noResults) {
        noResults.style.display = 'none';
    }
}

// 重置筛选
function resetFilters() {
    filters = {
        category: 'all',
        occasion: null,
        priceMin: 0,
        priceMax: 99999,
        colors: []
    };

    // 重置分类
    document.querySelectorAll('#categoryFilter a').forEach(a => a.classList.remove('active'));
    const allCategory = document.querySelector('#categoryFilter a[data-category="all"]');
    if (allCategory) allCategory.classList.add('active');

    // 重置场合
    document.querySelectorAll('#occasionFilter a').forEach(a => a.classList.remove('active'));

    // 重置价格
    document.querySelectorAll('#priceFilter a').forEach(a => a.classList.remove('active'));
    const allPrice = document.querySelector('#priceFilter a[data-min="0"][data-max="99999"]');
    if (allPrice) allPrice.classList.add('active');

    // 重置颜色
    document.querySelectorAll('#colorFilter input').forEach(input => {
        input.checked = false;
        input.closest('.color-option').classList.remove('selected');
    });

    // 重置价格输入
    document.querySelectorAll('.price-range input').forEach(input => input.value = '');

    applyFilters();
}

// 绑定重置按钮
const resetBtn = document.querySelector('.reset-filters');
if (resetBtn) {
    resetBtn.addEventListener('click', resetFilters);
}

// 排序功能
const sortSelect = document.querySelector('.sort-options select');
if (sortSelect) {
    sortSelect.addEventListener('change', function() {
        const products = Array.from(document.querySelectorAll('.products-grid .product-card'));
        const grid = document.querySelector('.products-grid');
        
        products.sort((a, b) => {
            const priceA = parseInt(a.dataset.price) || 0;
            const priceB = parseInt(b.dataset.price) || 0;
            const salesA = parseInt(a.dataset.sales) || 0;
            const salesB = parseInt(b.dataset.sales) || 0;

            switch(this.value) {
                case '价格从低到高':
                    return priceA - priceB;
                case '价格从高到低':
                    return priceB - priceA;
                case '销量优先':
                    return salesB - salesA;
                default:
                    return 0;
            }
        });

        products.forEach(p => grid.appendChild(p));
    });
}
