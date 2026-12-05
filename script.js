const products = [
  { id: "tomatoes", name: "Heirloom tomatoes", detail: "Sweet, sun-ripened · 500g", price: 4.5, emoji: "🍅", category: "Seasonal", tag: "Farm favorite", color: "#f5e6db" },
  { id: "carrots", name: "Rainbow carrots", detail: "A little color for your plate · 1 bunch", price: 3.25, emoji: "🥕", category: "Roots", tag: "Just picked", color: "#f3e9d8" },
  { id: "spinach", name: "Baby spinach", detail: "Tender local leaves · 150g", price: 3.75, emoji: "🥬", category: "Greens", tag: "Organic", color: "#e7edde" },
  { id: "avocados", name: "Ready-to-love avocados", detail: "Creamy & just right · 2 pack", price: 5.5, emoji: "🥑", category: "Seasonal", tag: "Ripe & ready", color: "#e9eddd" },
  { id: "broccoli", name: "Garden broccoli", detail: "Crisp, happy florets · 1 head", price: 3.5, emoji: "🥦", category: "Greens", tag: "Local grown", color: "#e4ecdf" },
  { id: "peppers", name: "Sweet bell peppers", detail: "Bright & beautifully crunchy · 3 pack", price: 4.25, emoji: "🫑", category: "Seasonal", tag: "Color pop", color: "#f2e8d9" },
  { id: "potatoes", name: "Little gold potatoes", detail: "Creamy, buttery, lovely · 1kg", price: 4, emoji: "🥔", category: "Roots", tag: "So versatile", color: "#eee9dc" },
  { id: "corn", name: "Sweet summer corn", detail: "Picked this morning · 2 ears", price: 3, emoji: "🌽", category: "Seasonal", tag: "In season", color: "#f1edd9" },
];

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#search-input");
const categoryButtons = [...document.querySelectorAll(".category-button")];
const resultsCount = document.querySelector("#results-count");
const emptyState = document.querySelector("#empty-state");
const cartToggle = document.querySelector("#cart-toggle");
const cartDrawer = document.querySelector("#cart-drawer");
const cartClose = document.querySelector("#cart-close");
const backdrop = document.querySelector("#drawer-backdrop");
const cartCount = document.querySelector("#cart-count");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartSubtotal = document.querySelector("#cart-subtotal");
const checkoutButton = document.querySelector("#checkout-button");
const toast = document.querySelector("#toast");
const cart = new Map();
let activeCategory = "All";
let toastTimeout;

const money = (amount) => `$${amount.toFixed(2)}`;

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.detail} ${product.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  productGrid.innerHTML = filtered.map((product) => `
    <article class="product-card">
      <div class="product-visual" style="--product-bg: ${product.color}">
        <span class="product-badge">${product.tag}</span>
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <div class="product-name-row">
          <h3 class="product-name">${product.name}</h3>
          <span class="product-price">${money(product.price)}</span>
        </div>
        <p class="product-detail">${product.detail}</p>
        <button class="add-to-cart" type="button" data-add="${product.id}">
          <span aria-hidden="true">＋</span> Add to cart
        </button>
      </div>
    </article>
  `).join("");
  resultsCount.textContent = `Showing ${filtered.length} fresh ${filtered.length === 1 ? "pick" : "picks"}`;
  emptyState.hidden = filtered.length !== 0;
}

function renderCart() {
  const entries = [...cart.entries()];
  cartCount.textContent = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  cartItems.innerHTML = entries.map(([id, quantity]) => {
    const product = products.find((item) => item.id === id);
    return `
      <div class="cart-row">
        <div class="cart-thumb" style="--product-bg: ${product.color}" aria-hidden="true">${product.emoji}</div>
        <div>
          <p class="cart-product-name">${product.name}</p>
          <p class="cart-product-price">${money(product.price)} each</p>
          <div class="quantity-control" aria-label="${product.name} quantity">
            <button type="button" data-quantity="${id}" data-change="-1" aria-label="Remove one ${product.name}">−</button>
            <span>${quantity}</span>
            <button type="button" data-quantity="${id}" data-change="1" aria-label="Add one ${product.name}">+</button>
          </div>
        </div>
        <span class="cart-line-total">${money(product.price * quantity)}</span>
      </div>
    `;
  }).join("");
  const subtotal = entries.reduce((sum, [id, quantity]) => {
    return sum + products.find((product) => product.id === id).price * quantity;
  }, 0);
  cartSubtotal.textContent = money(subtotal);
  cartEmpty.classList.toggle("visible", entries.length === 0);
  checkoutButton.disabled = entries.length === 0;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("visible"), 2300);
}

function setDrawerOpen(isOpen) {
  cartDrawer.classList.toggle("open", isOpen);
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
  backdrop.hidden = !isOpen;
  document.body.classList.toggle("drawer-open", isOpen);
  if (isOpen) cartClose.focus();
  else cartToggle.focus();
}

categoryButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    categoryButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderProducts();
  });
});

document.querySelectorAll("[data-browse-category]").forEach((button) => {
  button.addEventListener("click", () => {
    const category = button.dataset.browseCategory;
    const matchingFilter = categoryButtons.find((item) => item.dataset.category === category);
    if (matchingFilter) matchingFilter.click();
    searchInput.value = "";
    renderProducts();
    document.querySelector("#shop").scrollIntoView({ behavior: "smooth" });
  });
});

searchInput.addEventListener("input", renderProducts);
productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (!addButton) return;
  const product = products.find((item) => item.id === addButton.dataset.add);
  cart.set(product.id, (cart.get(product.id) || 0) + 1);
  renderCart();
  showToast(`${product.name} added to your basket`);
});
cartItems.addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  if (!quantityButton) return;
  const id = quantityButton.dataset.quantity;
  const nextQuantity = (cart.get(id) || 0) + Number(quantityButton.dataset.change);
  if (nextQuantity <= 0) cart.delete(id);
  else cart.set(id, nextQuantity);
  renderCart();
});

cartToggle.addEventListener("click", () => setDrawerOpen(true));
cartClose.addEventListener("click", () => setDrawerOpen(false));
backdrop.addEventListener("click", () => setDrawerOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("open")) setDrawerOpen(false);
});
document.querySelector("#keep-shopping").addEventListener("click", () => setDrawerOpen(false));
checkoutButton.addEventListener("click", () => {
  if (cart.size > 0) showToast("Thanks! Checkout is coming soon.");
});
document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("You're on the list. Thanks for being here!");
  event.currentTarget.reset();
});

renderProducts();
renderCart();
