import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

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
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);

const money = amount =>
  `Rs. ${Number(amount || 0).toLocaleString("en-PK")}`;

const readCart = () =>
  JSON.parse(localStorage.getItem("lumora_cart") || "[]");

const writeCart = cart => {
  localStorage.setItem("lumora_cart", JSON.stringify(cart));
  updateCartCount();
};

const total = cart =>
  cart.reduce((sum, p) =>
    sum + Number(p.price) * Number(p.quantity), 0
  );

let currentUser = null;
let allProducts = [];

function message(id, text, error = false) {
  const element = $(id);
  if (!element) return;

  element.textContent = text;
  element.className = error ? "notice error" : "notice";
}

function updateCartCount() {
  const count = readCart().reduce(
    (sum, p) => sum + Number(p.quantity || 1), 0
  );

  document.querySelectorAll("[data-cart-count]")
    .forEach(el => el.textContent = count);
}

function safeImage(url) {
  return typeof url === "string" &&
    /^https?:\/\//i.test(url)
    ? url
    : "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=80";
}

// PRODUCT CARD
function productCard(product, id) {
  const article = document.createElement("article");
  article.className = "product-card";

  const img = document.createElement("img");
  img.className = "product-image";
  img.src = safeImage(product.image);
  img.alt = product.name || "LUMORA product";

  const body = document.createElement("div");
  body.className = "product-body";

  const category = document.createElement("div");
  category.className = "eyebrow";
  category.textContent = product.category || "Collection";

  const name = document.createElement("h3");
  name.textContent = product.name || "Product";

  const description = document.createElement("p");
  description.className = "muted small";
  description.textContent = product.description || "";

  const meta = document.createElement("div");
  meta.className = "product-meta";

  const price = document.createElement("span");
  price.className = "price";
  price.textContent = money(product.price);

  const button = document.createElement("button");
  button.textContent = "Add to cart";
  button.type = "button";

  button.addEventListener("click", () => {
    addToCart({ ...product, id });
  });

  meta.append(price, button);
  body.append(category, name, description, meta);
  article.append(img, body);

  return article;
}

// ADD TO CART
function addToCart(product) {
  const cart = readCart();

  const found = cart.find(p => p.id === product.id);

  if (found) {
    found.quantity = Number(found.quantity || 1) + 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  writeCart(cart);
  alert(`${product.name} added to cart.`);
}

// LOAD PRODUCTS FROM FIRESTORE
async function fetchProducts() {
  const snapshot = await getDocs(
    query(
      collection(db, "products"),
      where("active", "==", true)
    )
  );

  allProducts = snapshot.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));

  renderProducts();
}

// DISPLAY PRODUCTS
function renderProducts() {
  const grid = $("product-grid");
  if (!grid) return;

  const term = (
    $("search-products")?.value || ""
  ).trim().toLowerCase();

  const category = $("filter-category")?.value || "";

  const products = allProducts.filter(product => {
    const matchesSearch =
      !term ||
      `${product.name} ${product.description} ${product.category}`
        .toLowerCase().includes(term);

    const matchesCategory =
      !category || product.category === category;

    return matchesSearch && matchesCategory;
  });

  grid.innerHTML = "";

  if (!products.length) {
    grid.innerHTML =
      '<div class="empty">No products found. Please check back soon.</div>';
    return;
  }

  products.forEach(product => {
    grid.appendChild(productCard(product, product.id));
  });

  const categories = [
    ...new Set(allProducts.map(p => p.category).filter(Boolean))
  ];

  const select = $("filter-category");

  if (select && select.options.length === 1) {
    categories.sort().forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      select.appendChild(option);
    });
  }
}

// CART PAGE
function renderCart() {
  const container = $("cart-items");
  if (!container) return;

  const cart = readCart();
  container.innerHTML = "";

  if (!cart.length) {
    container.innerHTML =
      '<div class="empty">Your cart is empty. <a href="products.html">Explore products</a>.</div>';

    $("cart-total").textContent = money(0);
    return;
  }

  cart.forEach((product, index) => {
    const row = document.createElement("div");
    row.className = "cart-row";

    const img = document.createElement("img");
    img.src = safeImage(product.image);
    img.alt = product.name;

    const info = document.createElement("div");

    const name = document.createElement("strong");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "muted small";
    price.textContent = money(product.price);

    const controls = document.createElement("div");
    controls.className = "cart-actions";

    const quantity = document.createElement("input");
    quantity.className = "qty";
    quantity.type = "number";
    quantity.min = "1";
    quantity.max = "99";
    quantity.value = product.quantity || 1;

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
    remove.className = "btn-outline";
    remove.textContent = "Remove";

    remove.addEventListener("click", () => {
      const updated = readCart();
      updated.splice(index, 1);
      writeCart(updated);
      renderCart();
    });

    controls.append("Qty ", quantity, remove);
    info.append(name, price);
    row.append(img, info, controls);
    container.appendChild(row);
  });

  $("cart-total").textContent = money(total(cart));
}

// CHECKOUT SUMMARY
function renderCheckout() {
  const summary = $("checkout-summary");
  if (!summary) return;

  const cart = readCart();

  if (!cart.length) {
    summary.innerHTML =
      '<div class="empty">Your cart is empty. <a href="products.html">Shop now</a>.</div>';

    $("checkout-form").classList.add("hidden");
    return;
  }

  summary.textContent =
    `${cart.length} product line(s) · Total ${money(total(cart))}`;
}

// ADMIN CHECK
async function isAdmin(user) {
  if (!user) return false;

  const snapshot = await getDoc(
    doc(db, "users", user.uid)
  );

  return snapshot.exists() &&
    snapshot.data().role === "admin";
}

// PLACE ORDER
async function placeOrder(event) {
  event.preventDefault();

  if (!currentUser) {
    location.href = "login.html?next=checkout.html";
    return;
  }

  const cart = readCart();

  if (!cart.length) {
    message("checkout-message", "Your cart is empty.", true);
    return;
  }

  const button = $("place-order");
  button.disabled = true;

  try {
    const snapshot = await getDocs(
      query(
        collection(db, "products"),
        where("active", "==", true)
      )
    );

    const latestProducts = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }));

    const normalizedItems = cart.map(item => {
      const product = latestProducts.find(
        p => p.id === item.id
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
        quantity: Number(item.quantity) || 1,
        image: product.image || ""
      };
    });

    const orderTotal = total(normalizedItems);

    await addDoc(collection(db, "orders"), {
      userId: currentUser.uid,
      email: currentUser.email,
      customerName: $("customer-name").value.trim(),
      phone: $("customer-phone").value.trim(),
      address: $("customer-address").value.trim(),
      paymentMethod: "Cash on Delivery",
      items: normalizedItems,
      total: orderTotal,
      status: "Pending",
      createdAt: serverTimestamp()
    });

    writeCart([]);

    message(
      "checkout-message",
      "Order placed successfully!"
    );

    $("checkout-form").reset();

    setTimeout(() => {
      location.href = "account.html";
    }, 1000);

  } catch (error) {
    message("checkout-message", error.message, true);
  } finally {
    button.disabled = false;
  }
}

// CUSTOMER ACCOUNT AND ORDER HISTORY
async function renderAccount() {
  if (!$("my-orders")) return;

  if (!currentUser) {
    location.href = "login.html";
    return;
  }

  $("account-info").textContent =
    `${currentUser.displayName || "Customer"} · ${currentUser.email}`;

  const container = $("my-orders");

  try {
    const ordersQuery = query(
      collection(db, "orders"),
      where("userId", "==", currentUser.uid)
    );

    const snapshot = await getDocs(ordersQuery);

    container.innerHTML = "";

    if (snapshot.empty) {
      container.innerHTML =
        '<div class="empty">You have not placed an order yet.</div>';
      return;
    }

    snapshot.docs
      .sort((a, b) =>
        (b.data().createdAt?.seconds || 0) -
        (a.data().createdAt?.seconds || 0)
      )
      .forEach(orderDoc => {
        const order = orderDoc.data();

        const panel = document.createElement("div");
        panel.className = "panel";

        const heading = document.createElement("strong");
        heading.textContent =
          `Order #${orderDoc.id.slice(0, 8)}`;

        const price = document.createElement("p");
        price.textContent =
          `${money(order.total)} · ${order.items?.length || 0} item(s)`;

        const status = document.createElement("span");
        status.className = "status";
        status.textContent = order.status || "Pending";

        panel.append(heading, price, status);
        container.appendChild(panel);
      });

  } catch (error) {
    container.textContent = error.message;
  }
}

// ADMIN PRODUCT LIST
async function loadAdminProducts() {
  const container = $("admin-products");
  if (!container) return;

  const snapshot = await getDocs(
    collection(db, "products")
  );

  container.innerHTML = "";

  snapshot.forEach(productDoc => {
    const product = productDoc.data();

    const row = document.createElement("tr");

    const name = document.createElement("td");
    name.textContent = product.name;

    const price = document.createElement("td");
    price.textContent = money(product.price);

    const category = document.createElement("td");
    category.textContent = product.category || "";

    const actions = document.createElement("td");

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.className = "btn-outline";

    edit.addEventListener("click", async () => {
      const newName = prompt("Product name", product.name);
      if (newName === null) return;

      const newPrice = prompt("Price", product.price);
      if (newPrice === null) return;

      const newCategory = prompt(
        "Category",
        product.category || "General"
      );
      if (newCategory === null) return;

      const newImage = prompt(
        "Image URL",
        product.image || ""
      );
      if (newImage === null) return;

      await updateDoc(
        doc(db, "products", productDoc.id),
        {
          name: newName.trim(),
          price: Number(newPrice),
          category: newCategory.trim(),
          image: newImage.trim()
        }
      );

      loadAdminProducts();
    });

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.style.background = "#a43d36";

    remove.addEventListener("click", async () => {
      if (confirm("Delete this product?")) {
        await deleteDoc(
          doc(db, "products", productDoc.id)
        );

        loadAdminProducts();
      }
    });

    actions.append(edit, remove);
    row.append(name, price, category, actions);
    container.appendChild(row);
  });
}

// ADMIN ORDER LIST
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
      option.selected = order.status === status;
      select.appendChild(option);
    });

    select.addEventListener("change", async () => {
      await updateDoc(
        doc(db, "orders", orderDoc.id),
        { status: select.value }
      );
    });

    statusCell.appendChild(select);
    row.appendChild(statusCell);
    container.appendChild(row);
  });
}

// SIGNUP
$("signup-form")?.addEventListener("submit", async event => {
  event.preventDefault();

  const button = event.submitter;
  button.disabled = true;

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
    message("auth-message", error.message, true);
  } finally {
    button.disabled = false;
  }
});

// LOGIN
$("login-form")?.addEventListener("submit", async event => {
  event.preventDefault();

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
    message("auth-message", error.message, true);
  }
});

// LOGOUT
$("logout-button")?.addEventListener("click", async () => {
  await signOut(auth);
  location.href = "index.html";
});

// CHECKOUT
$("checkout-form")?.addEventListener(
  "submit",
  placeOrder
);

// ADD PRODUCT
$("product-form")?.addEventListener("submit", async event => {
  event.preventDefault();

  try {
    if (!(await isAdmin(currentUser))) {
      throw new Error("Admin access required.");
    }

    await addDoc(collection(db, "products"), {
      name: $("product-name").value.trim(),
      category: $("product-category").value.trim(),
      price: Number($("product-price").value),
      image: $("product-image").value.trim(),
      description: $("product-description").value.trim(),
      active: true,
      createdAt: serverTimestamp()
    });

    $("product-form").reset();

    message("admin-message", "Product added successfully.");

    await loadAdminProducts();

  } catch (error) {
    message("admin-message", error.message, true);
  }
});

// SEARCH AND FILTER
$("search-products")?.addEventListener(
  "input",
  renderProducts
);

$("filter-category")?.addEventListener(
  "change",
  renderProducts
);

// AUTH STATE AND PAGE INITIALIZATION
onAuthStateChanged(auth, async user => {
  currentUser = user;
  updateCartCount();

  try {
    if ($("product-grid")) {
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
          '<div class="empty">Access denied. Admins only.</div>';
        return;
      }

      await Promise.all([
        loadAdminProducts(),
        loadAdminOrders()
      ]);
    }

  } catch (error) {
    const target = $("page-message");

    if (target) {
      message("page-message", error.message, true);
    }

    console.error(error);
  }
});
