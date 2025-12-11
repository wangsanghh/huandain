// 轮播图功能
const slides = document.querySelectorAll('.slide');
const dots = document.querySelectorAll('.dot');
const prevBtn = document.querySelector('.slider-btn.prev');
const nextBtn = document.querySelector('.slider-btn.next');
let currentSlide = 0;
let slideInterval;

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    dots.forEach(dot => dot.classList.remove('active'));
    
    currentSlide = (index + slides.length) % slides.length;
    slides[currentSlide].classList.add('active');
    dots[currentSlide].classList.add('active');
}

function nextSlide() {
    showSlide(currentSlide + 1);
}

function prevSlide() {
    showSlide(currentSlide - 1);
}

function startSlideShow() {
    slideInterval = setInterval(nextSlide, 5000);
}

function stopSlideShow() {
    clearInterval(slideInterval);
}

// 事件绑定
if (prevBtn && nextBtn) {
    prevBtn.addEventListener('click', () => {
        prevSlide();
        stopSlideShow();
        startSlideShow();
    });

    nextBtn.addEventListener('click', () => {
        nextSlide();
        stopSlideShow();
        startSlideShow();
    });
}

dots.forEach((dot, index) => {
    dot.addEventListener('click', () => {
        showSlide(index);
        stopSlideShow();
        startSlideShow();
    });
});

// 启动轮播
startSlideShow();

// 商品标签切换
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        // 这里可以添加商品筛选逻辑
    });
});

// 订阅表单
function handleSubscribe(e) {
    e.preventDefault();
    const email = e.target.querySelector('input').value;
    alert('订阅成功！我们会将最新资讯发送到 ' + email);
    e.target.reset();
    return false;
}

// 商品操作按钮阻止冒泡
document.querySelectorAll('.action-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
        e.stopPropagation();
        const action = this.title;
        if (action === '加入购物车') {
            const card = this.closest('.product-card');
            if (card && typeof CartManager !== 'undefined') {
                const id = card.getAttribute('onclick')?.match(/id=(\d+)/)?.[1] || Date.now().toString();
                const name = card.querySelector('h4')?.textContent || '商品';
                const image = card.querySelector('.product-img img')?.src || '';
                const priceText = card.querySelector('.product-price .current')?.textContent || '0';
                const price = parseInt(priceText.replace('¥', '')) || 0;
                const originalEl = card.querySelector('.product-price .original');
                const originalPrice = originalEl ? parseInt(originalEl.textContent.replace('¥', '')) : null;
                
                CartManager.addItem({
                    id: id,
                    name: name,
                    image: image,
                    price: price,
                    originalPrice: originalPrice,
                    spec: '默认规格',
                    quantity: 1
                });
            }
            alert('已加入购物车！');
        } else if (action === '加入收藏') {
            const card = this.closest('.product-card');
            if (card && typeof FavoritesManager !== 'undefined') {
                const id = card.getAttribute('onclick')?.match(/id=(\d+)/)?.[1] || Date.now().toString();
                const name = card.querySelector('h4')?.textContent || '商品';
                const image = card.querySelector('.product-img img')?.src || '';
                const priceText = card.querySelector('.product-price .current')?.textContent || '0';
                const price = parseInt(priceText.replace('¥', '')) || 0;
                const originalEl = card.querySelector('.product-price .original');
                const originalPrice = originalEl ? parseInt(originalEl.textContent.replace('¥', '')) : null;
                
                const icon = this.querySelector('i');
                const isFavorited = icon.classList.contains('fas');
                
                if (isFavorited) {
                    FavoritesManager.removeFavorite(id);
                    icon.classList.remove('fas');
                    icon.classList.add('far');
                    icon.style.color = '';
                    alert('已取消收藏');
                } else {
                    FavoritesManager.addFavorite({
                        id: id,
                        name: name,
                        image: image,
                        price: price,
                        originalPrice: originalPrice
                    });
                    icon.classList.remove('far');
                    icon.classList.add('fas');
                    icon.style.color = '#ff6b6b';
                    alert('已添加到收藏');
                }
            }
        } else if (action === '快速查看') {
            // 可以添加快速查看弹窗
        }
    });
});
