// --- DỮ LIỆU MẶC ĐỊNH ---
const DEFAULT_PRODUCTS = [
  { id: '1', name: 'iPhone 15 Pro Max', brand: 'Apple', price: 34990000, description: 'Thiết kế Titan, Camera 48MP, A17 Pro Chip mạnh mẽ nhất.', image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800', rating: 4.8, reviews: 1250 },
  { id: '2', name: 'Samsung S24 Ultra', brand: 'Samsung', price: 29990000, description: 'AI tích hợp toàn diện, Camera 200MP, bút S-Pen đa năng.', image: 'https://images.unsplash.com/photo-1707248550742-8874de30e66b?auto=format&fit=crop&q=80&w=800', rating: 4.7, reviews: 980 },
  { id: '3', name: 'Xiaomi 14 Ultra', brand: 'Xiaomi', price: 24500000, description: 'Ống kính Leica, cảm biến 1 inch, sạc siêu nhanh 90W.', image: 'https://images.unsplash.com/photo-1678911820864-e2c567c655d7?auto=format&fit=crop&q=80&w=800', rating: 4.6, reviews: 450 },
  { id: '4', name: 'iPhone 13', brand: 'Apple', price: 15990000, description: 'Kích thước gọn nhẹ, hiệu năng vẫn cực kỳ ổn định.', image: 'https://images.unsplash.com/photo-1632661674596-df8be070a5c5?auto=format&fit=crop&q=80&w=800', rating: 4.9, reviews: 5600 },
  { id: '5', name: 'Oppo Find N3 Flip', brand: 'Oppo', price: 22990000, description: 'Màn hình gập thời thượng, camera Hasselblad cao cấp.', image: 'https://plus.unsplash.com/premium_photo-1681152701830-9743c391783e?auto=format&fit=crop&q=80&w=800', rating: 4.5, reviews: 210 },
  { id: '6', name: 'Asus ROG Phone 8', brand: 'Asus', price: 26990000, description: 'Gaming phone đỉnh cao, tản nhiệt buồng hơi siêu mát.', image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&q=80&w=800', rating: 4.7, reviews: 340 }
];

// --- TRẠNG THÁI ỨNG DỤNG ---
let state = {
    products: JSON.parse(localStorage.getItem('phone_store_products')) || DEFAULT_PRODUCTS,
    categories: JSON.parse(localStorage.getItem('phone_store_categories')) || ['Apple', 'Samsung', 'Xiaomi', 'Oppo', 'Asus'],
    cart: JSON.parse(localStorage.getItem('phone_store_cart')) || [],
    orders: JSON.parse(localStorage.getItem('phone_store_orders')) || [],
    users: JSON.parse(localStorage.getItem('phone_store_users')) || [],
    contacts: JSON.parse(localStorage.getItem('phone_store_contacts')) || [],
    currentUser: JSON.parse(localStorage.getItem('phone_store_current_user')) || null,
    currentView: 'home',
    selectedProduct: null,
    selectedBrand: 'Tất cả',
    searchTerm: '',
    adminTab: 'products'
};

// Đảm bảo luôn có tài khoản admin/123
const adminExists = state.users.find(u => u.id === 'admin' || u.email === 'admin');
if (!adminExists) {
    state.users.push({ id: 'admin', name: 'Administrator', email: 'admin', password: '123', role: 'admin' });
} else {
    // Luôn cập nhật lại mật khẩu 123 cho tài khoản admin id
    state.users = state.users.map(u => (u.id === 'admin') ? { ...u, email: 'admin', password: '123', role: 'admin' } : u);
}
saveState();

// --- CÁC HÀM TIỆN ÍCH ---
function saveState() {
    localStorage.setItem('phone_store_products', JSON.stringify(state.products));
    localStorage.setItem('phone_store_categories', JSON.stringify(state.categories));
    localStorage.setItem('phone_store_cart', JSON.stringify(state.cart));
    localStorage.setItem('phone_store_orders', JSON.stringify(state.orders));
    localStorage.setItem('phone_store_users', JSON.stringify(state.users));
    localStorage.setItem('phone_store_contacts', JSON.stringify(state.contacts));
    localStorage.setItem('phone_store_current_user', JSON.stringify(state.currentUser));
}

function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');
    toastMessage.textContent = message;
    toast.classList.remove('translate-x-[150%]');
    setTimeout(() => {
        toast.classList.add('translate-x-[150%]');
    }, 3000);
}

function formatPrice(price) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
}

// --- XỬ LÝ ĐIỀU HƯỚNG ---
function navigateTo(view, params = null) {
    state.currentView = view;
    if (params) {
        if (view === 'detail') state.selectedProduct = params;
    }
    window.scrollTo(0, 0);
    render();
}

// --- LOGIC CHỨC NĂNG ---
function addToCart(product) {
    const existing = state.cart.find(item => item.id === product.id);
    if (existing) {
        state.cart = state.cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
    } else {
        state.cart.push({ ...product, quantity: 1 });
    }
    saveState();
    showToast(`Đã thêm ${product.name} vào giỏ hàng!`);
    render();
}

function removeFromCart(id) {
    state.cart = state.cart.filter(item => item.id !== id);
    saveState();
    render();
}

function updateCartQuantity(id, amount) {
    state.cart = state.cart.map(item => {
        if (item.id === id) {
            const newQty = item.quantity + amount;
            return newQty > 0 ? { ...item, quantity: newQty } : item;
        }
        return item;
    });
    saveState();
    render();
}

function handleCheckout(name, phone, address) {
    if (state.cart.length === 0) return;
    const newOrder = {
        id: 'ORD-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
        customerName: name,
        customerPhone: phone,
        customerAddress: address,
        items: [...state.cart],
        total: state.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'pending',
        createdAt: Date.now(),
        userEmail: state.currentUser ? state.currentUser.email : null
    };
    state.orders.push(newOrder);
    state.cart = [];
    saveState();
    navigateTo('order-success');
}

function handleLogin(username, password) {
    const user = state.users.find(u => (u.email === username || u.id === username) && u.password === password);
    if (user) {
        state.currentUser = user;
        saveState();
        showToast('Đăng nhập thành công!');
        if (user.role === 'admin') {
            navigateTo('admin-panel');
        } else {
            navigateTo('home');
        }
    } else {
        showToast('Sai tài khoản hoặc mật khẩu!');
    }
}

function handleLogout() {
    state.currentUser = null;
    saveState();
    showToast('Đã đăng xuất!');
    navigateTo('home');
}

function handleRegister(name, email, password) {
    if (state.users.some(u => u.email === email)) {
        showToast('Email đã tồn tại!');
        return;
    }
    const newUser = { id: Date.now().toString(), name, email, password, role: 'customer' };
    state.users.push(newUser);
    state.currentUser = newUser;
    saveState();
    showToast('Đăng ký thành công!');
    navigateTo('home');
}

function handleContactSubmit(name, email, message) {
    const newMessage = {
        id: Date.now().toString(),
        name, email, message,
        createdAt: Date.now(),
        status: 'pending'
    };
    state.contacts.unshift(newMessage);
    saveState();
    showToast('Cảm ơn bạn đã liên hệ!');
    render();
}

// --- ADMIN LOGIC ---
function adminDeleteProduct(id) {
    state.products = state.products.filter(p => p.id !== id);
    saveState();
    showToast('Đã xóa sản phẩm');
    render();
}

function adminUpdateOrderStatus(orderId, status) {
    state.orders = state.orders.map(o => o.id === orderId ? { ...o, status } : o);
    saveState();
    showToast('Đã cập nhật trạng thái đơn hàng');
    render();
}

function adminDeleteOrder(orderId) {
    state.orders = state.orders.filter(o => o.id !== orderId);
    saveState();
    showToast('Đã xóa đơn hàng');
    render();
}

function adminReplyContact(id, reply) {
    state.contacts = state.contacts.map(c => c.id === id ? { ...c, reply, status: 'replied' } : c);
    saveState();
    showToast('Đã phản hồi liên hệ');
    render();
}

// --- RENDER FUNCTIONS ---
function render() {
    const content = document.getElementById('app-content');
    const cartCount = document.getElementById('cart-count');
    const authActions = document.getElementById('auth-actions');
    const adminLinkContainer = document.getElementById('admin-link-container');

    // Update Header
    cartCount.textContent = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    
    adminLinkContainer.innerHTML = state.currentUser?.role === 'admin' ? `
        <a href="#" onclick="navigateTo('admin-panel')" class="text-purple-600 hover:text-purple-700 transition-colors uppercase tracking-widest flex items-center gap-2">
            <i data-lucide="layout-dashboard" size="16"></i> Quản trị
        </a>
    ` : '';

    const userOrdersLinkContainer = document.getElementById('user-orders-link-container');
    userOrdersLinkContainer.innerHTML = state.currentUser?.role === 'customer' ? `
        <a href="#" onclick="navigateTo('my-orders')" class="hover:text-blue-600 transition-colors uppercase tracking-widest flex items-center gap-2">
            <i data-lucide="package" size="16"></i> Đơn hàng
        </a>
    ` : '';

    if (state.currentUser) {
        authActions.innerHTML = `
            <div class="flex items-center gap-3 bg-slate-100 px-4 py-2 rounded-2xl border border-slate-200">
                <div class="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">${state.currentUser.name[0]}</div>
                <div class="hidden sm:block">
                    <div class="text-[10px] font-black uppercase text-slate-400 leading-tight">Xin chào</div>
                    <div class="text-xs font-bold text-slate-900 leading-tight flex items-center gap-1">
                        ${state.currentUser.name}
                        ${state.currentUser.role === 'admin' ? '<i data-lucide="shield-check" class="text-blue-600 w-3 h-3"></i>' : ''}
                    </div>
                </div>
                <button onclick="handleLogout()" class="p-2 hover:bg-slate-200 rounded-xl transition-colors text-slate-400 hover:text-red-500">
                    <i data-lucide="log-out" size="18"></i>
                </button>
            </div>
        `;
    } else {
        authActions.innerHTML = `
            <button onclick="navigateTo('admin-login')" class="px-6 py-3 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:shadow-xl transition-all flex items-center gap-2">
                <i data-lucide="user" size="16"></i> Đăng nhập
            </button>
        `;
    }

    // Render View Content
    switch (state.currentView) {
        case 'home': content.innerHTML = renderHome(); break;
        case 'detail': content.innerHTML = renderDetail(); break;
        case 'cart': content.innerHTML = renderCart(); break;
        case 'contact': content.innerHTML = renderContact(); break;
        case 'checkout': content.innerHTML = renderCheckoutView(); break;
        case 'order-success': content.innerHTML = renderOrderSuccess(); break;
        case 'my-orders': content.innerHTML = renderMyOrders(); break;
        case 'admin-login': content.innerHTML = renderLoginView(); break;
        case 'admin-panel': content.innerHTML = renderAdminPanel(); break;
        case 'register': content.innerHTML = renderRegisterView(); break;
    }

    // Luôn gọi sau khi innerHTML thay đổi để icon hiện ra
    lucide.createIcons();
}

function renderHome() {
    const brands = ['Tất cả', ...state.categories];
    const filteredProducts = state.products.filter(p => {
        const matchesBrand = state.selectedBrand === 'Tất cả' || p.brand === state.selectedBrand;
        const matchesSearch = p.name.toLowerCase().includes(state.searchTerm.toLowerCase());
        return matchesBrand && matchesSearch;
    });

    return `
        <div class="space-y-12 fade-in">
            <!-- Hero Section -->
            <div class="relative bg-slate-900 rounded-[3rem] p-12 overflow-hidden">
                <div class="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-blue-600/20 to-transparent"></div>
                <div class="relative z-10 max-w-2xl space-y-8">
                    <span class="inline-block px-4 py-2 bg-blue-600 text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-full">New Collection 2024</span>
                    <h1 class="text-6xl font-black text-white leading-tight tracking-tighter italic">NÂNG TẦM <br/>TRẢI NGHIỆM SỐ</h1>
                    <p class="text-slate-400 text-lg font-medium leading-relaxed">Sở hữu những mẫu điện thoại flagship mới nhất với mức giá ưu đãi và quà tặng hấp dẫn chỉ có tại PhoneStore.</p>
                    <div class="flex gap-4">
                        <button class="px-8 py-4 bg-white text-slate-900 rounded-2xl font-bold hover:bg-blue-50 transition-all flex items-center gap-2">Khám phá ngay <i data-lucide="chevron-right"></i></button>
                        <button class="px-8 py-4 bg-slate-800 text-white rounded-2xl font-bold hover:bg-slate-700 transition-all">Ưu đãi hôm nay</button>
                    </div>
                </div>
            </div>

            <!-- Shop Section -->
            <div class="flex flex-col lg:flex-row justify-between items-end lg:items-center gap-8 px-4">
                <div class="space-y-4">
                    <h2 class="text-3xl font-black italic text-slate-900 uppercase tracking-tight">Cửa hàng</h2>
                    <div class="flex flex-wrap gap-2">
                        ${brands.map(b => `
                            <button onclick="state.selectedBrand='${b}'; render();" class="px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest transition-all ${state.selectedBrand === b ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' : 'bg-white text-slate-400 hover:bg-slate-100 border border-slate-100'}">${b}</button>
                        `).join('')}
                    </div>
                </div>
                <div class="text-right text-slate-400 font-bold text-xs uppercase tracking-widest">Hiển thị ${filteredProducts.length} sản phẩm</div>
            </div>

            <!-- Product Grid -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                ${filteredProducts.map(p => `
                    <div class="bg-white rounded-[2.5rem] border border-slate-100 p-6 flex flex-col group transition-all hover:shadow-2xl hover:shadow-slate-200/50 product-card-hover cursor-pointer" onclick="navigateTo('detail', ${JSON.stringify(p).replace(/"/g, '&quot;')})">
                        <div class="relative w-full aspect-square bg-slate-50 rounded-[2rem] overflow-hidden mb-6 group">
                            <img src="${p.image}" alt="${p.name}" class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                            <div class="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur rounded-full text-[10px] font-black uppercase tracking-widest">${p.brand}</div>
                            <div class="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-colors pointer-events-none"></div>
                        </div>
                        <div class="space-y-4 flex-grow">
                            <div>
                                <h3 class="text-xl font-black text-slate-900 group-hover:text-blue-600 transition-colors uppercase tracking-tight">${p.name}</h3>
                                <div class="flex items-center gap-2 mt-1">
                                    <div class="flex text-yellow-400"><i data-lucide="star" fill="currentColor" size="12"></i></div>
                                    <span class="text-[10px] font-black text-slate-400 uppercase tracking-widest">${p.rating} • ${p.reviews} ĐÁNH GIÁ</span>
                                </div>
                            </div>
                            <div class="flex items-center justify-between pt-4 border-t border-slate-50">
                                <span class="text-xl font-black italic text-blue-600">${formatPrice(p.price)}</span>
                                <button onclick="event.stopPropagation(); addToCart(${JSON.stringify(p).replace(/"/g, '&quot;')});" class="w-12 h-12 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:bg-blue-600 hover:shadow-xl hover:shadow-blue-200 transition-all shadow-lg active:scale-90">
                                    <i data-lucide="plus" size="20"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function renderDetail() {
    const p = state.selectedProduct;
    if (!p) return '';
    return `
        <div class="fade-in py-12">
            <button onclick="navigateTo('home')" class="mb-12 flex items-center gap-2 font-black text-xs uppercase tracking-widest text-slate-400 hover:text-blue-600 transition-colors">
                <i data-lucide="arrow-left" size="16"></i> Quay lại cửa hàng
            </button>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                <div class="relative bg-white rounded-[3rem] p-12 border border-slate-100 shadow-xl overflow-hidden group">
                    <div class="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-slate-50 to-transparent"></div>
                    <img src="${p.image}" alt="${p.name}" class="w-full aspect-square object-contain group-hover:scale-105 transition-transform duration-700" />
                </div>
                <div class="space-y-10">
                    <div class="space-y-4">
                        <span class="px-4 py-2 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full">${p.brand} Flagship</span>
                        <h1 class="text-6xl font-black text-slate-900 leading-none italic tracking-tighter uppercase">${p.name}</h1>
                        <div class="flex items-center gap-8">
                            <span class="text-4xl font-black text-blue-600 italic tracking-tighter">${formatPrice(p.price)}</span>
                            <div class="flex items-center gap-2">
                                <div class="flex text-yellow-400"><i data-lucide="star" fill="currentColor"></i></div>
                                <span class="text-sm font-black text-slate-400 uppercase tracking-widest">${p.rating} / 5.0 (${p.reviews} Đánh giá)</span>
                            </div>
                        </div>
                    </div>
                    <p class="text-slate-500 text-lg leading-relaxed font-medium">${p.description}</p>
                    <button onclick="addToCart(${JSON.stringify(p).replace(/"/g, '&quot;')})" class="w-full bg-slate-900 text-white py-6 rounded-3xl font-black text-xl hover:bg-blue-600 hover:shadow-2xl shadow-blue-300 transition-all flex items-center justify-center gap-4 active:scale-[0.98]">
                        <i data-lucide="shopping-cart"></i> THÊM VÀO GIỎ HÀNG
                    </button>
                </div>
            </div>
        </div>
    `;
}

function renderCart() {
    if (state.cart.length === 0) {
        return `
            <div class="text-center py-20 space-y-8 fade-in">
                <div class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300 mb-8">
                    <i data-lucide="shopping-bag" size="48"></i>
                </div>
                <h2 class="text-4xl font-black uppercase italic tracking-tighter">Giỏ hàng trống</h2>
                <p class="text-slate-400 font-medium text-lg">Có vẻ như bạn chưa chọn sản phẩm nào.</p>
                <button onclick="navigateTo('home')" class="bg-blue-600 text-white px-12 py-5 rounded-2xl font-black text-lg hover:shadow-2xl transition-all uppercase tracking-widest">Khám phá ngay</button>
            </div>
        `;
    }

    const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return `
        <div class="max-w-4xl mx-auto space-y-12 fade-in">
            <h2 class="text-4xl font-black italic text-slate-900 uppercase tracking-tight">Giỏ hàng của bạn (${state.cart.length})</h2>
            <div class="space-y-6">
                ${state.cart.map(item => `
                    <div class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 hover:shadow-xl transition-all">
                        <img src="${item.image}" class="w-24 h-24 rounded-2xl object-cover bg-slate-50" />
                        <div class="flex-grow space-y-2 text-center md:text-left">
                            <h3 class="text-xl font-black text-slate-800 uppercase tracking-tight">${item.name}</h3>
                            <p class="text-blue-600 font-black italic">${formatPrice(item.price)}</p>
                        </div>
                        <div class="flex items-center gap-4 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                            <button onclick="updateCartQuantity('${item.id}', -1)" class="w-10 h-10 bg-white text-slate-400 rounded-xl hover:text-blue-600 hover:shadow-sm transition-all flex items-center justify-center"><i data-lucide="minus" size="18"></i></button>
                            <span class="w-8 text-center font-black text-lg">${item.quantity}</span>
                            <button onclick="updateCartQuantity('${item.id}', 1)" class="w-10 h-10 bg-white text-slate-400 rounded-xl hover:text-blue-600 hover:shadow-sm transition-all flex items-center justify-center"><i data-lucide="plus" size="18"></i></button>
                        </div>
                        <div class="text-right pl-4">
                            <button onclick="removeFromCart('${item.id}')" class="p-4 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-2xl transition-all"><i data-lucide="trash-2"></i></button>
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="bg-slate-900 rounded-[2.5rem] p-10 text-white flex flex-col md:flex-row justify-between items-center gap-10">
                <div class="space-y-1">
                    <p class="text-slate-400 font-bold uppercase text-xs tracking-widest">Tổng thanh toán</p>
                    <p class="text-5xl font-black italic tracking-tighter text-blue-400">${formatPrice(total)}</p>
                </div>
                <button onclick="navigateTo('checkout')" class="w-full md:w-auto bg-blue-600 px-12 py-6 rounded-2xl font-black text-xl hover:bg-blue-700 hover:scale-105 transition-all shadow-2xl uppercase tracking-widest">Đặt hàng ngay</button>
            </div>
        </div>
    `;
}

// --- RENDER GIÀO DIỆN LIÊN HỂ ---
function renderContact() {
    return `
        <div class="max-w-6xl mx-auto py-12 space-y-16 fade-in">
            <div class="text-center space-y-4">
                <h2 class="text-5xl font-black tracking-tight">Trung Tâm Hỗ Trợ</h2>
                <p class="text-slate-500 text-lg max-w-xl mx-auto">Chúng tôi luôn lắng nghe và sẵn sàng giải đáp mọi thắc mắc của bạn.</p>
            </div>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
                <div class="space-y-8 bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100">
                    <h2 class="text-3xl font-black text-slate-800">Gửi Tin Nhắn</h2>
                    <form onsubmit="handleContactSubmitForm(event)" class="space-y-6">
                        <div class="grid grid-cols-2 gap-4">
                            <input required id="c-name" placeholder="Họ và tên" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium">
                            <input required id="c-email" type="email" placeholder="Email" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium">
                        </div>
                        <textarea required id="c-message" placeholder="Bạn cần hỗ trợ điều gì?" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none transition-all h-40 resize-none font-medium"></textarea>
                        <button type="submit" class="w-full bg-blue-600 text-white py-5 rounded-2xl font-bold text-lg hover:bg-blue-700 transition-all flex items-center justify-center gap-3 active:scale-[0.98]">Gửi yêu cầu <i data-lucide="send"></i></button>
                    </form>
                </div>
                <div class="space-y-8">
                   <!-- Info Card & Message History (NẾU ĐĂNG NHẬP) -->
                   <div class="bg-slate-900 text-white p-10 rounded-[2.5rem] shadow-2xl">
                        <h3 class="text-2xl font-black italic mb-8">Thông Tin Liên Hệ</h3>
                        <div class="space-y-6 text-xl font-bold">
                            <div class="flex items-center gap-4"><i data-lucide="phone"></i> 1900 123 456</div>
                            <div class="flex items-center gap-4"><i data-lucide="mail"></i> support@phonestore.vn</div>
                        </div>
                   </div>
                   ${state.currentUser ? renderUserContactHistory() : ''}
                </div>
            </div>
        </div>
    `;
}

function renderUserContactHistory() {
    const userMsgs = state.contacts.filter(c => c.email === state.currentUser.email);
    if (userMsgs.length === 0) return '';
    return `
        <div class="space-y-4">
            <h3 class="px-4 text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Lịch sử tin nhắn</h3>
            <div class="space-y-4 max-h-96 overflow-y-auto custom-scrollbar pr-2">
                ${userMsgs.map(m => `
                    <div class="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
                        <div class="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-400">
                            <span>${new Date(m.createdAt).toLocaleDateString()}</span>
                            <span class="${m.status === 'replied' ? 'text-green-500' : 'text-yellow-500'}">${m.status === 'replied' ? 'Đã trả lời' : 'Chờ phản hồi'}</span>
                        </div>
                        <p class="text-slate-600 italic">"${m.message}"</p>
                        ${m.reply ? `<div class="bg-blue-50 p-4 rounded-xl border border-blue-100 text-sm font-bold text-blue-900 underline-offset-4">"${m.reply}"</div>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function handleContactSubmitForm(e) {
    e.preventDefault();
    const name = document.getElementById('c-name').value;
    const email = document.getElementById('c-email').value;
    const msg = document.getElementById('c-message').value;
    handleContactSubmit(name, email, msg);
}

// --- RENDER LOGIN / REGISTER ---
function renderLoginView() {
    return `
        <div class="max-w-md mx-auto py-20 fade-in">
            <div class="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl text-center space-y-8">
                <div class="w-20 h-20 bg-blue-600 text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-200 mx-auto transform -rotate-12"><i data-lucide="user" size="40"></i></div>
                <h2 class="text-4xl font-black italic uppercase italic tracking-tighter">Đăng nhập</h2>
                <form onsubmit="event.preventDefault(); handleLogin(document.getElementById('l-username').value, document.getElementById('l-pass').value);" class="space-y-6 text-left">
                    <div class="space-y-2"><label class="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Tài khoản</label><input required id="l-username" type="text" placeholder="Nhập admin hoặc email" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"></div>
                    <div class="space-y-2"><label class="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Mật khẩu</label><input required id="l-pass" type="password" placeholder="••••••" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"></div>
                    <button type="submit" class="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all uppercase tracking-widest">Đăng nhập</button>
                    <p class="text-center font-bold text-slate-400 text-sm">Chưa có tài khoản? <a href="#" onclick="navigateTo('register')" class="text-blue-600">Đăng ký ngay</a></p>
                </form>
            </div>
        </div>
    `;
}

function renderRegisterView() {
    return `
        <div class="max-w-md mx-auto py-20 fade-in">
            <div class="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-2xl text-center space-y-8">
                <div class="w-20 h-20 bg-blue-600 text-white rounded-3xl flex items-center justify-center shadow-2xl shadow-blue-200 mx-auto transform -rotate-12"><i data-lucide="user-plus" size="40"></i></div>
                <h2 class="text-4xl font-black italic uppercase italic tracking-tighter">Đăng ký</h2>
                <form onsubmit="event.preventDefault(); handleRegister(document.getElementById('r-name').value, document.getElementById('r-email').value, document.getElementById('r-pass').value);" class="space-y-6 text-left">
                    <div class="space-y-2"><label class="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Họ tên</label><input required id="r-name" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"></div>
                    <div class="space-y-2"><label class="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Email</label><input required id="r-email" type="email" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"></div>
                    <div class="space-y-2"><label class="text-xs font-black text-slate-400 uppercase tracking-widest px-2">Mật khẩu</label><input required id="r-pass" type="password" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none font-bold"></div>
                    <button type="submit" class="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all uppercase tracking-widest">Đăng ký</button>
                    <p class="text-center font-bold text-slate-400 text-sm">Đã có tài khoản? <a href="#" onclick="navigateTo('admin-login')" class="text-blue-600">Đăng nhập</a></p>
                </form>
            </div>
        </div>
    `;
}

// --- RENDER CHECKOUT & SUCCESS ---
function renderCheckoutView() {
    const total = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    return `
        <div class="max-w-4xl mx-auto py-12 fade-in">
            <h2 class="text-4xl font-black italic mb-12 uppercase tracking-tight">Thanh toán</h2>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <div class="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl space-y-8">
                    <h3 class="text-xl font-black uppercase tracking-widest text-slate-400">Thông tin nhận hàng</h3>
                    <form onsubmit="event.preventDefault(); handleCheckout(document.getElementById('c-name').value, document.getElementById('c-phone').value, document.getElementById('c-addr').value);" class="space-y-6">
                        <input required id="c-name" placeholder="Họ và tên" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">
                        <input required id="c-phone" placeholder="Số điện thoại" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold">
                        <textarea required id="c-addr" placeholder="Địa chỉ giao hàng" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold h-32"></textarea>
                        <button type="submit" class="w-full bg-blue-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-blue-700 shadow-xl tracking-widest uppercase">Hoàn tất đặt hàng</button>
                    </form>
                </div>
                <div class="bg-slate-900 text-white p-10 rounded-[2.5rem] space-y-8 shadow-2xl h-min">
                    <h3 class="text-xl font-black uppercase tracking-widest text-slate-400">Đơn hàng của bạn</h3>
                    <div class="space-y-4 max-h-60 overflow-y-auto custom-scrollbar pr-2">
                        ${state.cart.map(item => `
                            <div class="flex justify-between items-center bg-white/5 p-4 rounded-xl">
                                <div><p class="font-bold text-sm">${item.name}</p><p class="text-blue-400 text-xs font-black uppercase tracking-widest">x${item.quantity}</p></div>
                                <p class="font-black italic">${formatPrice(item.price * item.quantity)}</p>
                            </div>
                        `).join('')}
                    </div>
                    <div class="pt-8 border-t border-white/10 flex justify-between items-end">
                        <p class="font-bold uppercase text-xs tracking-widest text-slate-400">Tổng cộng</p>
                        <p class="text-4xl font-black italic text-blue-400 tracking-tighter">${formatPrice(total)}</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderOrderSuccess() {
    return `
        <div class="text-center py-32 space-y-8 fade-in">
            <div class="w-32 h-32 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-2xl shadow-green-100 mb-12">
                <i data-lucide="check-circle-2" size="64"></i>
            </div>
            <h2 class="text-6xl font-black italic tracking-tighter uppercase">Đặt hàng thành công!</h2>
            <p class="text-slate-500 text-xl font-medium max-w-xl mx-auto leading-relaxed">Cảm ơn bạn đã tin tưởng PhoneStore. Nhân viên khách hàng sẽ gọi điện xác nhận trong 15 phút tới.</p>
            <div class="flex gap-4 justify-center">
                <button onclick="navigateTo('home')" class="bg-slate-900 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-600 transition-all uppercase tracking-widest">Tiếp tục mua sắm</button>
                ${state.currentUser ? `<button onclick="navigateTo('my-orders')" class="bg-blue-50 text-blue-600 px-10 py-5 rounded-2xl font-black text-lg hover:bg-blue-100 transition-all uppercase tracking-widest">Xem đơn hàng</button>` : ''}
            </div>
        </div>
    `;
}

function renderMyOrders() {
    if (!state.currentUser) {
        navigateTo('home');
        return '';
    }

    const myOrders = state.orders.filter(o => o.userEmail === state.currentUser.email || o.customerPhone === state.currentUser.phone);

    if (myOrders.length === 0) {
        return `
            <div class="text-center py-20 space-y-8 fade-in">
                <div class="w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300 mb-8">
                    <i data-lucide="package" size="48"></i>
                </div>
                <h2 class="text-4xl font-black uppercase italic tracking-tighter">Bạn chưa có đơn hàng nào</h2>
                <button onclick="navigateTo('home')" class="bg-blue-600 text-white px-12 py-5 rounded-2xl font-black text-lg hover:shadow-2xl transition-all uppercase tracking-widest">Mua sắm ngay</button>
            </div>
        `;
    }

    return `
        <div class="max-w-5xl mx-auto space-y-12 fade-in">
            <h2 class="text-4xl font-black italic text-slate-900 uppercase tracking-tight">Đơn hàng của tôi</h2>
            <div class="space-y-8">
                ${myOrders.sort((a, b) => b.createdAt - a.createdAt).map(order => `
                    <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
                        <div class="flex flex-col md:flex-row justify-between gap-4 border-b border-slate-50 pb-6">
                            <div class="space-y-1">
                                <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Mã đơn hàng</p>
                                <p class="font-black text-slate-900">${order.id}</p>
                            </div>
                            <div class="space-y-1">
                                <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Ngày đặt</p>
                                <p class="font-bold text-slate-600">${new Date(order.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div class="space-y-1">
                                <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Trạng thái</p>
                                <span class="px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest 
                                    ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 
                                      order.status === 'delivered' ? 'bg-green-100 text-green-700' : 
                                      'bg-blue-100 text-blue-700'}">
                                    ${order.status === 'pending' ? 'Chờ xác nhận' : 
                                      order.status === 'delivered' ? 'Đã giao' : 'Đang xử lý'}
                                </span>
                            </div>
                        </div>

                        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div class="space-y-4">
                                <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">Sản phẩm đã mua</p>
                                <div class="space-y-4">
                                    ${order.items.map(item => `
                                        <div class="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                            <img src="${item.image}" class="w-12 h-12 rounded-lg object-cover">
                                            <div class="flex-grow">
                                                <p class="font-black text-xs text-slate-900 uppercase">${item.name}</p>
                                                <p class="text-[10px] font-bold text-slate-500 tracking-widest">${formatPrice(item.price)} x ${item.quantity}</p>
                                            </div>
                                        </div>
                                    `).join('')}
                                </div>
                            </div>
                            <div class="bg-slate-50 p-8 rounded-3xl space-y-6 flex flex-col justify-center">
                                <div class="flex justify-between items-center">
                                    <span class="text-xs font-black uppercase tracking-widest text-slate-400">Người nhận:</span>
                                    <span class="font-bold text-slate-900">${order.customerName}</span>
                                </div>
                                <div class="flex justify-between items-center border-t border-slate-200 pt-4">
                                    <span class="text-xs font-black uppercase tracking-widest text-slate-400">Tổng thanh toán:</span>
                                    <span class="text-2xl font-black italic text-blue-600">${formatPrice(order.total)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// --- RENDER ADMIN PANEL ---
function renderAdminPanel() {
    if (state.currentUser?.role !== 'admin') {
        navigateTo('home');
        return '';
    }

    return `
        <div class="space-y-10 fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-slate-900 p-8 rounded-[2.5rem] shadow-2xl text-white">
                <div class="space-y-2">
                    <h2 class="text-4xl font-black italic tracking-tighter uppercase">Khu vực quản trị</h2>
                    <p class="text-slate-400 text-sm font-bold uppercase tracking-widest">Hệ thống quản lý PhoneStore v1.0</p>
                </div>
                <div class="flex p-2 bg-white/5 rounded-2xl backdrop-blur-md overflow-x-auto">
                    ${['products', 'categories', 'orders', 'users', 'contacts'].map(tab => `
                        <button onclick="state.adminTab='${tab}'; render();" class="px-8 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all whitespace-nowrap ${state.adminTab === tab ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'text-slate-400 hover:text-white'}">
                            ${tab === 'products' ? 'Sản phẩm' : tab === 'categories' ? 'Danh mục' : tab === 'orders' ? 'Đơn hàng' : tab === 'users' ? 'Người dùng' : 'Liên hệ'}
                        </button>
                    `).join('')}
                </div>
            </div>

            ${renderAdminContent()}
        </div>
    `;
}

function renderAdminContent() {
    switch (state.adminTab) {
        case 'products': return renderAdminProducts();
        case 'categories': return renderAdminCategories();
        case 'orders': return renderAdminOrders();
        case 'users': return renderAdminUsers();
        case 'contacts': return renderAdminContacts();
        default: return '';
    }
}

function renderAdminUsers() {
    return `
        <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden fade-in">
            <div class="overflow-x-auto">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tên người dùng</th>
                            <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Email / Tài khoản</th>
                            <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Vai trò</th>
                            <th class="px-8 py-6 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${state.users.map(u => `
                            <tr>
                                <td class="px-8 py-6">
                                    <div class="flex items-center gap-3">
                                        <div class="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 font-bold uppercase">${u.name[0]}</div>
                                        <span class="font-black text-slate-900">${u.name}</span>
                                    </div>
                                </td>
                                <td class="px-8 py-6 font-bold text-slate-500 text-sm italic">${u.email}</td>
                                <td class="px-8 py-6">
                                    <span class="px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}">
                                        ${u.role === 'admin' ? 'Quản trị viên' : 'Khách hàng'}
                                    </span>
                                </td>
                                <td class="px-8 py-6 text-right">
                                    ${u.id !== 'admin' ? `
                                        <button onclick="adminDeleteUser('${u.id}')" class="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                            <i data-lucide="user-minus" size="18"></i>
                                        </button>
                                    ` : '<span class="text-[10px] font-black text-slate-300 uppercase tracking-widest pr-3">Mặc định</span>'}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function adminDeleteUser(userId) {
    if (confirm('Bạn có chắc muốn xóa người dùng này?')) {
        state.users = state.users.filter(u => u.id !== userId);
        saveState();
        showToast('Đã xóa người dùng');
        render();
    }
}

function renderAdminCategories() {
    return `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-10 fade-in">
            <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 h-fit">
                <h3 class="text-xl font-black uppercase tracking-tight italic">Thêm danh mục</h3>
                <div class="space-y-4">
                    <input id="new-cat-name" placeholder="Tên danh mục (Hãng)..." class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-blue-500">
                    <button onclick="adminAddCategory()" class="w-full bg-slate-900 text-white py-4 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all">Thêm mới</button>
                </div>
            </div>

            <div class="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <table class="w-full text-left">
                    <thead class="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tên danh mục</th>
                            <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Sản phẩm</th>
                            <th class="px-8 py-6 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">Thao tác</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        ${state.categories.map(cat => `
                            <tr>
                                <td class="px-8 py-6 font-black text-slate-900">${cat}</td>
                                <td class="px-8 py-6">
                                    <span class="text-slate-400 font-bold text-xs">${state.products.filter(p => p.brand === cat).length} sản phẩm</span>
                                </td>
                                <td class="px-8 py-6 text-right">
                                    <button onclick="adminDeleteCategory('${cat}')" class="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                                        <i data-lucide="trash-2" size="18"></i>
                                    </button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function adminAddCategory() {
    const name = document.getElementById('new-cat-name').value.trim();
    if (!name) return;
    if (state.categories.includes(name)) {
        showToast('Danh mục đã tồn tại!');
        return;
    }
    state.categories.push(name);
    saveState();
    showToast('Đã thêm danh mục: ' + name);
    render();
}

function adminDeleteCategory(name) {
    if (confirm(`Bạn có chắc muốn xóa danh mục "${name}"? Các sản phẩm thuộc danh mục này sẽ giữ nguyên thông tin hãng nhưng danh mục sẽ biến mất khỏi bộ lọc.`)) {
        state.categories = state.categories.filter(c => c !== name);
        saveState();
        showToast('Đã xóa danh mục');
        render();
    }
}

function renderAdminProducts() {
    return `
        <div class="space-y-10 fade-in">
            <!-- Add Product Form -->
            <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-8">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white"><i data-lucide="plus"></i></div>
                    <h3 class="text-2xl font-black italic uppercase tracking-tight">Thêm sản phẩm mới</h3>
                </div>
                
                <form onsubmit="event.preventDefault(); adminHandleAddProduct();" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div class="space-y-2">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Tên sản phẩm</label>
                        <input required id="p-name" placeholder="Ví dụ: iPhone 16 Pro" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="space-y-2">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Hãng sản xuất</label>
                        <select id="p-brand" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-blue-500">
                            ${state.categories.map(cat => `<option value="${cat}">${cat}</option>`).join('')}
                        </select>
                    </div>
                    <div class="space-y-2">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Giá (VND)</label>
                        <input required id="p-price" type="number" placeholder="Ví dụ: 30000000" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="space-y-2">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Hình ảnh (Từ máy)</label>
                        <div class="relative">
                            <input required id="p-image" type="file" accept="image/*" class="hidden" onchange="document.getElementById('file-name').textContent = this.files[0] ? this.files[0].name : 'Chưa chọn file'">
                            <label for="p-image" class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors">
                                <span id="file-name" class="text-xs font-bold text-slate-500 truncate">Chọn ảnh...</span>
                                <i data-lucide="image" size="18" class="text-slate-400"></i>
                            </label>
                        </div>
                    </div>
                    <div class="md:col-span-2 lg:col-span-3 space-y-2">
                        <label class="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Mô tả chi tiết</label>
                        <textarea required id="p-desc" placeholder="Nhập thông số kỹ thuật, đặc điểm nổi bật..." class="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-bold focus:ring-2 focus:ring-blue-500 h-20 resize-none"></textarea>
                    </div>
                    <div class="flex items-end">
                        <button type="submit" class="w-full bg-slate-900 text-white py-5 rounded-2xl font-black uppercase tracking-widest hover:bg-blue-600 transition-all shadow-xl active:scale-95">Lưu sản phẩm</button>
                    </div>
                </form>
            </div>

            <!-- Product List Table -->
            <div class="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left">
                        <thead class="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Sản phẩm</th>
                                <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Hãng</th>
                                <th class="px-8 py-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Giá</th>
                                <th class="px-8 py-6 text-right text-[10px] font-black uppercase text-slate-400 tracking-widest">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody class="divide-y divide-slate-100">
                            ${state.products.map(p => `
                                <tr class="hover:bg-slate-50/50 transition-colors">
                                    <td class="px-8 py-6">
                                        <div class="flex items-center gap-4">
                                            <img src="${p.image}" class="w-12 h-12 rounded-xl object-cover bg-slate-100">
                                            <span class="font-black text-slate-900">${p.name}</span>
                                        </div>
                                    </td>
                                    <td class="px-8 py-6"><span class="px-3 py-1 bg-slate-100 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-500">${p.brand}</span></td>
                                    <td class="px-8 py-6 font-black italic text-blue-600">${formatPrice(p.price)}</td>
                                    <td class="px-8 py-6 text-right">
                                        <button onclick="adminDeleteProduct('${p.id}')" class="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><i data-lucide="trash-2" size="18"></i></button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;
}

function adminHandleAddProduct() {
    const name = document.getElementById('p-name').value;
    const brand = document.getElementById('p-brand').value;
    const price = parseInt(document.getElementById('p-price').value);
    const desc = document.getElementById('p-desc').value;
    const imageFile = document.getElementById('p-image').files[0];

    if (!imageFile) {
        showToast('Vui lòng chọn ảnh!');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        const imageData = e.target.result; // Chuỗi Base64
        
        const newProduct = {
            id: Date.now().toString(),
            name,
            brand,
            price,
            description: desc,
            image: imageData,
            rating: 5.0,
            reviews: 0
        };

        state.products.unshift(newProduct);
        saveState();
        showToast('Đã thêm sản phẩm mới!');
        render();
    };
    reader.readAsDataURL(imageFile);
}

function renderAdminOrders() {
    return `
        <div class="grid grid-cols-1 gap-6 fade-in">
            ${state.orders.map(order => `
                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between gap-8 hover:shadow-xl transition-all">
                    <div class="space-y-4 flex-grow">
                        <div class="flex items-center gap-4">
                            <span class="text-xs font-black uppercase tracking-[0.2em] text-slate-400">${order.id}</span>
                            <span class="px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}">${order.status === 'pending' ? 'Chờ xử lý' : 'Đã giao'}</span>
                        </div>
                        <h4 class="text-2xl font-black italic tracking-tighter uppercase">${order.customerName} - ${order.customerPhone}</h4>
                        <p class="text-slate-400 text-sm font-medium"><i data-lucide="map-pin" size="14" class="inline mb-1 mr-1"></i> ${order.customerAddress}</p>
                        <div class="flex gap-2 max-w-md overflow-x-auto pb-2 custom-scrollbar">
                            ${order.items.map(item => `<div class="shrink-0 text-[10px] font-black bg-slate-50 border border-slate-100 px-3 py-1 rounded-full uppercase tracking-widest">${item.name} (x${item.quantity})</div>`).join('')}
                        </div>
                    </div>
                    <div class="flex flex-col justify-between items-end gap-4 min-w-[200px]">
                        <div class="text-right">
                            <p class="text-[10px] font-black uppercase tracking-widest text-slate-400">TỔNG TIỀN</p>
                            <p class="text-3xl font-black italic text-blue-600 tracking-tighter">${formatPrice(order.total)}</p>
                        </div>
                        <div class="flex gap-2">
                             ${order.status === 'pending' ? `<button onclick="adminUpdateOrderStatus('${order.id}', 'delivered')" class="px-6 py-3 bg-green-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-green-600 shadow-lg shadow-green-100 transition-all">Gửi hàng</button>` : ''}
                             <button onclick="adminDeleteOrder('${order.id}')" class="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><i data-lucide="trash-2" size="20"></i></button>
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderAdminContacts() {
    return `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 fade-in">
            ${state.contacts.map(c => `
                <div class="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 hover:shadow-xl transition-all">
                    <div class="flex justify-between items-center text-[10px] font-black uppercase tracking-widest">
                        <span class="text-slate-400">${new Date(c.createdAt).toLocaleDateString()}</span>
                        <span class="${c.status === 'replied' ? 'text-green-500' : 'text-yellow-500'}">${c.status === 'replied' ? 'Đã phản hồi' : 'Chờ phản hồi'}</span>
                    </div>
                    <div>
                        <h4 class="font-black text-slate-900 uppercase tracking-tight">${c.name}</h4>
                        <p class="text-xs font-bold text-blue-600 tracking-widest mt-1 uppercase">${c.email}</p>
                    </div>
                    <p class="text-slate-500 text-sm leading-relaxed p-4 bg-slate-50 rounded-2xl italic font-medium">"${c.message}"</p>
                    ${c.status === 'pending' ? `
                        <div class="space-y-4 pt-2">
                            <textarea id="reply-${c.id}" placeholder="Nhập nội dung phản hồi..." class="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-blue-500 h-24 font-medium"></textarea>
                            <button onclick="adminReplyContact('${c.id}', document.getElementById('reply-${c.id}').value)" class="w-full py-4 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-blue-600 transition-all">Gửi phản hồi</button>
                        </div>
                    ` : `
                        <div class="bg-green-50 p-4 rounded-2xl border border-green-100 space-y-2">
                            <p class="text-[10px] font-black text-green-700 uppercase tracking-[0.2em]">Đã trả lời:</p>
                            <p class="text-xs font-bold text-green-900 italic">"${c.reply}"</p>
                        </div>
                    `}
                </div>
            `).join('')}
        </div>
    `;
}

// --- KHỞI CHẠY ---
document.addEventListener('DOMContentLoaded', () => {
    // Lắng nghe sự kiện tìm kiếm toàn cầu
    const searchInput = document.getElementById('global-search');
    searchInput.addEventListener('input', (e) => {
        state.searchTerm = e.target.value;
        if (state.currentView !== 'home') navigateTo('home');
        else render();
    });

    render();
});
