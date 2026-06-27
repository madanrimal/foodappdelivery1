const categories = ['All', 'Burgers', 'Pizza', 'Healthy', 'Desserts', 'Drinks'];

const menuItems = [
  { id: 1, name: 'Signature Steak Burger', price: 14.9, description: 'Smoky cheddar, caramelized onions, brioche bun', category: 'Burgers', image: '/fabricio_macedo_photo-beef-5466247_1920.jpg' },
  { id: 2, name: 'Garden Power Bowl', price: 12.5, description: 'Quinoa, roasted vegetables, tahini drizzle', category: 'Healthy', image: '/fabricio_macedo_photo-bowl-5466249_1920%20-%20Copy.jpg' },
  { id: 3, name: 'Classic Margherita', price: 15.2, description: 'Fresh tomato, basil, mozzarella, olive oil', category: 'Pizza', image: '/vahidkanani-pizza-5279379_1920%20-%20Copy.jpg' },
  { id: 4, name: 'Crispy Taco Box', price: 11.8, description: 'Three tacos with avocado crema and salsa', category: 'Burgers', image: '/kaipilger-foodora-3402507_1920.jpg' },
  { id: 5, name: 'Velvet Chocolate Cake', price: 7.2, description: 'Warm sponge with dark chocolate icing', category: 'Desserts', image: '/kaipilger-foodora-3402507_1920.jpg' },
  { id: 6, name: 'Berry Sunrise Smoothie', price: 6.4, description: 'Mixed berries, banana, oat milk', category: 'Drinks', image: '/surprising_media-courier-6771892_1920%20-%20Copy.jpg' },
  { id: 7, name: 'Firehouse Pizza', price: 16.8, description: 'Pepperoni, chili oil, mozzarella, herbs', category: 'Pizza', image: '/vahidkanani-pizza-5279379_1920%20-%20Copy.jpg' },
  { id: 8, name: 'Crispy Chicken Wrap', price: 10.9, description: 'Herb chicken, slaw, garlic aioli', category: 'Burgers', image: '/surprising_media-courier-6771892_1920%20-%20Copy.jpg' }
];

const state = {
  cart: [],
  search: '',
  category: 'All'
};

const menuGrid = document.getElementById('menuGrid');
const cartItems = document.getElementById('cartItems');
const searchInput = document.getElementById('searchInput');
const subtotalEl = document.getElementById('subtotal');
const totalEl = document.getElementById('total');
const checkoutBtn = document.getElementById('checkoutBtn');
const statusMessage = document.getElementById('statusMessage');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutForm = document.getElementById('checkoutForm');
const categoryFilters = document.getElementById('categoryFilters');

function renderCategories() {
  categoryFilters.innerHTML = categories.map(category => `
    <button class="chip ${state.category === category ? 'active' : ''}" data-category="${category}">${category}</button>
  `).join('');
}

function renderMenu() {
  const filtered = menuItems.filter(item => {
    const matchesCategory = state.category === 'All' || item.category === state.category;
    const matchesSearch = `${item.name} ${item.description}`.toLowerCase().includes(state.search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  menuGrid.innerHTML = filtered.map(item => `
    <article class="menu-card">
      <img src="${item.image}" alt="${item.name}" />
      <h4>${item.name}</h4>
      <p>${item.description}</p>
      <div class="menu-meta">
        <span class="price">$${item.price.toFixed(2)}</span>
        <button class="add-btn" data-id="${item.id}">Add</button>
      </div>
    </article>
  `).join('');
}

function renderCart() {
  if (!state.cart.length) {
    cartItems.innerHTML = '<p>Your cart is empty.</p>';
    subtotalEl.textContent = '$0.00';
    totalEl.textContent = '$3.50';
    return;
  }

  cartItems.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <div>
        <strong>${item.name}</strong>
        <span>$${item.price.toFixed(2)} × ${item.quantity}</span>
      </div>
      <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
    </div>
  `).join('');

  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
  totalEl.textContent = `$${(subtotal + 3.5).toFixed(2)}`;
}


function addToCart(id) {
  const item = menuItems.find(entry => entry.id === Number(id));
  if (!item) return;

  const existing = state.cart.find(entry => entry.id === item.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ ...item, quantity: 1 });
  }

  renderCart();
  statusMessage.textContent = `${item.name} added to your order.`;
}

searchInput.addEventListener('input', (event) => {
  state.search = event.target.value;
  renderMenu();
});

categoryFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  state.category = button.dataset.category;
  renderCategories();
  renderMenu();
});

menuGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-id]');
  if (button) {
    addToCart(button.dataset.id);
  }
});

checkoutBtn.addEventListener('click', () => {
  if (!state.cart.length) {
    statusMessage.textContent = 'Please add at least one item before checkout.';
    return;
  }
  checkoutModal.classList.remove('hidden');
  checkoutModal.setAttribute('aria-hidden', 'false');
});

checkoutModal.addEventListener('click', (event) => {
  if (event.target === checkoutModal) {
    checkoutModal.classList.add('hidden');
    checkoutModal.setAttribute('aria-hidden', 'true');
  }
});

checkoutForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = document.getElementById('name').value.trim();
  const address = document.getElementById('address').value.trim();

  if (!name || !address) {
    statusMessage.textContent = 'Please fill in your name and address.';
    return;
  }

  statusMessage.textContent = `Order placed for ${name}! Your delivery is on the way.`;
  state.cart = [];
  checkoutForm.reset();
  checkoutModal.classList.add('hidden');
  checkoutModal.setAttribute('aria-hidden', 'true');
  renderCart();
});

renderCategories();
renderMenu();
renderCart();
resizeGameCanvas();
