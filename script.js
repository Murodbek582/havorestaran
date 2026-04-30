const categories = [
    { id: 'all', name: 'Barcha Taomlar', icon: 'fa-utensils' },
    { id: 'Issiq Taomlar', name: 'Issiq Taomlar', icon: 'fa-fire' },
    { id: 'Salatlar', name: 'Salatlar', icon: 'fa-carrot' },
    { id: 'Ichimliklar', name: 'Ichimliklar', icon: 'fa-glass-water' },
    { id: 'Shirinliklar', name: 'Shirinliklar', icon: 'fa-ice-cream' },
    { id: 'checkout', name: 'Mijozlar To\'lovi', icon: 'fa-file-invoice-dollar' }
];

let menuItems = [];

if (!localStorage.getItem('restaurantMenu')) {
    const defaultMenu = [
        { id: 1, category: 'hot', name: 'Osh (To\'y oshi)', price: 45000, img: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=300&q=80' },
        { id: 2, category: 'hot', name: 'Qozon Kabob', price: 65000, img: 'https://images.unsplash.com/photo-1628294895950-9ec801d0172e?auto=format&fit=crop&w=300&q=80' },
        { id: 3, category: 'hot', name: 'Mol Go\'shtidan Steyk', price: 120000, img: 'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=300&q=80' },
        { id: 4, category: 'hot', name: 'Shashlik (Qiyma)', price: 20000, img: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=300&q=80' },
        { id: 5, category: 'salads', name: 'Achchiq-Chuchuk', price: 15000, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=300&q=80' },
        { id: 6, category: 'salads', name: 'Smetanali Bodring', price: 18000, img: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=300&q=80' },
        { id: 7, category: 'salads', name: 'Sezar Salati', price: 45000, img: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=300&q=80' },
        { id: 8, category: 'drinks', name: 'Qora Choy (Choynak)', price: 10000, img: 'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=300&q=80' },
        { id: 9, category: 'drinks', name: 'Ko\'k Choy (Choynak)', price: 10000, img: 'https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?auto=format&fit=crop&w=300&q=80' },
        { id: 10, category: 'drinks', name: 'Coca-Cola 1L', price: 15000, img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=300&q=80' },
        { id: 11, category: 'drinks', name: 'Tabiiy Sharbat (Olma)', price: 25000, img: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=300&q=80' },
        { id: 12, category: 'desserts', name: 'Shokoladli Tort', price: 35000, img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=300&q=80' },
        { id: 13, category: 'desserts', name: 'Muzqaymoq (Assorti)', price: 20000, img: 'https://images.unsplash.com/photo-1563805042-7684c8a9e9cb?auto=format&fit=crop&w=300&q=80' }
    ];
    // Map internal categories mapped previously in script to human-readable names for global consistency
    const mappedMenu = defaultMenu.map(p => {
        let cat = p.category;
        if(cat === 'hot') cat = 'Issiq Taomlar';
        if(cat === 'salads') cat = 'Salatlar';
        if(cat === 'drinks') cat = 'Ichimliklar';
        if(cat === 'desserts') cat = 'Shirinliklar';
        return { ...p, category: cat };
    });
    localStorage.setItem('restaurantMenu', JSON.stringify(mappedMenu));
}

menuItems = JSON.parse(localStorage.getItem('restaurantMenu')) || [];

// State
let cart = [];
let currentCategory = 'all';
let currentTable = null;

// DOM Elements
const categoryList = document.getElementById('categoryList');
const productsGrid = document.getElementById('productsGrid');
const currentCategoryTitle = document.getElementById('currentCategoryTitle');
const searchInput = document.getElementById('searchInput');

const orderItemsContainer = document.getElementById('orderItems');
const totalPriceEl = document.getElementById('totalPrice');
const serviceFeeEl = document.getElementById('serviceFee');
const sendOrderBtn = document.getElementById('sendOrderBtn');
const clearOrderBtn = document.getElementById('clearOrderBtn');

const tablesGrid = document.getElementById('tablesGrid');
const tableBtn = document.getElementById('tableBtn');
const orderTableNumber = document.getElementById('orderTableNumber');
const tablesModal = document.getElementById('tablesModal');
const closeTablesModal = document.getElementById('closeTablesModal');
const overlay = document.getElementById('overlay');

// Mobile Cart
const mobileCartBtn = document.getElementById('mobileCartBtn');
const orderPanel = document.getElementById('orderPanel');
const closeCartBtn = document.getElementById('closeCartBtn');
const cartBadge = document.getElementById('cartBadge');
const closedOverlay = document.getElementById('closedOverlay');

function checkShopStatus() {
    if (localStorage.getItem('isClosed') === 'true') {
        closedOverlay.style.display = 'flex';
    } else {
        closedOverlay.style.display = 'none';
    }
}


// Initialize
function init() {
    checkShopStatus();
    renderCategories();
    renderProducts();
    renderTables();
    setupEventListeners();
}

// Format Currency
function formatMoney(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

// Render Categories Sidebar
function renderCategories() {
    categoryList.innerHTML = '';
    categories.forEach(cat => {
        const li = document.createElement('li');
        if(cat.id === currentCategory) li.classList.add('active');
        li.innerHTML = `<i class="fas ${cat.icon}"></i> <span>${cat.name}</span>`;
        li.addEventListener('click', () => {
            document.querySelectorAll('.categories li').forEach(el => el.classList.remove('active'));
            li.classList.add('active');
            currentCategory = cat.id;
            currentCategoryTitle.textContent = cat.name;
            searchInput.value = '';
            renderProducts();
        });
        categoryList.appendChild(li);
    });
}

// Render Products Grid
function renderProducts(searchQuery = '') {
    productsGrid.innerHTML = '';
    
    // Custom render for Checkout category
    if (currentCategory === 'checkout') {
        const activeOrders = JSON.parse(localStorage.getItem('activeOrders')) || [];
        
        if (activeOrders.length === 0) {
            productsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #999; margin-top: 40px;">Faol buyurtmalar yo'q.</p>`;
            return;
        }

        activeOrders.forEach(order => {
            const div = document.createElement('div');
            div.className = 'product-card checkout-card';
            div.style.padding = '15px';
            div.style.display = 'flex';
            div.style.flexDirection = 'column';
            div.style.gap = '10px';
            div.style.cursor = 'default';

            let itemsHtml = '<ul style="list-style:none; padding:0; margin:0; font-size:0.9rem; color:#555;">';
            order.items.forEach(item => {
                itemsHtml += `<li>${item.quantity}x ${item.name}</li>`;
            });
            itemsHtml += '</ul>';

            div.innerHTML = `
                <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #eee; padding-bottom:10px;">
                    <strong style="color:var(--primary-color)">Stol ${order.table}</strong>
                    <span style="font-size:0.8rem; color:#999">${order.time}</span>
                </div>
                ${itemsHtml}
                <div style="margin-top:auto; padding-top:10px; border-top:1px dashed #eee;">
                    <div style="font-weight:bold; margin-bottom:10px;">Jami: ${formatMoney(order.total)}</div>
                    <button class="btn-primary w-100" style="padding:10px; background:#00b894; color:#fff; border:none; border-radius:6px; cursor:pointer;" onclick="waiterAcceptPayment(${order.id})">
                        To'lovni Qabul Qilish
                    </button>
                </div>
            `;
            productsGrid.appendChild(div);
        });
        return;
    }
    
    let filteredProducts = menuItems;
    
    if (currentCategory !== 'all') {
        filteredProducts = filteredProducts.filter(p => p.category === currentCategory);
    }
    
    if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        filteredProducts = filteredProducts.filter(p => p.name.toLowerCase().includes(query));
    }

    if (filteredProducts.length === 0) {
        productsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #999; margin-top: 40px;">Taom topilmadi.</p>`;
        return;
    }

    filteredProducts.forEach(product => {
        const div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `
            <img src="${product.img}" alt="${product.name}" class="prod-img">
            <div class="prod-info">
                <h4>${product.name}</h4>
                <div class="price">${formatMoney(product.price)}</div>
            </div>
        `;
        div.addEventListener('click', () => addToCart(product));
        productsGrid.appendChild(div);
    });
}

window.waiterAcceptPayment = function(orderId) {
    if(confirm("Mijozdan to'lov qabul qilindimi?")) {
        let orders = JSON.parse(localStorage.getItem('activeOrders')) || [];
        const index = orders.findIndex(o => o.id === orderId);
        if(index !== -1) {
            const completedOrder = orders[index];
            orders.splice(index, 1);
            
            // Add to completed history
            let completedOrders = JSON.parse(localStorage.getItem('completedOrders')) || [];
            completedOrder.completedTime = new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'});
            completedOrders.unshift(completedOrder);
            localStorage.setItem('completedOrders', JSON.stringify(completedOrders));
            
            // Add to permanent history
            let allTimeOrders = JSON.parse(localStorage.getItem('allTimeOrders')) || [];
            completedOrder.fullDate = new Date().toLocaleDateString('uz-UZ') + ' ' + completedOrder.completedTime;
            allTimeOrders.unshift(completedOrder);
            localStorage.setItem('allTimeOrders', JSON.stringify(allTimeOrders));
            
            // Update active orders
            localStorage.setItem('activeOrders', JSON.stringify(orders));
            
            // Re-render
            renderProducts();
            
            // Sync with Admin
            localStorage.setItem('refreshOrders', Date.now());
            
            showToast("To'lov muvaffaqiyatli qabul qilindi!");
        }
    }
};

// Render 20 Tables in Modal
function renderTables() {
    tablesGrid.innerHTML = '';
    for (let i = 1; i <= 20; i++) {
        const slot = document.createElement('div');
        slot.className = 'table-slot';
        // Random occupied tables for simulation
        if(i === 3 || i === 7 || i === 12) slot.classList.add('occupied');
        
        slot.textContent = i;
        slot.addEventListener('click', () => {
            currentTable = i;
            // update UI
            tableBtn.innerHTML = `<span>Stol ${i}</span><i class="fas fa-chevron-down"></i>`;
            orderTableNumber.textContent = `Stol: ${i}`;
            toggleModal(false);
            
            // In a real app we might load existing cart for this table here.
            // For now, if we switch table, let's just clear the cart to simulate a new order.
            cart = [];
            updateCartUI();
        });
        tablesGrid.appendChild(slot);
    }
}

// Cart Mechanics
function addToCart(product) {
    if (!currentTable) {
        alert("Iltimos, avval stolni tanlang!");
        toggleModal(true);
        return;
    }
    
    const existingItem = cart.find(item => item.id === product.id);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
    
    // Auto open cart on mobile when item added
    if(window.innerWidth <= 768) {
        orderPanel.classList.add('open');
        overlay.classList.add('show');
    }
}

function updateQuantity(id, delta) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            cart = cart.filter(cartItem => cartItem.id !== id);
        }
        updateCartUI();
    }
}

function updateCartUI() {
    if (cart.length === 0) {
        orderItemsContainer.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-utensils"></i>
                <p>Buyurtma bo'sh</p>
            </div>
        `;
        totalPriceEl.textContent = "0 so'm";
        serviceFeeEl.textContent = "0 so'm";
        sendOrderBtn.disabled = true;
        cartBadge.textContent = '0';
        cartBadge.style.display = 'none';
        return;
    }

    orderItemsContainer.innerHTML = '';
    let subtotal = 0;
    let totalItems = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
        totalItems += item.quantity;
        
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <div class="item-details">
                <h5>${item.name}</h5>
                <span class="item-price">${formatMoney(item.price)}</span>
            </div>
            <div class="item-actions">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="item-qty">${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
            </div>
        `;
        orderItemsContainer.appendChild(div);
    });

    const serviceFee = subtotal * 0.10; // 10% xizmat haqi
    const total = subtotal + serviceFee;

    serviceFeeEl.textContent = formatMoney(serviceFee);
    totalPriceEl.textContent = formatMoney(total);
    sendOrderBtn.disabled = false;
    
    // Badges update
    cartBadge.textContent = totalItems;
    cartBadge.style.display = totalItems > 0 ? 'flex' : 'none';
}

// Modal Toggle
function toggleModal(show) {
    if (show) {
        tablesModal.classList.add('show');
        overlay.classList.add('show');
    } else {
        tablesModal.classList.remove('show');
        overlay.classList.remove('show');
    }
}

// Setup Listeners
function setupEventListeners() {
    // Search
    searchInput.addEventListener('input', (e) => {
        renderProducts(e.target.value);
    });

    // Tables Modal
    tableBtn.addEventListener('click', () => toggleModal(true));
    closeTablesModal.addEventListener('click', () => toggleModal(false));
    
    // Mobile Cart toggle
    mobileCartBtn.addEventListener('click', () => {
        orderPanel.classList.add('open');
        overlay.classList.add('show');
    });
    
    closeCartBtn.addEventListener('click', () => {
        orderPanel.classList.remove('open');
        overlay.classList.remove('show');
    });

    // Close overlays when background is clicked
    overlay.addEventListener('click', () => {
        toggleModal(false);
        orderPanel.classList.remove('open');
    });

    // Clear order
    clearOrderBtn.addEventListener('click', () => {
        if(confirm("Buyurtmani bekor qilmoqchimisiz?")) {
            cart = [];
            updateCartUI();
        }
    });

    // Finish Work
    const finishWorkBtn = document.getElementById('finishWorkBtn');
    if (finishWorkBtn) {
        finishWorkBtn.addEventListener('click', () => {
            if(confirm("Bugun uchun ishni yakunlamoqchimisiz?")) {
                localStorage.setItem('isClosed', 'true');
                checkShopStatus();
                // Send notification to admin if needed (optional)
            }
        });
    }

    // Send order
    sendOrderBtn.addEventListener('click', () => {
        if (!currentTable) {
            alert("Iltimos stolni tanlang!");
            toggleModal(true);
            return;
        }
        
        sendOrderBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Yuborilmoqda...';
        
        setTimeout(() => {
            const tableNumber = currentTable; // Save the table number locally
            
            // Build the real order object
            const newOrder = {
                id: Date.now(),
                table: tableNumber,
                items: [...cart],
                status: 'new', // new, cooking, ready
                time: new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'}),
                total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
            };

            // Save to localStorage
            let orders = JSON.parse(localStorage.getItem('activeOrders')) || [];
            orders.push(newOrder);
            localStorage.setItem('activeOrders', JSON.stringify(orders));
            
            // Notify Admin Panel to refresh
            localStorage.setItem('refreshOrders', Date.now());

            showToast(`${tableNumber}-stol buyurtmasi oshxonaga jo'natildi!`);

            cart = [];
            currentTable = null;
            tableBtn.innerHTML = `<span>Stol tanlanmagan</span><i class="fas fa-chevron-down"></i>`;
            orderTableNumber.textContent = `Stol: ---`;
            
            updateCartUI();
            sendOrderBtn.innerHTML = 'Oshxonaga Jo\'natish <i class="fas fa-paper-plane"></i>';
            if(window.innerWidth <= 768) {
               orderPanel.classList.remove('open');
               overlay.classList.remove('show');
            }
        }, 1500);
    });
}

// Window listener for Admin panel marking food as ready or clearing stats
window.addEventListener('storage', function(e) {
    if (e.key === 'foodReadyNotification') {
        if(e.newValue) {
            const data = JSON.parse(e.newValue);
            showToast(`🔔 Diqqat: Taom tayyor bo'ldi, stoli ${data.table}!`);
            try {
                const audio = new Audio('https://www.soundjay.com/buttons/sounds/button-30.mp3');
                audio.play();
            } catch(e) {}
        }
    }
    if (e.key === 'refreshOrders') {
        if (currentCategory === 'checkout') {
            renderProducts();
        }
    }
    if (e.key === 'isClosed') {
        checkShopStatus();
    }
});

function showToast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-check-circle" style="color: #00b894;"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    // Toast clears automatically via CSS animation, but we remove the node after 2.8s
    setTimeout(() => {
        toast.remove();
    }, 2800);
}

// Start
init();

// Make function global for onclick html attribute mapping
window.updateQuantity = updateQuantity;
