// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    renderOrderItems();
    initAddressSelector();
    initDatePicker();
    initDeliveryOptions();
    initPaymentMethods();
    initCouponInput();
});

// 渲染订单商品列表
function renderOrderItems() {
    const cart = CartManager.getCart();
    const orderItemsContainer = document.querySelector('.order-items');
    
    if (!cart || cart.length === 0) {
        orderItemsContainer.innerHTML = '<p class="empty-cart">购物车为空，请先添加商品</p>';
        updateOrderSummary(0, 0);
        return;
    }
    
    let html = '';
    let totalPrice = 0;
    
    cart.forEach(item => {
        const subtotal = item.price * item.quantity;
        totalPrice += subtotal;
        
        html += `
            <div class="order-item" data-id="${item.id}">
                <div class="item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>
                <div class="item-details">
                    <div class="item-name">${item.name}</div>
                    <div class="item-spec">${item.spec || '标准规格'}</div>
                    <div class="item-price-qty">
                        <span class="item-price">¥${item.price}</span>
                        <span class="item-qty">x${item.quantity}</span>
                    </div>
                </div>
            </div>
        `;
    });
    
    orderItemsContainer.innerHTML = html;
    updateOrderSummary(totalPrice, cart.length);
}

// 更新订单摘要
function updateOrderSummary(subtotal, itemCount) {
    const deliveryFee = getDeliveryFee();
    const discount = getDiscount();
    const total = Math.max(0, subtotal + deliveryFee - discount);
    
    // 更新商品总价
    const subtotalEl = document.querySelector('.price-breakdown .price-row:first-child .value');
    if (subtotalEl) subtotalEl.textContent = '¥' + subtotal;
    
    // 更新运费
    const deliveryEl = document.querySelector('.price-breakdown .price-row:nth-child(2) .value');
    if (deliveryEl) deliveryEl.textContent = deliveryFee === 0 ? '¥0' : '¥' + deliveryFee;
    
    // 更新优惠
    const discountEl = document.querySelector('.price-breakdown .discount .value');
    if (discountEl) discountEl.textContent = discount > 0 ? '-¥' + discount : '-¥0';
    
    // 更新总价
    const totalEl = document.querySelector('.total-price');
    if (totalEl) totalEl.innerHTML = '<small>¥</small>' + total;
    
    // 保存到全局变量供提交时使用
    window.orderTotal = total;
    window.orderSubtotal = subtotal;
}

// 获取配送费用
function getDeliveryFee() {
    const selected = document.querySelector('input[name="delivery"]:checked');
    if (selected && selected.value === 'express') {
        return 20;
    }
    return 0;
}

// 获取优惠金额
function getDiscount() {
    return window.appliedDiscount || 0;
}

// 初始化地址选择器
function initAddressSelector() {
    const addresses = AddressManager.getAddresses();
    const formSection = document.querySelector('.form-section:first-child');
    
    if (addresses.length > 0) {
        // 有已保存地址时，显示地址选择器，隐藏原有表单
        const addressSelectorHtml = `
            <div class="saved-addresses">
                <div class="address-selector-header">
                    <span>选择收货地址</span>
                    <button type="button" class="btn-new-address" onclick="openNewAddressModal()">
                        <i class="fas fa-plus"></i> 新增地址
                    </button>
                </div>
                <div class="address-options" id="addressOptions">
                    ${renderAddressOptions(addresses)}
                </div>
            </div>
        `;
        
        // 找到收货信息标题后插入
        const sectionTitle = formSection.querySelector('.section-title');
        sectionTitle.insertAdjacentHTML('afterend', addressSelectorHtml);
        
        // 隐藏原有表单
        const formRows = formSection.querySelectorAll('.form-row, .form-group.full-width');
        formRows.forEach(row => {
            row.style.display = 'none';
        });
        
        // 绑定地址选择事件
        bindAddressOptionEvents();
    } else {
        // 没有已保存地址时，显示新地址表单和新增按钮
        const sectionTitle = formSection.querySelector('.section-title');
        sectionTitle.insertAdjacentHTML('afterend', `
            <div class="no-address-tip">
                <p>您还没有保存的收货地址，请填写以下信息或 
                    <button type="button" class="btn-new-address" onclick="openNewAddressModal()">
                        <i class="fas fa-plus"></i> 新增地址
                    </button>
                </p>
            </div>
        `);
        
        // 添加保存选项
        const lastFormGroup = formSection.querySelector('.form-group.full-width');
        if (lastFormGroup) {
            lastFormGroup.insertAdjacentHTML('afterend', `
                <div class="form-group save-address-option">
                    <label>
                        <input type="checkbox" id="saveNewAddress" checked> 保存此地址到地址簿
                    </label>
                </div>
            `);
        }
    }
}

// 渲染地址选项
function renderAddressOptions(addresses) {
    return addresses.map(addr => `
        <label class="address-option ${addr.isDefault ? 'selected' : ''}" data-id="${addr.id}">
            <input type="radio" name="savedAddress" value="${addr.id}" ${addr.isDefault ? 'checked' : ''}>
            <div class="address-content">
                ${addr.isDefault ? '<span class="default-tag">默认</span>' : ''}
                <div class="address-name-phone">
                    <span class="addr-name">${addr.name}</span>
                    <span class="addr-phone">${addr.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')}</span>
                </div>
                <div class="address-detail">${addr.province} ${addr.city} ${addr.detail}</div>
            </div>
        </label>
    `).join('');
}

// 绑定地址选择事件
function bindAddressOptionEvents() {
    document.querySelectorAll('.address-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.address-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
            this.querySelector('input').checked = true;
        });
    });
}

// 打开新增地址弹窗
function openNewAddressModal() {
    // 清空表单
    document.getElementById('newAddrName').value = '';
    document.getElementById('newAddrPhone').value = '';
    document.getElementById('newAddrProvince').value = '';
    document.getElementById('newAddrCity').value = '';
    document.getElementById('newAddrDetail').value = '';
    document.getElementById('newAddrDefault').checked = false;
    
    document.getElementById('newAddressModal').classList.add('show');
}

// 关闭新增地址弹窗
function closeNewAddressModal() {
    document.getElementById('newAddressModal').classList.remove('show');
}

// 保存新地址
function saveNewAddress() {
    const name = document.getElementById('newAddrName').value.trim();
    const phone = document.getElementById('newAddrPhone').value.trim();
    const province = document.getElementById('newAddrProvince').value;
    const city = document.getElementById('newAddrCity').value;
    const detail = document.getElementById('newAddrDetail').value.trim();
    const isDefault = document.getElementById('newAddrDefault').checked;
    
    // 验证
    if (!name) {
        alert('请输入收件人姓名');
        return;
    }
    if (!phone || !/^1[3-9]\d{9}$/.test(phone)) {
        alert('请输入正确的手机号码');
        return;
    }
    if (!province) {
        alert('请选择省份');
        return;
    }
    if (!detail) {
        alert('请输入详细地址');
        return;
    }
    
    // 保存地址
    const addresses = AddressManager.getAddresses();
    const isFirstAddress = addresses.length === 0;
    
    AddressManager.addAddress({
        name: name,
        phone: phone,
        province: province,
        city: city,
        detail: detail,
        isDefault: isDefault || isFirstAddress
    });
    
    // 刷新地址列表
    refreshAddressList();
    
    // 关闭弹窗
    closeNewAddressModal();
    
    alert('地址保存成功！');
}

// 刷新地址列表
function refreshAddressList() {
    const addresses = AddressManager.getAddresses();
    const addressOptions = document.getElementById('addressOptions');
    const savedAddresses = document.querySelector('.saved-addresses');
    const formSection = document.querySelector('.form-section:first-child');
    
    if (addressOptions) {
        // 已有地址列表，更新内容
        addressOptions.innerHTML = renderAddressOptions(addresses);
        bindAddressOptionEvents();
        
        // 选中最新添加的地址（最后一个）
        const lastOption = addressOptions.querySelector('.address-option:last-child');
        if (lastOption) {
            document.querySelectorAll('.address-option').forEach(o => o.classList.remove('selected'));
            lastOption.classList.add('selected');
            lastOption.querySelector('input').checked = true;
        }
    } else if (addresses.length > 0) {
        // 之前没有地址，现在有了，需要创建地址选择器
        const noAddressTip = document.querySelector('.no-address-tip');
        if (noAddressTip) {
            noAddressTip.remove();
        }
        
        // 隐藏原有表单
        const formRows = formSection.querySelectorAll('.form-row, .form-group.full-width, .save-address-option');
        formRows.forEach(row => {
            row.style.display = 'none';
        });
        
        // 添加地址选择器
        const sectionTitle = formSection.querySelector('.section-title');
        sectionTitle.insertAdjacentHTML('afterend', `
            <div class="saved-addresses">
                <div class="address-selector-header">
                    <span>选择收货地址</span>
                    <button type="button" class="btn-new-address" onclick="openNewAddressModal()">
                        <i class="fas fa-plus"></i> 新增地址
                    </button>
                </div>
                <div class="address-options" id="addressOptions">
                    ${renderAddressOptions(addresses)}
                </div>
            </div>
        `);
        
        bindAddressOptionEvents();
        
        // 选中第一个地址
        const firstOption = document.querySelector('.address-option');
        if (firstOption) {
            firstOption.classList.add('selected');
            firstOption.querySelector('input').checked = true;
        }
    }
}

// 初始化日期选择器
function initDatePicker() {
    const dateInput = document.querySelector('input[type="date"]');
    if (dateInput) {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.min = tomorrow.toISOString().split('T')[0];
        dateInput.value = tomorrow.toISOString().split('T')[0];
    }
}

// 初始化配送方式选择
function initDeliveryOptions() {
    document.querySelectorAll('.delivery-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.delivery-option').forEach(o => o.classList.remove('selected'));
            this.classList.add('selected');
            this.querySelector('input').checked = true;
            
            // 重新计算总价
            const cart = CartManager.getCart();
            const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
            updateOrderSummary(subtotal, cart.length);
        });
    });
}

// 初始化支付方式选择
function initPaymentMethods() {
    document.querySelectorAll('.payment-method').forEach(method => {
        method.addEventListener('click', function() {
            document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
            this.classList.add('selected');
            this.querySelector('input').checked = true;
        });
    });
}

// 优惠码应用
function initCouponInput() {
    const couponBtn = document.querySelector('.coupon-input button');
    if (!couponBtn) return;
    
    couponBtn.addEventListener('click', function() {
    const input = document.querySelector('.coupon-input input');
    const code = input.value.trim();
    
    if (code === '') {
        alert('请输入优惠码');
        return;
    }
    
    // 模拟优惠码验证
    if (code.toUpperCase() === 'FLOWER20') {
        window.appliedDiscount = 20;
        alert('优惠码使用成功！已为您减免 ¥20');
        input.value = '';
        input.disabled = true;
        this.textContent = '已使用';
        this.disabled = true;
        
        // 重新计算总价
        const cart = CartManager.getCart();
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        updateOrderSummary(subtotal, cart.length);
    } else if (code.toUpperCase() === 'FLOWER50') {
        window.appliedDiscount = 50;
        alert('优惠码使用成功！已为您减免 ¥50');
        input.value = '';
        input.disabled = true;
        this.textContent = '已使用';
        this.disabled = true;
        
        const cart = CartManager.getCart();
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        updateOrderSummary(subtotal, cart.length);
    } else {
        alert('优惠码无效，请检查后重试');
    }
    });
}

// 表单验证
function validateForm() {
    // 检查是否有已保存地址选择器
    const savedAddresses = document.querySelector('.saved-addresses');
    
    if (savedAddresses) {
        // 有地址选择器，检查是否选中了地址
        const selectedAddress = document.querySelector('input[name="savedAddress"]:checked');
        if (!selectedAddress) {
            alert('请选择收货地址');
            return false;
        }
    } else {
        // 没有地址选择器，验证表单
        const requiredFields = [
            { selector: 'input[placeholder="请输入收件人姓名"]', name: '收件人姓名' },
            { selector: 'input[placeholder="请输入手机号码"]', name: '联系电话' },
            { selector: 'input[placeholder="请输入详细地址（街道、门牌号等）"]', name: '详细地址' }
        ];
        
        for (const field of requiredFields) {
            const element = document.querySelector(field.selector);
            if (element && !element.value.trim()) {
                alert(`请填写${field.name}`);
                element.focus();
                return false;
            }
        }
        
        // 验证手机号格式
        const phoneEl = document.querySelector('input[placeholder="请输入手机号码"]');
        if (phoneEl && !/^1[3-9]\d{9}$/.test(phoneEl.value)) {
            alert('请输入正确的手机号码');
            return false;
        }
    }
    
    // 验证送达日期
    const dateInput = document.querySelector('input[type="date"]');
    if (dateInput && !dateInput.value) {
        alert('请选择送达日期');
        dateInput.focus();
        return false;
    }
    
    // 检查购物车是否为空
    const cart = CartManager.getCart();
    if (!cart || cart.length === 0) {
        alert('购物车为空，请先添加商品');
        return false;
    }
    
    return true;
}

// 提交订单
function submitOrder() {
    if (!validateForm()) {
        return;
    }
    
    // 获取收货地址信息
    let addressInfo = {};
    const savedAddresses = document.querySelector('.saved-addresses');
    const saveCheckbox = document.getElementById('saveNewAddress');
    
    if (savedAddresses) {
        // 从已保存地址中获取
        const selectedAddressId = document.querySelector('input[name="savedAddress"]:checked').value;
        const addresses = AddressManager.getAddresses();
        const selectedAddr = addresses.find(a => a.id == selectedAddressId);
        if (selectedAddr) {
            addressInfo = {
                name: selectedAddr.name,
                phone: selectedAddr.phone,
                detail: `${selectedAddr.province} ${selectedAddr.city} ${selectedAddr.detail}`
            };
        }
    } else {
        // 从表单获取
        const name = document.querySelector('input[placeholder="请输入收件人姓名"]').value.trim();
        const phone = document.querySelector('input[placeholder="请输入手机号码"]').value.trim();
        const provinceSelect = document.querySelector('.form-section select:first-of-type');
        const province = provinceSelect ? provinceSelect.options[provinceSelect.selectedIndex].text : '';
        const detail = document.querySelector('input[placeholder="请输入详细地址（街道、门牌号等）"]').value.trim();
        
        addressInfo = {
            name: name,
            phone: phone,
            detail: `${province} ${detail}`
        };
        
        // 保存新地址到地址簿
        if (saveCheckbox && saveCheckbox.checked && name && phone && detail) {
            AddressManager.addAddress({
                name: name,
                phone: phone,
                province: province,
                city: '',
                detail: detail,
                isDefault: true
            });
        }
    }
    
    // 获取购物车商品
    const cart = CartManager.getCart();
    const products = cart.map(item => ({
        id: item.id,
        name: item.name,
        image: item.image,
        spec: item.spec || '标准规格',
        price: item.price,
        quantity: item.quantity
    }));
    
    // 获取配送日期
    const dateInput = document.querySelector('input[type="date"]');
    const deliveryTime = dateInput ? dateInput.value : '';
    
    // 获取支付方式
    const paymentMethod = document.querySelector('input[name="payment"]:checked');
    const paymentMethodText = paymentMethod ? (paymentMethod.value === 'wechat' ? '微信支付' : '支付宝') : '微信支付';
    
    // 计算总价
    const totalPrice = window.orderTotal || cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    
    // 模拟提交
    const btn = document.querySelector('.submit-btn');
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 提交中...';
    btn.disabled = true;
    
    // 创建订单并跳转
    setTimeout(() => {
        // 创建订单
        const newOrder = OrderManager.createOrder({
            products: products,
            totalPrice: totalPrice,
            address: addressInfo,
            deliveryTime: deliveryTime,
            paymentMethod: paymentMethodText
        });
        
        // 保存订单ID到sessionStorage，供成功页面使用
        sessionStorage.setItem('lastOrderId', newOrder.id);
        sessionStorage.setItem('lastOrderTotal', totalPrice);
        
        // 清空购物车
        CartManager.clearCart();
        window.location.href = 'order-success.html';
    }, 1500);
}
