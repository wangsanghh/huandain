// 订单管理 - 全局共享
const OrderManager = {
    // 获取订单列表
    getOrders() {
        const data = localStorage.getItem('orders');
        if (data) {
            return JSON.parse(data);
        }
        // 默认订单数据
        const defaultOrders = [
            {
                id: 'HYX20251209170001',
                status: 'pending',
                statusText: '待付款',
                createTime: '2025-12-09 17:00:01',
                products: [{
                    id: '1',
                    name: '热恋 · 99枝红玫瑰',
                    image: 'images/elder1.jpg',
                    spec: '规格：豪华包装 / 含贺卡',
                    price: 999,
                    quantity: 1
                }],
                totalPrice: 999,
                address: {
                    name: '张小花',
                    phone: '13888888888',
                    detail: '上海市浦东新区陆家嘴环路1000号恒生银行大厦28层'
                },
                deliveryTime: '2025-12-10',
                paymentMethod: '微信支付'
            },
            {
                id: 'HYX20251208165432',
                status: 'processing',
                statusText: '制作中',
                createTime: '2025-12-08 16:54:32',
                products: [{
                    id: '4',
                    name: '阳光灿烂 · 6枝向日葵',
                    image: 'images/elder4.jpg',
                    spec: '规格：精美包装',
                    price: 168,
                    quantity: 1
                }],
                totalPrice: 168,
                address: {
                    name: '李妈妈',
                    phone: '13966666666',
                    detail: '北京市朝阳区建国路88号SOHO现代城A座1501'
                },
                deliveryTime: '2025-12-09',
                paymentMethod: '支付宝',
                paidTime: '2025-12-08 16:55:00'
            },
            {
                id: 'HYX20251207143210',
                status: 'shipping',
                statusText: '配送中',
                createTime: '2025-12-07 14:32:10',
                products: [{
                    id: '7',
                    name: '感恩有您 · 19枝康乃馨',
                    image: 'images/elder7.jpg',
                    spec: '规格：标准包装 / 含贺卡',
                    price: 199,
                    quantity: 1
                }],
                totalPrice: 199,
                address: {
                    name: '王先生',
                    phone: '13755555555',
                    detail: '广州市天河区珠江新城华夏路30号富力盈通大厦12楼'
                },
                deliveryTime: '2025-12-08',
                paymentMethod: '微信支付',
                paidTime: '2025-12-07 14:33:00',
                shippedTime: '2025-12-07 18:00:00',
                logistics: {
                    company: '顺丰速运',
                    trackingNo: 'SF1234567890',
                    updates: [
                        { time: '2025-12-08 09:30:00', desc: '快递员正在派送中，请保持电话畅通' },
                        { time: '2025-12-08 06:00:00', desc: '快件已到达广州天河营业点' },
                        { time: '2025-12-07 22:00:00', desc: '快件已从上海发出' },
                        { time: '2025-12-07 18:00:00', desc: '商家已发货' }
                    ]
                }
            },
            {
                id: 'HYX20251201098765',
                status: 'completed',
                statusText: '已完成',
                createTime: '2025-12-01 09:87:65',
                products: [{
                    id: '2',
                    name: '初见 · 33枝粉玫瑰',
                    image: 'images/elder2.jpg',
                    spec: '规格：豪华包装 / 含花瓶',
                    price: 399,
                    quantity: 1
                }],
                totalPrice: 399,
                address: {
                    name: '张小花',
                    phone: '13888888888',
                    detail: '上海市浦东新区陆家嘴环路1000号恒生银行大厦28层'
                },
                deliveryTime: '2025-12-02',
                paymentMethod: '微信支付',
                paidTime: '2025-12-01 09:88:00',
                shippedTime: '2025-12-01 14:00:00',
                completedTime: '2025-12-02 15:30:00'
            }
        ];
        this.saveOrders(defaultOrders);
        return defaultOrders;
    },

    // 保存订单列表
    saveOrders(orders) {
        localStorage.setItem('orders', JSON.stringify(orders));
    },

    // 获取单个订单
    getOrder(orderId) {
        const orders = this.getOrders();
        return orders.find(o => o.id === orderId);
    },

    // 创建新订单（已支付状态）
    createOrder(orderData) {
        const orders = this.getOrders();
        const now = new Date().toLocaleString('zh-CN');
        const newOrder = {
            id: 'HYX' + Date.now(),
            status: 'processing',
            statusText: '制作中',
            createTime: now,
            paidTime: now,
            ...orderData
        };
        orders.unshift(newOrder);
        this.saveOrders(orders);
        return newOrder;
    },

    // 支付订单
    payOrder(orderId) {
        const orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order && order.status === 'pending') {
            order.status = 'processing';
            order.statusText = '制作中';
            order.paidTime = new Date().toLocaleString('zh-CN');
            this.saveOrders(orders);
            return true;
        }
        return false;
    },

    // 取消订单
    cancelOrder(orderId) {
        const orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order && order.status === 'pending') {
            order.status = 'cancelled';
            order.statusText = '已取消';
            order.cancelledTime = new Date().toLocaleString('zh-CN');
            this.saveOrders(orders);
            return true;
        }
        return false;
    },

    // 确认收货
    confirmReceive(orderId) {
        const orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order && order.status === 'shipping') {
            order.status = 'completed';
            order.statusText = '已完成';
            order.completedTime = new Date().toLocaleString('zh-CN');
            this.saveOrders(orders);
            return true;
        }
        return false;
    },

    // 删除订单（仅已完成或已取消的订单可删除）
    deleteOrder(orderId) {
        let orders = this.getOrders();
        const order = orders.find(o => o.id === orderId);
        if (order && (order.status === 'completed' || order.status === 'cancelled')) {
            orders = orders.filter(o => o.id !== orderId);
            this.saveOrders(orders);
            return true;
        }
        return false;
    },

    // 获取订单统计
    getOrderStats() {
        const orders = this.getOrders();
        return {
            total: orders.length,
            pending: orders.filter(o => o.status === 'pending').length,
            processing: orders.filter(o => o.status === 'processing').length,
            shipping: orders.filter(o => o.status === 'shipping').length,
            completed: orders.filter(o => o.status === 'completed').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length
        };
    }
};
