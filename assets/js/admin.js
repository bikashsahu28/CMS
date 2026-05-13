document.addEventListener('DOMContentLoaded', () => {
    
    // Check if we are on the admin page
    if(!document.getElementById('ordersTableBody')) return;

    renderOrders();
    renderMenuAdmin();
    renderBookings();

    // -- Orders & Billing --
    function renderOrders() {
        const orders = getOrders();
        const tbody = document.getElementById('ordersTableBody');
        const revenueEl = document.getElementById('totalRevenue');
        tbody.innerHTML = '';
        let revenue = 0;

        if(orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No orders yet.</td></tr>';
            revenueEl.innerText = '0';
            return;
        }

        // Sort orders newest first
        orders.sort((a,b) => new Date(b.date) - new Date(a.date));

        orders.forEach(order => {
            revenue += order.total;
            const itemsStr = order.items.map(i => `${i.name} (x${i.quantity})`).join(', ');
            
            let statusBadge = '';
            if(order.status === 'Pending') statusBadge = '<span class="badge status-pending">Pending</span>';
            else if(order.status === 'Preparing') statusBadge = '<span class="badge status-preparing">Preparing</span>';
            else statusBadge = '<span class="badge status-ready">Ready</span>';

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="fw-bold">${order.id}</td>
                <td>${new Date(order.date).toLocaleString()}</td>
                <td style="max-width: 200px;" class="text-truncate" title="${itemsStr}">${itemsStr}</td>
                <td class="fw-bold text-success">₹${order.total}</td>
                <td>${statusBadge}</td>
                <td>
                    <select class="form-select form-select-sm status-select" data-id="${order.id}">
                        <option value="Pending" ${order.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Preparing" ${order.status === 'Preparing' ? 'selected' : ''}>Preparing</option>
                        <option value="Ready" ${order.status === 'Ready' ? 'selected' : ''}>Ready</option>
                    </select>
                </td>
            `;
            tbody.appendChild(tr);
        });

        revenueEl.innerText = revenue;

        // Attach event listeners to status selects
        document.querySelectorAll('.status-select').forEach(select => {
            select.addEventListener('change', (e) => {
                updateOrderStatus(e.target.dataset.id, e.target.value);
            });
        });
    }

    function updateOrderStatus(id, newStatus) {
        const orders = getOrders();
        const idx = orders.findIndex(o => o.id === id);
        if(idx !== -1) {
            orders[idx].status = newStatus;
            localStorage.setItem('cms_orders', JSON.stringify(orders));
            Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Status updated', showConfirmButton: false, timer: 1500 });
            renderOrders();
        }
    }

    // -- Menu Management --
    function renderMenuAdmin() {
        const menu = getMenu();
        const tbody = document.getElementById('menuTableBody');
        tbody.innerHTML = '';

        if(menu.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Menu is empty.</td></tr>';
            return;
        }

        menu.forEach((item, index) => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><img src="${item.image}" alt="${item.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;"></td>
                <td class="fw-bold">${item.name}</td>
                <td><span class="badge bg-secondary">${item.category}</span></td>
                <td>₹${item.price}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="deleteMenuItem(${index})"><i class="fa-solid fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    window.deleteMenuItem = function(index) {
        Swal.fire({
            title: 'Are you sure?', text: "You won't be able to revert this!", icon: 'warning',
            showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#3085d6', confirmButtonText: 'Yes, delete it!'
        }).then((result) => {
            if (result.isConfirmed) {
                const menu = getMenu();
                menu.splice(index, 1);
                localStorage.setItem('cms_menu', JSON.stringify(menu));
                renderMenuAdmin();
                Swal.fire('Deleted!', 'Item has been deleted.', 'success');
            }
        });
    };

    document.getElementById('addItemForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const menu = getMenu();
        const newItem = {
            id: Date.now(),
            name: document.getElementById('mName').value,
            category: document.getElementById('mCategory').value,
            price: parseFloat(document.getElementById('mPrice').value),
            image: document.getElementById('mImage').value
        };
        menu.push(newItem);
        localStorage.setItem('cms_menu', JSON.stringify(menu));
        
        bootstrap.Modal.getInstance(document.getElementById('addItemModal')).hide();
        document.getElementById('addItemForm').reset();
        renderMenuAdmin();
        
        Swal.fire({ toast: true, position: 'top-end', icon: 'success', title: 'Item added', showConfirmButton: false, timer: 1500 });
    });


    // -- Table Bookings --
    function renderBookings() {
        const bookings = getBookings();
        const tbody = document.getElementById('bookingsTableBody');
        tbody.innerHTML = '';

        if(bookings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No reservations found.</td></tr>';
            return;
        }

        bookings.sort((a,b) => new Date(a.date) - new Date(b.date));

        bookings.forEach(b => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="fw-bold text-primary">${b.id}</td>
                <td>${b.name}</td>
                <td>${b.phone}</td>
                <td>${b.date} at ${b.time}</td>
                <td>${b.guests}</td>
                <td><span class="badge bg-success">${b.status}</span></td>
            `;
            tbody.appendChild(tr);
        });
    }

    // Reset Data
    window.clearData = function() {
        Swal.fire({
            title: 'Reset All Data?', text: "This will clear all orders, bookings, and restore default menu.", icon: 'warning',
            showCancelButton: true, confirmButtonColor: '#d33', cancelButtonColor: '#3085d6', confirmButtonText: 'Yes, reset it!'
        }).then((result) => {
            if (result.isConfirmed) {
                localStorage.clear();
                initDB();
                renderOrders();
                renderMenuAdmin();
                renderBookings();
                Swal.fire('Reset!', 'All data has been reset to defaults.', 'success');
            }
        });
    }

});
