// Authentication Check
if (sessionStorage.getItem('isAdminLoggedIn') !== 'true') {
    window.location.href = 'login.html';
}

document.addEventListener('DOMContentLoaded', () => {
    
    // Tab Switching Logic
    const menuItems = document.querySelectorAll('.admin-menu li');
    const tabPanes = document.querySelectorAll('.tab-pane');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active classes
            menuItems.forEach(el => el.classList.remove('active'));
            tabPanes.forEach(el => el.classList.remove('active'));

            // Add active class to clicked tab
            item.classList.add('active');
            const targetTab = item.getAttribute('data-tab');
            document.getElementById(targetTab).classList.add('active');
        });
    });

    // Clock
    const clockElement = document.getElementById('clock');
    setInterval(() => {
        const now = new Date();
        clockElement.textContent = now.toLocaleTimeString('uz-UZ');
    }, 1000);

    // Initial Data Setup in LocalStorage
    if (!localStorage.getItem('restaurantMenu')) {
        const initialMenu = [
            { id: 1, category: 'Issiq Taomlar', name: 'Osh (To\'y oshi)', price: 45000, img: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=100&q=80' },
            { id: 2, category: 'Issiq Taomlar', name: 'Qozon Kabob', price: 65000, img: 'https://images.unsplash.com/photo-1628294895950-9ec801d0172e?auto=format&fit=crop&w=100&q=80' },
            { id: 5, category: 'Salatlar', name: 'Achchiq-Chuchuk', price: 15000, img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=100&q=80' },
            { id: 10, category: 'Ichimliklar', name: 'Coca-Cola 1L', price: 15000, img: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=100&q=80' }
        ];
        localStorage.setItem('restaurantMenu', JSON.stringify(initialMenu));
    }

    const adminProductTable = document.getElementById('adminProductTable');
    
    // Globally accessible render to sync changes
    window.renderAdminProducts = function() {
        const products = JSON.parse(localStorage.getItem('restaurantMenu')) || [];
        adminProductTable.innerHTML = '';
        products.forEach(prod => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${prod.img}" class="admin-prod-img" alt="${prod.name}" onerror="this.src='https://via.placeholder.com/50'"></td>
                <td><strong>${prod.name}</strong></td>
                <td>${prod.category}</td>
                <td>${prod.price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so'm</td>
                <td>
                    <button class="btn-sm btn-primary border-btn" onclick="openEditModal(${prod.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn-sm btn-danger" onclick="deleteProduct(${prod.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            adminProductTable.appendChild(tr);
        });
    }

    if(adminProductTable) {
        window.renderAdminProducts();
    }

    // Modal Elements
    const overlay = document.getElementById('productModalOverlay');
    const modal = document.getElementById('productModal');
    const closeBtn = document.getElementById('closeModalBtn');
    const productForm = document.getElementById('productForm');
    const addDishBtn = document.getElementById('addDishBtn');

    function toggleModal(show) {
        if(show) {
            overlay.classList.add('show');
            modal.classList.add('show');
        } else {
            overlay.classList.remove('show');
            modal.classList.remove('show');
            productForm.reset();
            document.getElementById('productId').value = '';
            document.getElementById('productImgUrl').value = '';
            document.getElementById('imagePreview').style.display = 'none';
        }
    }

    if (addDishBtn) {
        addDishBtn.addEventListener('click', () => {
            document.getElementById('modalTitle').textContent = "Yangi taom qo'shish";
            toggleModal(true);
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => toggleModal(false));
        overlay.addEventListener('click', () => toggleModal(false));
    }

    // Handle File Selection
    const fileInput = document.getElementById('productImgFile');
    if (fileInput) {
        fileInput.addEventListener('change', function(e) {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(event) {
                    const base64String = event.target.result;
                    document.getElementById('productImgUrl').value = base64String;
                    const preview = document.getElementById('imagePreview');
                    preview.src = base64String;
                    preview.style.display = 'block';
                };
                reader.readAsDataURL(file);
            }
        });
    }

    if (productForm) {
        productForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const idInput = document.getElementById('productId').value;
            const name = document.getElementById('productName').value;
            const category = document.getElementById('productCategory').value;
            const price = parseInt(document.getElementById('productPrice').value);
            let img = document.getElementById('productImgUrl').value;
            
            // Default placeholder if no image was selected but required bypass is needed
            if(!img) img = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80';

            let products = JSON.parse(localStorage.getItem('restaurantMenu')) || [];

            if (idInput) {
                // Edit existing
                const index = products.findIndex(p => p.id === parseInt(idInput));
                if(index !== -1) {
                    products[index] = { id: parseInt(idInput), name, category, price, img };
                }
            } else {
                // Add new
                const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
                products.push({ id: newId, name, category, price, img });
            }

            try {
                localStorage.setItem('restaurantMenu', JSON.stringify(products));
                window.renderAdminProducts();
                toggleModal(false);
            } catch (err) {
                alert("Xatolik: Rasm hajmi juda katta bo'lishi mumkin (Brouzer xotirasi to'ldi). Kichikroq rasm tanlang.");
            }
        });
    }
    
    // Make edit function global
    window.openEditModal = function(id) {
        let products = JSON.parse(localStorage.getItem('restaurantMenu')) || [];
        const product = products.find(p => p.id === id);
        if(product) {
            document.getElementById('modalTitle').textContent = "Taomni tahrirlash";
            document.getElementById('productId').value = product.id;
            document.getElementById('productName').value = product.name;
            document.getElementById('productCategory').value = product.category;
            document.getElementById('productPrice').value = product.price;
            
            document.getElementById('productImgUrl').value = product.img;
            
            const preview = document.getElementById('imagePreview');
            if (product.img && product.img.trim() !== '') {
                preview.src = product.img;
                preview.style.display = 'block';
            } else {
                preview.style.display = 'none';
            }
            
            toggleModal(true);
        }
    };
});

// Global function for DELETE
function deleteProduct(id) {
    if(confirm("Haqiqatan ham bu taomni o'chirmoqchimisiz?")) {
        let products = JSON.parse(localStorage.getItem('restaurantMenu')) || [];
        products = products.filter(p => p.id !== id);
        localStorage.setItem('restaurantMenu', JSON.stringify(products));
        window.renderAdminProducts();
    }
}

// Function to show Toast in Admin
function showAdminToast(message) {
    let container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        container.className = 'toast-container';
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i class="fas fa-bell"></i> <span>${message}</span>`;
    container.appendChild(toast);
    
    // Play sound notification for admin
    try {
        const audio = new Audio('https://www.soundjay.com/buttons/sounds/button-10.mp3');
        audio.play();
    } catch(e) {}
    
    setTimeout(() => {
        toast.remove();
    }, 4800);
}

// Function to Format Currency in Admin
function formatMoneyAdmin(amount) {
    return amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " so'm";
}

// Render dynamic Kanban board
window.renderOrders = function() {
    const ordersKanban = document.getElementById('ordersKanban');
    if(!ordersKanban) return; // Only execute if on orders tab/page

    const newCol = document.getElementById('newOrdersContent');
    const cookingCol = document.getElementById('cookingOrdersContent');
    const readyCol = document.getElementById('readyOrdersContent');

    if(newCol) newCol.innerHTML = '';
    if(cookingCol) cookingCol.innerHTML = '';
    if(readyCol) readyCol.innerHTML = '';

    const orders = JSON.parse(localStorage.getItem('activeOrders')) || [];

    orders.forEach(order => {
        const card = document.createElement('div');
        card.className = 'order-card';
        
        let itemsHtml = '<ul>';
        order.items.forEach(item => {
            itemsHtml += `<li>${item.quantity}x ${item.name}</li>`;
        });
        itemsHtml += '</ul>';

        let actionHtml = '';
        let targetCol = null;

        if (order.status === 'new') {
            targetCol = newCol;
            actionHtml = `<button class="btn-sm btn-success w-100" onclick="changeOrderStatus(${order.id}, 'cooking')">Tayyorlashni boshlash</button>`;
        } else if (order.status === 'cooking') {
            targetCol = cookingCol;
            actionHtml = `<button class="btn-sm btn-primary w-100" onclick="changeOrderStatus(${order.id}, 'ready', ${order.table})">Tayyor bo'ldi</button>`;
        } else if (order.status === 'ready') {
            targetCol = readyCol;
            actionHtml = `
                <div class="order-total" style="font-weight:bold; margin: 10px 0;">Jami: ${formatMoneyAdmin(order.total)}</div>
                <button class="btn-sm btn-primary border-btn w-100" onclick="changeOrderStatus(${order.id}, 'completed')">To'lovni qabul qilish</button>
            `;
        }

        if(targetCol) {
            card.innerHTML = `
                <div class="order-head">
                    <span>Stol ${order.table}</span>
                    <span>${order.time}</span>
                </div>
                ${itemsHtml}
                ${actionHtml}
            `;
            targetCol.appendChild(card);
        }
    });
};

window.changeOrderStatus = function(orderId, newStatus, tableNumber = null) {
    let orders = JSON.parse(localStorage.getItem('activeOrders')) || [];
    const index = orders.findIndex(o => o.id === orderId);
    if(index !== -1) {
        if(newStatus === 'completed') {
            const completedOrder = orders[index];
            orders.splice(index, 1); // remove from active board
            
            // Add to completed history
            let completedOrders = JSON.parse(localStorage.getItem('completedOrders')) || [];
            // Track completion time
            completedOrder.completedTime = new Date().toLocaleTimeString('uz-UZ', {hour: '2-digit', minute:'2-digit'});
            completedOrders.unshift(completedOrder); // Add to top
            localStorage.setItem('completedOrders', JSON.stringify(completedOrders));
            
            // Add to global permanent history
            let allTimeOrders = JSON.parse(localStorage.getItem('allTimeOrders')) || [];
            completedOrder.fullDate = new Date().toLocaleDateString('uz-UZ') + ' ' + completedOrder.completedTime;
            allTimeOrders.unshift(completedOrder);
            localStorage.setItem('allTimeOrders', JSON.stringify(allTimeOrders));
            
        } else {
            orders[index].status = newStatus;
        }
        localStorage.setItem('activeOrders', JSON.stringify(orders));
        window.renderOrders();
        window.renderDashboard();
        window.renderFinance();

        if (newStatus === 'ready' && tableNumber) {
            // Notify Waiter via storage event
            localStorage.setItem('foodReadyNotification', JSON.stringify({ table: tableNumber, time: Date.now() }));
            showAdminToast(`Stol ${tableNumber} rasman "Tayyor" ro'yxatiga o'tdi.`);
        }
    }
};

window.renderDashboard = function() {
    const dashboardTab = document.getElementById('dashboard');
    if(!dashboardTab) return; // If on another tab entirely
    
    let activeOrders = JSON.parse(localStorage.getItem('activeOrders')) || [];
    let completedOrders = JSON.parse(localStorage.getItem('completedOrders')) || [];

    // Calculate revenue
    let totalRevenue = 0;
    completedOrders.forEach(o => totalRevenue += o.total);

    // Filter statuses
    let cookingCount = activeOrders.filter(o => o.status === 'cooking' || o.status === 'new').length;
    let tablesInUse = new Set([...activeOrders.map(o => o.table)]).size;

    // Update Elements
    const elRevenue = document.getElementById('statRevenue');
    const elCompleted = document.getElementById('statCompleted');
    const elTables = document.getElementById('statActiveTables');
    const elWaiting = document.getElementById('statWaitingOrders');

    if(elRevenue) elRevenue.textContent = formatMoneyAdmin(totalRevenue);
    if(elCompleted) elCompleted.textContent = completedOrders.length + " ta";
    if(elTables) elTables.textContent = tablesInUse + "/20";
    if(elWaiting) elWaiting.textContent = cookingCount + " ta";

    // Update recent tables (show up to 10 recent completed)
    const recentTable = document.getElementById('recentActionsTable');
    if(recentTable) {
        recentTable.innerHTML = '';
        completedOrders.slice(0, 10).forEach(o => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>Stol ${o.table}</td>
                <td>Afitsant</td>
                <td>${formatMoneyAdmin(o.total)}</td>
                <td>${o.completedTime}</td>
                <td><span class="badge badge-success">To'langan</span></td>
            `;
            recentTable.appendChild(tr);
        });
    }
};

window.renderFinance = function() {
    let allTimeOrders = JSON.parse(localStorage.getItem('allTimeOrders')) || [];
    
    // Calculate total revenue
    let totalRevenue = 0;
    allTimeOrders.forEach(o => totalRevenue += o.total);
    
    // Update Revenue Metric
    const elAllRevenue = document.getElementById('statTotalRevenueAllTime');
    if (elAllRevenue) {
        elAllRevenue.textContent = formatMoneyAdmin(totalRevenue);
    }
    
    // Update permanent table
    const ftTbody = document.getElementById('allTimeFinanceTable');
    if (ftTbody) {
        ftTbody.innerHTML = '';
        allTimeOrders.forEach(o => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${o.fullDate}</td>
                <td>Stol ${o.table}</td>
                <td style="font-weight:bold;">${formatMoneyAdmin(o.total)}</td>
            `;
            ftTbody.appendChild(tr);
        });
    }
};

window.clearStats = function() {
    if(confirm("Barcha arxiv va faol buyurtmalarni (statistikani) tozalashni tasdiqlaysizmi? Buni orqaga qaytarib bo'lmaydi!")) {
        localStorage.removeItem('activeOrders');
        localStorage.removeItem('completedOrders');
        localStorage.removeItem('isClosed');
        
        window.renderOrders();
        window.renderDashboard();
        
        // Notify Waiter side as well
        localStorage.setItem('refreshOrders', Date.now());
        localStorage.setItem('isClosed', 'false');
        
        showAdminToast("Tizim tozalandi va yangilandi!");
    }
};

// Initial render
window.renderOrders();
window.renderDashboard();
window.renderFinance();

// Listen for notifications from the Waiter POS
window.addEventListener('storage', function(e) {
    if (e.key === 'refreshOrders') {
        window.renderOrders();
        window.renderDashboard();
        window.renderFinance();
        // Play notification for new order received in admin
        try {
            const audio = new Audio('https://www.soundjay.com/buttons/sounds/button-10.mp3');
            audio.play();
        } catch(err) {}
    }
});
