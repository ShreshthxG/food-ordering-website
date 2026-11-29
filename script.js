// State
let cart = [];              // [{ id, qty }]
let activeCategory = 'All';
const GST_RATE = 0.05;
const DELIVERY_FEE = 30;
const STORAGE_KEY = 'food-ordering-cart';

const $ = (id) => document.getElementById(id);
const money = (n) => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const findItem = (id) => menu.find((m) => m.id === id);

function save() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (e) { /* ignore */ } }
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    // Keep only items that still exist on the menu
    if (Array.isArray(saved)) cart = saved.filter((c) => findItem(c.id) && c.qty > 0);
  } catch (e) { /* ignore */ }
}

// Calculations
function subtotal() { return cart.reduce((sum, c) => sum + findItem(c.id).price * c.qty, 0); }
function itemCount() { return cart.reduce((sum, c) => sum + c.qty, 0); }

// Cart actions
function addToCart(id) {
  const line = cart.find((c) => c.id === id);
  if (line) line.qty++; else cart.push({ id, qty: 1 });
  renderCart();
}
function changeQty(id, delta) {
  const line = cart.find((c) => c.id === id);
  if (!line) return;
  line.qty += delta;
  if (line.qty <= 0) removeFromCart(id); else renderCart();
}
function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  renderCart();
}

// Rendering: menu
function renderFilters() {
  const box = $('filters');
  box.innerHTML = '';
  ['All', ...new Set(menu.map((m) => m.category))].forEach((cat) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = cat;
    btn.setAttribute('aria-pressed', cat === activeCategory);
    btn.addEventListener('click', () => { activeCategory = cat; renderFilters(); renderMenu(); });
    box.append(btn);
  });
}

function renderMenu() {
  const list = $('menu');
  list.innerHTML = '';
  menu.filter((m) => activeCategory === 'All' || m.category === activeCategory).forEach((m) => {
    const li = document.createElement('li');
    li.className = 'card';

    const emoji = document.createElement('div');
    emoji.className = 'emoji';
    emoji.textContent = m.emoji;
    emoji.setAttribute('aria-hidden', 'true');

    const name = document.createElement('h3');
    name.textContent = m.name;
    const desc = document.createElement('p');
    desc.textContent = m.desc;

    const foot = document.createElement('div');
    foot.className = 'card-foot';
    const price = document.createElement('strong');
    price.textContent = money(m.price);
    const add = document.createElement('button');
    add.type = 'button';
    add.textContent = 'Add';
    add.setAttribute('aria-label', 'Add ' + m.name + ' to cart');
    add.addEventListener('click', () => addToCart(m.id));
    foot.append(price, add);

    li.append(emoji, name, desc, foot);
    list.append(li);
  });
}

// Rendering: cart
function renderCart() {
  const list = $('cart-items');
  list.innerHTML = '';
  cart.forEach((c) => {
    const item = findItem(c.id);
    const li = document.createElement('li');

    const title = document.createElement('span');
    title.className = 'ci-name';
    title.textContent = item.name;

    const qty = document.createElement('div');
    qty.className = 'qty';
    const minus = document.createElement('button');
    minus.type = 'button';
    minus.textContent = '−';
    minus.setAttribute('aria-label', 'Decrease quantity of ' + item.name);
    minus.addEventListener('click', () => changeQty(c.id, -1));
    const num = document.createElement('span');
    num.textContent = c.qty;
    const plus = document.createElement('button');
    plus.type = 'button';
    plus.textContent = '+';
    plus.setAttribute('aria-label', 'Increase quantity of ' + item.name);
    plus.addEventListener('click', () => changeQty(c.id, 1));
    qty.append(minus, num, plus);

    const line = document.createElement('span');
    line.className = 'ci-price';
    line.textContent = money(item.price * c.qty);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'remove';
    del.textContent = 'Remove';
    del.setAttribute('aria-label', 'Remove ' + item.name + ' from cart');
    del.addEventListener('click', () => removeFromCart(c.id));

    li.append(title, qty, line, del);
    list.append(li);
  });

  const hasItems = cart.length > 0;
  $('cart-empty').hidden = hasItems;
  $('summary').hidden = !hasItems;
  $('order-btn').hidden = !hasItems;
  $('clear-btn').hidden = !hasItems;
  $('cart-count').textContent = itemCount();

  const sub = subtotal();
  const gst = Math.round(sub * GST_RATE * 100) / 100;
  $('subtotal').textContent = money(sub);
  $('gst').textContent = money(gst);
  $('delivery').textContent = money(DELIVERY_FEE);
  $('total').textContent = money(sub + gst + DELIVERY_FEE);
  save();
}

// Place order: show confirmation (no backend yet)
function placeOrder() {
  const sub = subtotal();
  const gst = Math.round(sub * GST_RATE * 100) / 100;
  const total = sub + gst + DELIVERY_FEE;

  $('confirm-id').textContent = 'Order number: #' + String(Date.now()).slice(-6);
  const ul = $('confirm-items');
  ul.innerHTML = '';
  cart.forEach((c) => {
    const li = document.createElement('li');
    li.textContent = c.qty + ' × ' + findItem(c.id).name + ' — ' + money(findItem(c.id).price * c.qty);
    ul.append(li);
  });
  $('confirm-total').textContent = 'Total paid: ' + money(total);

  $('confirm').hidden = false;
  document.querySelector('#confirm .modal-box').focus();
  cart = [];
  renderCart();
}

$('order-btn').addEventListener('click', placeOrder);
$('clear-btn').addEventListener('click', () => { if (confirm('Remove everything from your cart?')) { cart = []; renderCart(); } });
$('confirm-close').addEventListener('click', () => { $('confirm').hidden = true; });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('confirm').hidden = true; });

// Start
load();
renderFilters();
renderMenu();
renderCart();
