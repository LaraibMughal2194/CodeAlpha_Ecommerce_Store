import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";

import {
  getFirestore,
  collection,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAvLCHaP-VhogwNsmd6WcrW9JUeCAYYxdA",
  authDomain: "lumora-store-a5985.firebaseapp.com",
  projectId: "lumora-store-a5985",
  storageBucket: "lumora-store-a5985.firebasestorage.app",
  messagingSenderId: "910025220234",
  appId: "1:910025220234:web:5b382d3d320a3b49eb0d73",
  measurementId: "G-TE67S87VKP"
};

// Connect Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Website data
let products = [];
let currentCategory = "All";
let cart = JSON.parse(localStorage.getItem("lumoraCart") || "[]");

// HTML elements
const productsContainer = document.getElementById("all-products");
const emptyMessage = document.getElementById("empty-message");
const searchInput = document.getElementById("search-input");
const cartCount = document.getElementById("cart-count");
const modal = document.getElementById("product-modal");
const modalDetails = document.getElementById("modal-details");

// Secure text for HTML
function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// Save cart
function saveCart() {
  localStorage.setItem("lumoraCart", JSON.stringify(cart));
  renderCart();
}

// Update cart count
function renderCart() {
  if (cartCount) {
    cartCount.textContent = cart.reduce(
      (total, item) => total + item.quantity,
      0
    );
  }
}

// Add product to cart
function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      quantity: 1
    });
  }

  saveCart();
  alert(product.name + " added to your cart!");
}

// Product card
function productCard(product) {
  const image = product.imageUrl || product.image || product.img || "";

  return `
    <article class="product-card">
      ${
        image
          ? `<img src="${escapeHTML(image)}"
               alt="${escapeHTML(product.name)}"
               loading="lazy">`
          : `<div class="product-image-placeholder">LUMORA</div>`
      }

      <h3>${escapeHTML(product.name)}</h3>
      <p>${escapeHTML(product.category)}</p>
      <p>PKR ${Number(product.price || 0).toLocaleString("en-PK")}</p>

      <button data-add="${escapeHTML(product.id)}">
        Add to Cart
      </button>

      <button data-view="${escapeHTML(product.id)}">
        View Details
      </button>
    </article>
  `;
}

// Display products
function renderProducts() {
  if (!productsContainer) return;

  const searchTerm = searchInput
    ? searchInput.value.toLowerCase().trim()
    : "";

  const filteredProducts = products.filter(product => {
    const matchesCategory =
      currentCategory === "All" ||
      String(product.category || "").toLowerCase() ===
      currentCategory.toLowerCase();

    const matchesSearch =
      String(product.name || "").toLowerCase().includes(searchTerm) ||
      String(product.description || "").toLowerCase().includes(searchTerm);

    return matchesCategory && matchesSearch;
  });

  productsContainer.innerHTML = filteredProducts
    .map(productCard)
    .join("");

  if (emptyMessage) {
    emptyMessage.hidden = filteredProducts.length !== 0;
  }
}

// Show product details
function showDetails(productId) {
  const product = products.find(item => item.id === productId);
  if (!product || !modal || !modalDetails) return;

  const image = product.imageUrl || product.image || product.img || "";

  modalDetails.innerHTML = `
    ${image
      ? `<img src="${escapeHTML(image)}"
             alt="${escapeHTML(product.name)}"
             style="max-width:100%">`
      : ""
    }

    <h2>${escapeHTML(product.name)}</h2>
    <p>${escapeHTML(product.description || "Discover this LUMORA product.")}</p>
    <p>Category: ${escapeHTML(product.category)}</p>
    <h3>PKR ${Number(product.price || 0).toLocaleString("en-PK")}</h3>

    <button data-add="${escapeHTML(product.id)}">
      Add to Cart
    </button>
  `;

  modal.hidden = false;
}

// Product and button clicks
document.addEventListener("click", event => {
  const addButton = event.target.closest("[data-add]");
  const viewButton = event.target.closest("[data-view]");
  const categoryButton = event.target.closest("[data-category]");

  if (addButton) {
    addToCart(addButton.dataset.add);
  }

  if (viewButton) {
    showDetails(viewButton.dataset.view);
  }

  if (categoryButton) {
    currentCategory = categoryButton.dataset.category || "All";
    renderProducts();
  }
});

// Search products
if (searchInput) {
  searchInput.addEventListener("input", renderProducts);
}

// Close product modal
document.getElementById("close-modal")?.addEventListener("click", () => {
  if (modal) modal.hidden = true;
});

// Load products from Firestore
if (productsContainer) {
  productsContainer.innerHTML = "<p>Loading LUMORA products...</p>";
}

onSnapshot(
  collection(db, "products"),
  snapshot => {
    products = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    renderProducts();
  },
  error => {
    console.error("Firebase error:", error);

    if (productsContainer) {
      productsContainer.innerHTML =
        "<p>Unable to load products. Please check your Firebase settings.</p>";
    }
  }
);

// Initial cart display
renderCart();

