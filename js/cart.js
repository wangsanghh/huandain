// 购物车管理 - 全局共享
const CartManager = {
    // 获取购物车数据
    getCart() {
        const data = localStorage.getItem('cart');
        return data ? JSON.parse(data) : [];
    },

    // 保存购物车数据
    saveCart(items) {
        localStorage.setItem('cart', JSON.stringify(items));
        this.updateCartCount();
    },

    // 初始化购物车（默认为空）
    initDefaultCart() {
        // 购物车默认为空，用户自行添加商品
    },

    // 添加商品
    addItem(product) {
        const items = this.getCart();
        const existing = items.find(item => item.id === product.id);
        if (existing) {
            existing.quantity += product.quantity || 1;
        } else {
            items.push({ ...product, quantity: product.quantity || 1 });
        }
        this.saveCart(items);
        return items;
    },

    // 删除商品
    removeItem(id) {
        const items = this.getCart().filter(item => item.id !== id);
        this.saveCart(items);
        return items;
    },

    // 更新数量
    updateQuantity(id, quantity) {
        const items = this.getCart();
        const item = items.find(i => i.id === id);
        if (item) {
            item.quantity = Math.max(1, quantity);
        }
        this.saveCart(items);
        return items;
    },

    // 获取商品种类数（角标显示）
    getCount() {
        return this.getCart().length;
    },

    // 获取商品总件数
    getTotalQuantity() {
        return this.getCart().reduce((sum, item) => sum + item.quantity, 0);
    },

    // 更新所有页面的购物车角标
    updateCartCount() {
        const count = this.getCount();
        document.querySelectorAll('.cart-count').forEach(badge => {
            badge.textContent = count;
            badge.style.display = count > 0 ? '' : 'none';
        });
    },

    // 清空购物车
    clearCart() {
        localStorage.removeItem('cart');
        this.updateCartCount();
    }
};

// 页面加载时更新角标
document.addEventListener('DOMContentLoaded', () => {
    CartManager.updateCartCount();
});
