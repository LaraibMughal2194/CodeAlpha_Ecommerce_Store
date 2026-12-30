import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

/* =========================
   LUMORA CONFIGURATION
========================= */

const $ = id => document.getElementById(id);

const CART_KEY = "lumora_cart";

const money = value =>
  "Rs. " + Number(value || 0).toLocaleString("en-PK");

const categories = [
  "Fashion",
  "Accessories",
  "Watches",
  "Beauty",
  "Home & Living",
  "Lifestyle"
];

let currentUser = null;
let allProducts = [];
let productsAreDemo = false;

/* =========================
   DEMO PRODUCTS
========================= */

const demoProducts = [
  {
    id: "demo-01",
    name: "Classic Everyday Tote",
    category: "Accessories",
    price: 2499,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800",
    description: "A timeless everyday bag with a refined finish.",
    active: true
  },
  {
    id: "demo-02",
    name: "Minimal Gold Watch",
    category: "Watches",
    price: 4299,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    description: "A clean and elegant timepiece.",
    active: true
  },
  {
    id: "demo-03",
    name: "Signature Sunglasses",
    category: "Accessories",
    price: 1899,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800",
    description: "Modern frames with a classic silhouette.",
    active: true
  },
  {
    id: "demo-04",
    name: "Everyday White Sneakers",
    category: "Fashion",
    price: 3499,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    description: "Comfort-led style for everyday movement.",
    active: true
  },
  {
    id: "demo-05",
    name: "Soft Neutral Handbag",
    category: "Accessories",
    price: 2899,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800",
    description: "A versatile accessory for everyday styling.",
    active: true
  },
  {
    id: "demo-06",
    name: "Luxury Skincare Set",
    category: "Beauty",
    price: 2199,
    rating: 4.9,
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800",
    description: "A simple self-care set.",
    active: true
  },
  {
    id: "demo-07",
    name: "Modern Ceramic Vase",
    category: "Home & Living",
    price: 1599,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800",
    description: "An understated accent for your living space.",
    active: true
  },
  {
    id: "demo-08",
    name: "Classic Casual Shirt",
    category: "Fashion",
    price: 1999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=800",
    description: "An easy-to-style wardrobe essential.",
    active: true
  },
  {
    id: "demo-09",
    name: "Elegant Perfume",
    category: "Beauty",
    price: 2799,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?w=800",
    description: "A sophisticated fragrance.",
    active: true
  },
  {
    id: "demo-10",
    name: "Minimal Desk Organizer",
    category: "Lifestyle",
    price: 1299,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=800",
    description: "Keep your workspace organized.",
    active: true
  },
  {
    id: "demo-11",
    name: "Classic Leather Wallet",
    category: "Accessories",
    price: 1499,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=800",
    description: "A compact everyday wallet.",
    active: true
  },
  {
    id: "demo-12",
    name: "Lifestyle Travel Bottle",
    category: "Lifestyle",
    price: 999,
    rating: 4.5,
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800",
    description: "A reusable daily companion.",
    active: true
  },
  {
    id: "demo-13",
    name: "Modern Cushion Set",
    category: "Home & Living",
    price: 1799,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800",
    description: "Soft textures to refresh your home.",
    active: true
  },
  {
    id: "demo-14",
    name: "Minimal Analog Watch",
    category: "Watches",
    price: 3899,
    rating: 4.8,
    image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800",
    description: "A refined timeless watch.",
    active: true
  },
  {
    id: "demo-15",
    name: "Soft Everyday Hoodie",
    category: "Fashion",
    price: 2599,
    rating: 4.6,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800",
    description: "Relaxed comfort for casual days.",
    active: true
  },
  {
    id: "demo-16",
    name: "Decorative Table Lamp",
    category: "Home & Living",
    price: 3199,
    rating: 4.7,
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800",
    description: "Warm lighting with a modern silhouette.",
    active: true
  }
];

/* =========================
   MESSAGES
========================= */

function showMessage(id, message, error = false) {
  const element = $(id);
  if (!element) return;

  element.textContent = message;
  element.className = error ? "notice error" : "notice";
}

/* =========================
   CART FUNCTIONS
========================= */

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
}

function writeCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function cartTotal(cart) {
  return cart.reduce((sum, item) => {
    return sum +
      Number(item.price) * Number(item.quantity || 1);
  }, 0);
}

function updateCartCount() {
  const count = readCart().reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

  document.querySelectorAll("[data-cart-count]").forEach(element => {
    element.textContent = count;
  });
}

function addToCart(product) {
  const cart = readCart();

  const existing = cart.find(item => item.id === product.id);

  if (existing) {
    existing.quantity = Number(existing.quantity || 1) + 1;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      category: product.category,
      price: Number(product.price),
      image: product.image,
      quantity: 1
    });
  }

  writeCart(cart);

  alert(`${product.name} added to your cart.`);
}

/* =========================
   PRODUCT IMAGE
========================= */

function safeImage(url) {
  if (typeof url === "string" && /^https?:\/\//i.test(url)) {
    return url;
  }

  return "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800";
}

/* =========================
   PRODUCT CARD
========================= */

function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageWrap = document.createElement("div");
  imageWrap.className = "product-image-wrap";

  const image = document.createElement("img");
  image.className = "product-image";
  image.src = safeImage(product.image);
  image.alt = product.name || "LUMORA product";
  image.loading = "lazy";

  image.onerror = () => {
    image.onerror = null;
    image.src =
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800";
  };

  imageWrap.appendChild(image);

  const body = document.createElement("div");
  body.className = "product-body";

  const category = document.createElement("p");
  category.className = "eyebrow";
  category.textContent = product.category || "LUMORA Collection";

  const name = document.createElement("h3");
  name.textContent = product.name || "Product";

  const description = document.createElement("p");
  description.className = "muted small";
  description.textContent = product.description || "";

  const rating = document.createElement("div");
  rating.className = "product-rating";
  rating.textContent =
    `★ ${Number(product.rating || 4.8).toFixed(1)} / 5`;

  const bottom = document.createElement("div");
  bottom.className = "product-meta";

  const price = document.createElement("strong");
  price.className = "price";
  price.textContent = money(product.price);

  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "Add to cart";

  button.addEventListener("click", () => {
    addToCart(product);
  });

  bottom.append(price, button);
  body.append(category, name, description, rating, bottom);
  card.append(imageWrap, body);

  return card;
}

/* =========================
   FIRESTORE PRODUCTS
========================= */

async function fetchProducts() {
  try {
    const snapshot = await getDocs(
      query(
        collection(db, "products"),
        where("active", "==", true)
      )
    );

    const products = snapshot.docs.map(item => ({
      id: item.id,
      ...item.data()
    }));

    if (products.length > 0) {
      allProducts = products;
      productsAreDemo = false;
    } else {
      allProducts = demoProducts;
      productsAreDemo = true;
    }

  } catch (error) {
    console.warn("Using demo products:", error);

    allProducts = demoProducts;
    productsAreDemo = true;
  }

  populateCategoryFilter();
  renderProducts();
  renderFeaturedProducts();
}

/* =========================
   CATEGORY FILTER
========================= */

function populateCategoryFilter() {
  const select = $("filter-category");
  if (!select) return;

  const requested =
    new URLSearchParams(location.search).get("category") || "";

  select.innerHTML = '<option value="">All Categories</option>';

  const available = [
    ...new Set(allProducts.map(item => item.category).filter(Boolean))
  ];

  categories.forEach(category => {
    if (!available.includes(category)) return;

    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;

    select.appendChild(option);
  });

  if (requested && available.includes(requested)) {
    select.value = requested;
  }
}

/* =========================
   SHOP SEARCH
========================= */

function renderProducts() {
  const grid = $("product-grid");
  if (!grid) return;

  const searchTerm =
    ($("search-products")?.value || "").trim().toLowerCase();

  const category =
    $("filter-category")?.value || "";

  const filtered = allProducts.filter(product => {
    const searchable = [
      product.name,
      product.description,
      product.category
    ].join(" ").toLowerCase();

    return searchable.includes(searchTerm) &&
      (!category || product.category === category);
  });

  grid.innerHTML = "";

  if (!filtered.length) {
    grid.innerHTML =
      '<div class="empty">No products found. Try another search.</div>';
    return;
  }

  filtered.forEach(product => {
    grid.appendChild(createProductCard(product));
  });
}

/* =========================
   HOMEPAGE PRODUCTS
========================= */

function renderFeaturedProducts() {
  const grid = $("featured-products");
  if (!grid) return;

  grid.innerHTML = "";

  allProducts.slice(0, 4).forEach(product => {
    grid.appendChild(createProductCard(product));
  });
}

/* =========================
   CART PAGE
========================= */

function renderCart() {
  const container = $("cart-items");
  if (!container) return;

  const cart = readCart();
  container.innerHTML = "";

  if (!cart.length) {
    container.innerHTML =
      '<div class="empty">Your cart is empty. <a href="products.html">Explore our collection</a>.</div>';

    if ($("cart-total")) {
      $("cart-total").textContent = money(0);
    }

    return;
  }

  cart.forEach((product, index) => {
    const row = document.createElement("div");
    row.className = "cart-row";

    const image = document.createElement("img");
    image.src = safeImage(product.image);
    image.alt = product.name;

    const info = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = money(product.price);

    info.append(name, price);

    const quantity = document.createElement("input");
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = "99";
    quantity.className = "qty";
    quantity.value = product.quantity || 1;
    quantity.setAttribute("aria-label", "Quantity");

    quantity.addEventListener("change", () => {
      const updated = readCart();

      updated[index].quantity = Math.max(
        1,
        Math.min(99, Number(quantity.value) || 1)
      );

      writeCart(updated);
      renderCart();
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-outline";
    remove.textContent = "Remove";

    remove.addEventListener("click", () => {
      const updated = readCart();

      updated.splice(index, 1);

      writeCart(updated);
      renderCart();
    });

    row.append(image, info, quantity, remove);
    container.appendChild(row);
  });

  if ($("cart-total")) {
    $("cart-total").textContent = money(cartTotal(cart));
  }
}

/* =========================
   CHECKOUT SUMMARY
========================= */

function renderCheckout() {
  const summary = $("checkout-summary");
  if (!summary) return;

  const cart = readCart();

  if (!cart.length) {
    summary.textContent = "Your cart is empty.";

    $("checkout-form")?.classList.add("hidden");
    return;
  }

  const quantity = cart.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

  summary.textContent =
    `${quantity} item(s) · Total ${money(cartTotal(cart))}`;
}

/* =========================
   PLACE ORDER
========================= */

async function placeOrder(event) {
  event.preventDefault();

  if (!currentUser) {
    location.href = "login.html?next=checkout.html";
    return;
  }

  const cart = readCart();

  if (!cart.length) {
    showMessage("checkout-message", "Your cart is empty.", true);
    return;
  }

  const name = $("customer-name").value.trim();
  const phone = $("customer-phone").value.trim();
  const address = $("customer-address").value.trim();

  if (!name || !phone || !address) {
    showMessage(
      "checkout-message",
      "Please complete all delivery details.",
      true
    );
    return;
  }

  const button = $("place-order");
  if (button) button.disabled = true;

  try {
    let orderItems;

    if (productsAreDemo) {
      orderItems = cart.map(item => ({
        productId: item.id,
        name: item.name,
        price: Number(item.price),
        quantity: Number(item.quantity || 1),
        image: item.image || ""
      }));

    } else {
      const snapshot = await getDocs(
        query(
          collection(db, "products"),
          where("active", "==", true)
        )
      );

      const latestProducts = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      orderItems = cart.map(item => {
        const product = latestProducts.find(
          current => current.id === item.id
        );

        if (!product) {
          throw new Error(
            `${item.name} is no longer available.`
          );
        }

        return {
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          quantity: Number(item.quantity || 1),
          image: product.image || ""
        };
      });
    }

    const total = cartTotal(orderItems);

    await addDoc(collection(db, "orders"), {
      userId: currentUser.uid,
      email: currentUser.email,
      customerName: name,
      phone,
      address,
      paymentMethod: "Cash on Delivery",
      items: orderItems,
      total,
      status: "Pending",
      createdAt: serverTimestamp(),
      demoOrder: productsAreDemo
    });

    writeCart([]);

    showMessage(
      "checkout-message",
      "Your order has been placed successfully!"
    );

    $("checkout-form").reset();

    setTimeout(() => {
      location.href = "account.html";
    }, 1500);

  } catch (error) {
    console.error(error);

    showMessage(
      "checkout-message",
      error.message || "Unable to place your order.",
      true
    );

  } finally {
    if (button) button.disabled = false;
  }
}

/* =========================
   CUSTOMER ACCOUNT
========================= */

async function renderAccount() {
  if (!$("my-orders")) return;

  if (!currentUser) {
    location.href = "login.html";
    return;
  }

  if ($("account-info")) {
    $("account-info").textContent =
      `${currentUser.displayName || "LUMORA Customer"} · ${currentUser.email}`;
  }

  const container = $("my-orders");
  container.innerHTML = "<p>Loading your orders...</p>";

  try {
    const snapshot = await getDocs(
      query(
        collection(db, "orders"),
        where("userId", "==", currentUser.uid)
      )
    );

    container.innerHTML = "";

    if (snapshot.empty) {
      container.innerHTML =
        '<div class="empty">No orders yet. <a href="products.html">Start shopping</a>.</div>';
      return;
    }

    snapshot.docs
      .sort((a, b) =>
        (b.data().createdAt?.seconds || 0) -
        (a.data().createdAt?.seconds || 0)
      )
      .forEach(orderDoc => {
        const order = orderDoc.data();

        const card = document.createElement("article");
        card.className = "panel order-card";

        const heading = document.createElement("h3");
        heading.textContent =
          `Order #${orderDoc.id.slice(0, 8)}`;

        const total = document.createElement("p");
        total.textContent = `Total: ${money(order.total)}`;

        const status = document.createElement("span");
        status.className = "status";
        status.textContent = order.status || "Pending";

        const payment = document.createElement("p");
        payment.className = "muted small";
        payment.textContent =
          order.paymentMethod || "Cash on Delivery";

        card.append(heading, total, status, payment);
        container.appendChild(card);
      });

  } catch (error) {
    container.textContent =
      "Could not load orders: " + error.message;
  }
}

/* =========================
   ADMIN ACCESS
========================= */

async function isAdmin(user) {
  if (!user) return false;

  const snapshot = await getDoc(
    doc(db, "users", user.uid)
  );

  return snapshot.exists() &&
    snapshot.data().role === "admin";
}

/* =========================
   ADMIN PRODUCTS
========================= */

async function loadAdminProducts() {
  const container = $("admin-products");
  if (!container) return;

  const snapshot = await getDocs(
    collection(db, "products")
  );

  container.innerHTML = "";

  if (snapshot.empty) {
    container.innerHTML =
      '<tr><td colspan="4">No products added yet.</td></tr>';
    return;
  }

  snapshot.forEach(productDoc => {
    const product = productDoc.data();

    const row = document.createElement("tr");

    [product.name, money(product.price), product.category || ""]
      .forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
      });

    const actions = document.createElement("td");

    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit";

    edit.addEventListener("click", async () => {
      const name = prompt("Product name:", product.name);
      if (name === null) return;

      const price = prompt("Price:", product.price);
      if (price === null) return;

      const category = prompt("Category:", product.category);
      if (category === null) return;

      const image = prompt("Image URL:", product.image || "");
      if (image === null) return;

      try {
        if (!name.trim() || Number(price) <= 0 || !category.trim()) {
          throw new Error("Enter valid product details.");
        }

        await updateDoc(
          doc(db, "products", productDoc.id),
          {
            name: name.trim(),
            price: Number(price),
            category: category.trim(),
            image: image.trim()
          }
        );

        await loadAdminProducts();

        showMessage("admin-message", "Product updated.");

      } catch (error) {
        showMessage("admin-message", error.message, true);
      }
    });

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-danger";
    remove.textContent = "Delete";

    remove.addEventListener("click", async () => {
      if (!confirm("Delete this product?")) return;

      try {
        await deleteDoc(
          doc(db, "products", productDoc.id)
        );

        await loadAdminProducts();

        showMessage("admin-message", "Product deleted.");

      } catch (error) {
        showMessage("admin-message", error.message, true);
      }
    });

    actions.append(edit, remove);
    row.appendChild(actions);

    container.appendChild(row);
  });
}

/* =========================
   ADMIN ORDERS
========================= */

async function loadAdminOrders() {
  const container = $("admin-orders");
  if (!container) return;

  const snapshot = await getDocs(
    collection(db, "orders")
  );

  container.innerHTML = "";

  if (snapshot.empty) {
    container.innerHTML =
      '<tr><td colspan="5">No orders yet.</td></tr>';
    return;
  }

  snapshot.forEach(orderDoc => {
    const order = orderDoc.data();

    const row = document.createElement("tr");

    [
      orderDoc.id.slice(0, 8),
      order.customerName || "",
      money(order.total),
      order.phone || ""
    ].forEach(value => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });

    const statusCell = document.createElement("td");
    const select = document.createElement("select");

    [
      "Pending",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled"
    ].forEach(status => {
      const option = document.createElement("option");
      option.value = status;
      option.textContent = status;
      option.selected =
        (order.status || "Pending") === status;

      select.appendChild(option);
    });

    select.addEventListener("change", async () => {
      try {
        await updateDoc(
          doc(db, "orders", orderDoc.id),
          { status: select.value }
        );

        showMessage("admin-message", "Order status updated.");

      } catch (error) {
        alert(error.message);
      }
    });

    statusCell.appendChild(select);
    row.appendChild(statusCell);

    container.appendChild(row);
  });
}

/* =========================
   SIGN UP
========================= */

$("signup-form")?.addEventListener("submit", async event => {
  event.preventDefault();

  const button = event.submitter;
  if (button) button.disabled = true;

  try {
    const name = $("signup-name").value.trim();
    const email = $("signup-email").value.trim();
    const password = $("signup-password").value;

    const credential =
      await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

    await updateProfile(credential.user, {
      displayName: name
    });

    await setDoc(
      doc(db, "users", credential.user.uid),
      {
        name,
        email,
        role: "customer",
        createdAt: serverTimestamp()
      }
    );

    location.href = "account.html";

  } catch (error) {
    showMessage("auth-message", error.message, true);

  } finally {
    if (button) button.disabled = false;
  }
});

/* =========================
   LOGIN
========================= */

$("login-form")?.addEventListener("submit", async event => {
  event.preventDefault();

  const button = event.submitter;
  if (button) button.disabled = true;

  try {
    await signInWithEmailAndPassword(
      auth,
      $("login-email").value.trim(),
      $("login-password").value
    );

    const next =
      new URLSearchParams(location.search).get("next");

    location.href =
      next === "checkout.html"
        ? "checkout.html"
        : "account.html";

  } catch (error) {
    showMessage("auth-message", error.message, true);

  } finally {
    if (button) button.disabled = false;
  }
});

/* =========================
   LOGOUT
========================= */

$("logout-button")?.addEventListener("click", async () => {
  try {
    await signOut(auth);
    location.href = "index.html";

  } catch (error) {
    alert(error.message);
  }
});

/* =========================
   CHECKOUT EVENT
========================= */

$("checkout-form")?.addEventListener(
  "submit",
  placeOrder
);

/* =========================
   ADMIN ADD PRODUCT
========================= */

$("product-form")?.addEventListener("submit", async event => {
  event.preventDefault();

  const button = event.submitter;
  if (button) button.disabled = true;

  try {
    if (!(await isAdmin(currentUser))) {
      throw new Error("Admin access required.");
    }

    const price = Number($("product-price").value);

    if (price <= 0) {
      throw new Error("Enter a valid product price.");
    }

    await addDoc(
      collection(db, "products"),
      {
        name: $("product-name").value.trim(),
        category: $("product-category").value.trim(),
        price,
        image: $("product-image").value.trim(),
        description: $("product-description").value.trim(),
        rating: 4.8,
        active: true,
        createdAt: serverTimestamp()
      }
    );

    $("product-form").reset();

    showMessage(
      "admin-message",
      "Product added successfully."
    );

    await loadAdminProducts();

  } catch (error) {
    showMessage("admin-message", error.message, true);

  } finally {
    if (button) button.disabled = false;
  }
});

/* =========================
   SEARCH EVENTS
========================= */

$("search-products")?.addEventListener(
  "input",
  renderProducts
);

$("filter-category")?.addEventListener(
  "change",
  renderProducts
);

/* =========================
   INITIALIZATION
========================= */

updateCartCount();

onAuthStateChanged(auth, async user => {
  currentUser = user;

  updateCartCount();

  try {
    if ($("product-grid") || $("featured-products")) {
      await fetchProducts();
    }

    renderCart();
    renderCheckout();

    if ($("my-orders")) {
      await renderAccount();
    }

    if ($("admin-products")) {
      if (!user) {
        location.href = "login.html";
        return;
      }

      if (!(await isAdmin(user))) {
        $("admin-content").innerHTML =
          '<div class="empty">Access denied. Admin account required.</div>';
        return;
      }

      await Promise.all([
        loadAdminProducts(),
        loadAdminOrders()
      ]);
    }

  } catch (error) {
    console.error("LUMORA error:", error);

    showMessage(
      "page-message",
      error.message,
      true
    );
  }
});
