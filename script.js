const products = [
  {
    id: "linen-throw",
    name: "Sunday Linen Throw",
    description: "Washed linen · oat",
    price: 68,
    category: "Home",
    badge: "Bestseller",
    image: "https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=900&q=80",
    alt: "Soft neutral linen draped over a cozy chair"
  },
  {
    id: "clay-vase",
    name: "Little Earth Vase",
    description: "Hand-thrown stoneware",
    price: 42,
    category: "Home",
    badge: "Made by hand",
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=900&q=80",
    alt: "Handmade ceramic vase in a warm, earthy tone"
  },
  {
    id: "everyday-tote",
    name: "Everyday Market Tote",
    description: "Recycled cotton · moss",
    price: 34,
    category: "Wear",
    badge: "Easy favorite",
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80",
    alt: "Everyday canvas tote bag"
  },
  {
    id: "coffee-cup",
    name: "Slow Morning Cup",
    description: "Hand-glazed ceramic",
    price: 28,
    category: "Ritual",
    badge: "",
    image: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=900&q=80",
    alt: "Ceramic cup ready for a slow morning"
  },
  {
    id: "daily-journal",
    name: "The Daily Journal",
    description: "Linen cover · 160 pages",
    price: 24,
    category: "Ritual",
    badge: "A good habit",
    image: "https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=900&q=80",
    alt: "A simple linen-bound journal"
  },
  {
    id: "cotton-shirt",
    name: "Sunday Cotton Shirt",
    description: "Organic cotton · cream",
    price: 76,
    category: "Wear",
    badge: "Just arrived",
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=900&q=80",
    alt: "Relaxed cream cotton shirt"
  }
];

const productGrid = document.querySelector("#product-grid");
const searchInput = document.querySelector("#product-search");
const resultCount = document.querySelector("#result-count");
const noResults = document.querySelector("#no-results");
const cartDrawer = document.querySelector("#cart-drawer");
const cartBackdrop = document.querySelector("#drawer-backdrop");
const cartItems = document.querySelector("#cart-items");
const cartEmpty = document.querySelector("#cart-empty");
const cartFooter = document.querySelector("#cart-footer");
const cartCount = document.querySelector("#cart-count");
const drawerCount = document.querySelector("#drawer-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const toast = document.querySelector("#toast");
const cart = new Map();
let activeCategory = "All";
let toastTimeout;

const money = (amount) => `$${amount.toFixed(2)}`;

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const visibleProducts = products.filter((product) => {
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    const matchesSearch = `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  productGrid.replaceChildren();
  visibleProducts.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image";
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.alt;
    image.loading = "lazy";
    imageWrap.append(image);

    if (product.badge) {
      const badge = document.createElement("span");
      badge.className = "product-badge";
      badge.textContent = product.badge;
      imageWrap.append(badge);
    }

    const addButton = document.createElement("button");
    addButton.className = "add-button";
    addButton.type = "button";
    addButton.textContent = "+";
    addButton.setAttribute("aria-label", `Add ${product.name} to bag`);
    addButton.addEventListener("click", () => addToCart(product.id));
    imageWrap.append(addButton);

    const info = document.createElement("div");
    info.className = "product-info";
    const details = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "product-name";
    name.textContent = product.name;
    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;
    details.append(name, description);
    const price = document.createElement("p");
    price.className = "product-price";
    price.textContent = money(product.price);
    info.append(details, price);

    card.append(imageWrap, info);
    productGrid.append(card);
  });

  noResults.hidden = visibleProducts.length > 0;
  resultCount.textContent = `Showing ${visibleProducts.length} thoughtful ${visibleProducts.length === 1 ? "find" : "finds"}`;
}

function addToCart(productId) {
  cart.set(productId, (cart.get(productId) || 0) + 1);
  renderCart();
  const product = products.find((item) => item.id === productId);
  showToast(`${product.name} added to your bag`);
}

function changeQuantity(productId, difference) {
  const quantity = (cart.get(productId) || 0) + difference;
  if (quantity <= 0) {
    cart.delete(productId);
  } else {
    cart.set(productId, quantity);
  }
  renderCart();
}

function renderCart() {
  const itemCount = [...cart.values()].reduce((total, quantity) => total + quantity, 0);
  const subtotal = products.reduce((total, product) => total + product.price * (cart.get(product.id) || 0), 0);
  cartCount.textContent = itemCount;
  drawerCount.textContent = `(${itemCount})`;
  cartItems.replaceChildren();

  products.filter((product) => cart.has(product.id)).forEach((product) => {
    const quantity = cart.get(product.id);
    const item = document.createElement("div");
    item.className = "cart-item";
    const image = document.createElement("img");
    image.src = product.image;
    image.alt = "";
    const info = document.createElement("div");
    info.className = "cart-item-info";
    const name = document.createElement("p");
    name.textContent = product.name;
    const price = document.createElement("span");
    price.textContent = money(product.price);
    const controls = document.createElement("div");
    controls.className = "quantity-control";

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Remove one ${product.name}`);
    decrease.addEventListener("click", () => changeQuantity(product.id, -1));
    const quantityText = document.createElement("span");
    quantityText.textContent = quantity;
    quantityText.setAttribute("aria-label", `Quantity ${quantity}`);
    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Add one ${product.name}`);
    increase.addEventListener("click", () => changeQuantity(product.id, 1));
    controls.append(decrease, quantityText, increase);
    info.append(name, price, controls);

    const lineTotal = document.createElement("span");
    lineTotal.className = "cart-item-price";
    lineTotal.textContent = money(product.price * quantity);
    item.append(image, info, lineTotal);
    cartItems.append(item);
  });

  cartEmpty.hidden = itemCount > 0;
  cartFooter.hidden = itemCount === 0;
  cartSubtotal.textContent = money(subtotal);
}

function setCartOpen(isOpen) {
  cartDrawer.classList.toggle("is-open", isOpen);
  cartDrawer.setAttribute("aria-hidden", String(!isOpen));
  cartDrawer.inert = !isOpen;
  cartBackdrop.hidden = !isOpen;
  document.body.classList.toggle("drawer-open", isOpen);
  if (isOpen) {
    document.querySelector("#close-cart").focus();
  } else {
    document.querySelector("#open-cart").focus();
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

document.querySelectorAll(".filter-button").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll(".filter-button").forEach((filter) => {
      const isActive = filter === button;
      filter.classList.toggle("active", isActive);
      filter.setAttribute("aria-pressed", String(isActive));
    });
    renderProducts();
  });
});

searchInput.addEventListener("input", renderProducts);
document.querySelector("#open-cart").addEventListener("click", () => setCartOpen(true));
document.querySelector("#close-cart").addEventListener("click", () => setCartOpen(false));
document.querySelector("#continue-shopping").addEventListener("click", () => setCartOpen(false));
cartBackdrop.addEventListener("click", () => setCartOpen(false));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) {
    setCartOpen(false);
  }
});

document.querySelector("#checkout-button").addEventListener("click", () => {
  showToast("Checkout is coming soon. Thanks for stopping by!");
});

document.querySelector("#newsletter-form").addEventListener("submit", (event) => {
  event.preventDefault();
  document.querySelector("#newsletter-message").textContent = "You're on the list. Look out for a little good in your inbox!";
  event.currentTarget.reset();
});

renderProducts();
renderCart();
