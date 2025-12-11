// 地址管理 - 全局共享
const AddressManager = {
    // 获取地址列表
    getAddresses() {
        const data = localStorage.getItem('addresses');
        if (data) {
            return JSON.parse(data);
        }
        // 默认地址数据（与页面显示一致）
        const defaultAddresses = [
            {
                id: 1,
                name: '张小花',
                phone: '13888888888',
                province: '上海市',
                city: '浦东新区',
                detail: '陆家嘴环路1000号恒生银行大厦28层',
                isDefault: true
            },
            {
                id: 2,
                name: '李妈妈',
                phone: '13966666666',
                province: '北京市',
                city: '朝阳区',
                detail: '建国路88号SOHO现代城A座1501',
                isDefault: false
            },
            {
                id: 3,
                name: '王先生',
                phone: '13755555555',
                province: '广东省',
                city: '广州市',
                detail: '天河区珠江新城华夏路30号富力盈通大厦12楼',
                isDefault: false
            }
        ];
        // 保存默认数据
        this.saveAddresses(defaultAddresses);
        return defaultAddresses;
    },

    // 保存地址列表
    saveAddresses(addresses) {
        localStorage.setItem('addresses', JSON.stringify(addresses));
    },

    // 获取默认地址
    getDefaultAddress() {
        const addresses = this.getAddresses();
        return addresses.find(a => a.isDefault) || addresses[0] || null;
    },

    // 添加地址
    addAddress(address) {
        const addresses = this.getAddresses();
        const newId = Math.max(...addresses.map(a => a.id), 0) + 1;
        address.id = newId;
        
        // 如果设为默认，取消其他默认
        if (address.isDefault) {
            addresses.forEach(a => a.isDefault = false);
        }
        
        addresses.push(address);
        this.saveAddresses(addresses);
        return addresses;
    },

    // 更新地址
    updateAddress(id, updates) {
        const addresses = this.getAddresses();
        const index = addresses.findIndex(a => a.id === id);
        if (index !== -1) {
            // 如果设为默认，取消其他默认
            if (updates.isDefault) {
                addresses.forEach(a => a.isDefault = false);
            }
            addresses[index] = { ...addresses[index], ...updates };
            this.saveAddresses(addresses);
        }
        return addresses;
    },

    // 删除地址
    deleteAddress(id) {
        let addresses = this.getAddresses();
        const deletedAddr = addresses.find(a => a.id === id);
        addresses = addresses.filter(a => a.id !== id);
        
        // 如果删除的是默认地址，设置第一个为默认
        if (deletedAddr && deletedAddr.isDefault && addresses.length > 0) {
            addresses[0].isDefault = true;
        }
        
        this.saveAddresses(addresses);
        return addresses;
    },

    // 设为默认地址
    setDefault(id) {
        const addresses = this.getAddresses();
        addresses.forEach(a => {
            a.isDefault = (a.id === id);
        });
        this.saveAddresses(addresses);
        return addresses;
    }
};
