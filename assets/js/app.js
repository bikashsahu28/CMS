// Initial default data
const defaultMenu = [
  { id: 1, name: "Classic Burger", category: "Snacks", price: 120, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=60" },
  { id: 2, name: "Veggie Pizza", category: "Meals", price: 250, image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=60" },
  { id: 3, name: "Cold Coffee", category: "Beverages", price: 80, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=500&q=60" },
  { id: 4, name: "Grilled Sandwich", category: "Snacks", price: 90, image: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=500&q=60" },
  { id: 5, name: "Pasta Alfredo", category: "Meals", price: 180, image: "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=500&q=60" },
  { id: 6, name: "Fresh Lime Soda", category: "Beverages", price: 50, image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=60" }
];

// Initialize LocalStorage Data
function initDB() {
  if (!localStorage.getItem('cms_menu')) {
    localStorage.setItem('cms_menu', JSON.stringify(defaultMenu));
  }
  if (!localStorage.getItem('cms_orders')) {
    localStorage.setItem('cms_orders', JSON.stringify([]));
  }
  if (!localStorage.getItem('cms_bookings')) {
    localStorage.setItem('cms_bookings', JSON.stringify([]));
  }
  if (!localStorage.getItem('cms_cart')) {
    localStorage.setItem('cms_cart', JSON.stringify([]));
  }
}

// Utility functions
function getMenu() { return JSON.parse(localStorage.getItem('cms_menu')); }
function getOrders() { return JSON.parse(localStorage.getItem('cms_orders')); }
function getBookings() { return JSON.parse(localStorage.getItem('cms_bookings')); }
function getCart() { return JSON.parse(localStorage.getItem('cms_cart')); }

function saveCart(cart) {
  localStorage.setItem('cms_cart', JSON.stringify(cart));
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const badges = document.querySelectorAll('.cart-badge');
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  badges.forEach(badge => {
    badge.innerText = totalItems;
    badge.style.display = totalItems > 0 ? 'inline-block' : 'none';
  });
}

function generateId() {
  return Math.random().toString(36).substr(2, 9);
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
  initDB();
  updateCartBadge();
});
