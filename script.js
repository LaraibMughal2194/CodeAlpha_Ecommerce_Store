
const products = [
  {
    id: 1,
    name: "Gentle Facial Cleanser",
    category: "Cleansers",
    price: 1800,
    image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=600",
    description: "A gentle daily cleansing essential."
  },
  {
    id: 2,
    name: "Vitamin C Glow Serum",
    category: "Serums",
    price: 2500,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600",
    description: "A lightweight serum for your skincare routine."
  },
  {
    id: 3,
    name: "Hydrating Face Cream",
    category: "Moisturizers",
    price: 2200,
    image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600",
    description: "A nourishing daily moisturizing cream."
  },
  {
    id: 4,
    name: "Daily Skin Cleanser",
    category: "Cleansers",
    price: 1600,
    image: "https://images.unsplash.com/photo-1570194065650-d99fb4bedf0a?w=600",
    description: "A simple addition to your daily routine."
  },
  {
    id: 5,
    name: "Radiance Serum",
    category: "Serums",
    price: 2800,
    image: "https://images.unsplash.com/photo-1611930022073-b7a4ba5fcccd?w=600",
    description: "A lightweight skincare serum."
  },
  {
    id: 6,
    name: "Daily Moisturizer",
    category: "Moisturizers",
    price: 2000,
    image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600",
    description: "An everyday moisturizing essential."
  }
];

let cart = JSON.parse(localStorage.getItem("lumoraCart") || "[]");
let currentCategory = "All";

const money = amount => amount.toLocaleString("en-PK");

function saveCart() {
  localStorage.setItem("lumoraCart", JSON.stringify(cart));
  renderCart();
}

function addToCart(id) {
  const item = cart.find(p => p.id === id);
  if (item) item.quantity++;
  else cart.push({ id, quantity: 1 });
  saveCart();
  alert("Product added to your shopping bag!");
}

function removeFromCart(id) {
  cart = cart.filter(p => p.id !== id);
  saveCart();
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const countEl = document.getElementById("cart-count");
  if (countEl) countEl.textContent = count;

  const container = document.getElementById("cart-items");
  if (!container) return;

  let total = 0;
  container.innerHTML = "";

  if (!cart.length) {
    container.textContent = "Your shopping bag is empty.";
  }

  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    if (!product) return;
    total += product.price * item.quantity;

    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <span>${product.name} × ${item.quantity}</span>
      <strong>Rs. ${money(product.price * item.quantity)}</strong>
      <button data-remove="${product.id}">Remove</button>
    `;
    container.appendChild(row);
  });

  document.getElementById("cart-total").textContent = money(total);
}

function productCard(product) {
  return `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <h3>${product.name}</h3>
      <p>${product.category}</p>
      <p class="price">Rs. ${money(product.price)}</p>
      <div class="card-actions">
        <button data-view="${product.id}">View Details</button>
        <button data-add="${product.id}">Add to Bag</button>
      </div>
    </article>
  `;
}

function renderProducts() {
  const featured = document.getElementById("featured-products");
  const all = document.getElementById("all-products");
  const search = document.getElementById("search-input");
  const query = search ? search.value.toLowerCase().trim() : "";

  if (featured) {
    featured.innerHTML = products.slice(0, 3).map(productCard).join("");
  }

  if (all) {
    const filtered = products.filter(p =>
      (currentCategory === "All" || p.category === currentCategory) &&
      p.name.toLowerCase().includes(query)
    );
    all.innerHTML = filtered.map(productCard).join("");
    document.getElementById("empty-message").textContent =
      filtered.length ? "" : "No products found.";
  }
}

function showDetails(id) {
  const product = products.find(p => p.id === id);
  if (!product) return;

  document.getElementById("modal-details").innerHTML = `
    <img src="${product.image}" alt="${product.name}">
    <h2>${product.name}</h2>
    <p>${product.description}</p>
    <h3>Rs. ${money(product.price)}</h3>
    <button class="btn" data-add="${product.id}">Add to Bag</button>
  `;

  document.getElementById("product-modal").hidden = false;
}

document.addEventListener("click", event => {
  const add = event.target.closest("[data-add]");
  const view = event.target.closest("[data-view]");
  const remove = event.target.closest("[data-remove]");
  const filter = event.target.closest("[data-category]");

  if (add) addToCart(Number(add.dataset.add));
  if (view) showDetails(Number(view.dataset.view));
  if (remove) removeFromCart(Number(remove.dataset.remove));

  if (filter) {
    currentCategory = filter.dataset.category;
    document.querySelectorAll(".filter-btn").forEach(btn =>
      btn.classList.toggle("active", btn === filter)
    );
    renderProducts();
  }
});

const searchInput = document.getElementById("search-input");
if (searchInput) searchInput.addEventListener("input", renderProducts);

const closeModal = document.getElementById("close-modal");
if (closeModal) {
  closeModal.addEventListener("click", () => {
    document.getElementById("product-modal").hidden = true;
  });
}

const modal = document.getElementById("product-modal");
if (modal) {
  modal.addEventListener("click", event => {
    if (event.target === modal) modal.hidden = true;
  });
}

const checkout = document.getElementById("checkout-btn");
if (checkout) {
  checkout.addEventListener("click", () => {
    const message = document.getElementById("checkout-message");
    if (!cart.length) {
      message.textContent = "Please add products to your bag first.";
      return;
    }
    message.textContent =
      "Demo checkout only. Backend order processing will be connected in the next stage.";
  });
}

renderProducts();
renderCart();


