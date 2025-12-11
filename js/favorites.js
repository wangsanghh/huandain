// 收藏管理 - 全局共享
const FavoritesManager = {
    // 获取收藏数据
    getFavorites() {
        const data = localStorage.getItem('favorites');
        return data ? JSON.parse(data) : [];
    },

    // 保存收藏数据
    saveFavorites(items) {
        localStorage.setItem('favorites', JSON.stringify(items));
    },

    // 初始化收藏（不再添加默认数据，避免id冲突）
    initDefaultFavorites() {
        // 收藏列表从空开始，用户自行添加
        // 无数量限制
    },

    // 添加收藏
    addFavorite(product) {
        const items = this.getFavorites();
        if (!items.find(item => item.id === product.id)) {
            items.push(product);
            this.saveFavorites(items);
        }
        return items;
    },

    // 移除收藏
    removeFavorite(id) {
        const items = this.getFavorites().filter(item => item.id !== id);
        this.saveFavorites(items);
        return items;
    },

    // 检查是否已收藏
    isFavorite(id) {
        return this.getFavorites().some(item => item.id === id);
    },

    // 获取收藏数量
    getCount() {
        return this.getFavorites().length;
    }
};
