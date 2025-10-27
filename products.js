// ===================== PRODUCT DATA GENERATOR =====================
const categories = [
  { name: "Bathroom", folder: "Bathroom", count: 16 },
  { name: "Bedroom", folder: "Bedroom", count: 16 },
  { name: "Dressing", folder: "Dressing", count: 16 },
  { name: "Livingroom", folder: "Livingroom", count: 9 },
];

const PRODUCTS = [];
let idCounter = 1;

categories.forEach(cat => {
  for (let i = 1; i <= cat.count; i++) {
    PRODUCTS.push({
      id: idCounter++,
      name: `${cat.name} Mirror ${i}`,
      category: cat.folder.toLowerCase(),
      price: Number((2500 + Math.floor(Math.random() * 1500)).toFixed(0)),
      desc: `Elegant ${cat.name.toLowerCase()} mirror with fine wooden finish and premium glass clarity.`,
      img: `img/${cat.folder}/${i}.jpg`
    });
  }
});

const productGrid = document.querySelector(".product-grid");

// const productGrid = document.querySelector(".product-grid");
// productGrid.innerHTML += `
//   <div class="col-md-3 mb-4">
//     <div class="card product-card">
//       <img src="${product.image}" class="card-img-top" alt="${product.name}">
//       <div class="card-body">
//         <h5 class="card-title">${product.name}</h5>
//         <p class="price">$${product.price}</p>
//         <div class="btn-group">
//           <button class="btn-view" data-id="${product.id}">View</button>
//           <button class="btn-cart" data-id="${product.id}">Add to Cart</button>
//           <button class="btn-doc" data-id="${product.id}">Download Doc</button>
//         </div>
//       </div>
//     </div>
//   </div>
// `;

// ---------------- CART ----------------
const CART_KEY = "clearReflection_cart_v1";

function loadCart() {
  try {
    const raw = localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to load cart:", e);
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  } catch (e) {
    console.error("Failed to save cart:", e);
  }
}

function addToCart(productId, qty = 1) {
  const cart = loadCart();
  const existing = cart.find(i => i.id === productId);
  if (existing) {
    existing.qty += qty;
  } else {
    const p = PRODUCTS.find(x => x.id === productId);
    if (!p) return;
    cart.push({ id: p.id, name: p.name, price: p.price, img: p.img, qty });
  }
  saveCart(cart);
  renderCartModal(); // update UI
  // show a quick feedback (non-intrusive)
  showToast(`${PRODUCTS.find(p => p.id === productId).name} added to cart`);
}

function removeFromCart(productId) {
  let cart = loadCart();
  cart = cart.filter(i => i.id !== productId);
  saveCart(cart);
  renderCartModal();
}

function updateCartQty(productId, qty) {
  const cart = loadCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty = Math.max(1, Number(qty) || 1);
  saveCart(cart);
  renderCartModal();
}

function cartTotal() {
  const cart = loadCart();
  return cart.reduce((s, it) => s + it.price * it.qty, 0);
}

// Simple toast feedback (small badge)
function showToast(message) {
  let t = document.getElementById("cr-toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "cr-toast";
    t.style.position = "fixed";
    t.style.right = "20px";
    t.style.bottom = "20px";
    t.style.zIndex = 99999;
    document.body.appendChild(t);
  }
  t.innerText = message;
  t.style.background = "#2e2a25";
  t.style.color = "white";
  t.style.padding = "10px 14px";
  t.style.borderRadius = "8px";
  t.style.opacity = "1";
  setTimeout(() => {
    t.style.transition = "opacity 400ms";
    t.style.opacity = "0";
  }, 1200);
}

// ---------------- CART MODAL (inject into DOM) ----------------
function ensureCartModalExists() {
  if (document.getElementById("crCartModal")) return;
  const modalHTML = `
    <div class="modal fade" id="crCartModal" tabindex="-1" aria-labelledby="crCartModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered modal-lg">
        <div class="modal-content" style="border-radius:14px;">
          <div class="modal-header">
            <h5 class="modal-title" id="crCartModalLabel">Your Cart</h5>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <div class="modal-body" id="crCartModalBody">
            <!-- cart items injected here -->
          </div>
          <div class="modal-footer">
            <div class="me-auto">
              <small class="text-muted">Items persist in your browser until you clear the cart.</small>
            </div>
            <button type="button" class="btn btn-secondary" id="crClearCartBtn">Clear Cart</button>
            <button type="button" class="btn btn-outline-primary" data-bs-dismiss="modal">Continue Shopping</button>
            <button type="button" class="btn btn-primary" id="crCheckoutBtn">Checkout</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML("beforeend", modalHTML);

  document.getElementById("crClearCartBtn").addEventListener("click", () => {
    if (!confirm("Clear all items from cart?")) return;
    saveCart([]);
    renderCartModal();
  });

  document.getElementById("crCheckoutBtn").addEventListener("click", () => {
    // close modal then go to checkout page
    const modalEl = document.getElementById("crCartModal");
    const bsModal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
    bsModal.hide();
    // open checkout page
    window.location.href = "checkout.html";
  });
}

function renderCartModal() {
  ensureCartModalExists();
  const body = document.getElementById("crCartModalBody");
  const cart = loadCart();
  if (!body) return;

  if (cart.length === 0) {
    body.innerHTML = `<div class="text-center py-4">
      <p class="mb-0">Your cart is empty.</p>
    </div>`;
    document.getElementById("crCheckoutBtn").disabled = true;
    document.getElementById("crClearCartBtn").disabled = true;
    return;
  }

  document.getElementById("crCheckoutBtn").disabled = false;
  document.getElementById("crClearCartBtn").disabled = false;

  const rows = cart.map(item => {
    const subtotal = item.price * item.qty;
    return `
      <div class="d-flex align-items-center gap-3 mb-3" data-cart-id="${item.id}">
        <img src="${item.img}" alt="${item.name}" style="width:84px;height:64px;object-fit:cover;border-radius:8px;">
        <div class="flex-grow-1">
          <div class="d-flex justify-content-between">
            <div>
              <h6 class="mb-1">${item.name}</h6>
              <div class="text-muted small">PKR ${item.price.toLocaleString()}</div>
            </div>
            <div class="text-end">
              <div class="mb-1">Subtotal</div>
              <div class="fw-bold">PKR ${subtotal.toLocaleString()}</div>
            </div>
          </div>
          <div class="mt-2 d-flex align-items-center gap-2">
            <label class="small mb-0">Qty</label>
            <input type="number" min="1" value="${item.qty}" style="width:80px" class="form-control form-control-sm cr-qty-input" data-id="${item.id}">
            <button class="btn btn-sm btn-outline-danger ms-2 cr-remove-btn" data-id="${item.id}">Remove</button>
          </div>
        </div>
      </div>
    `;
  }).join("");

  const total = cart.reduce((s, it) => s + it.price * it.qty, 0);

  body.innerHTML = `
    <div>${rows}</div>
    <hr>
    <div class="d-flex justify-content-between align-items-center">
      <div>
        <small class="text-muted">Delivery and taxes calculated at checkout</small>
      </div>
      <div>
        <div class="text-muted small">Total</div>
        <div class="h5 mb-0">PKR ${total.toLocaleString()}</div>
      </div>
    </div>
  `;

  // Attach qty change & remove handlers
  body.querySelectorAll(".cr-qty-input").forEach(input => {
    input.addEventListener("change", (e) => {
      updateCartQty(Number(input.dataset.id), Number(input.value));
    });
  });
  body.querySelectorAll(".cr-remove-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      removeFromCart(id);
    });
  });
}

// ---------------- RENDER FUNCTION ----------------
function renderProducts(list) {
  if (!productGrid) return;
  productGrid.innerHTML = "";

  list.forEach(p => {
    const col = document.createElement("div");
    col.className = "col-md-3 col-sm-6 mb-4";

    col.innerHTML = `
      <div class="card product-card h-100">
        <img src="${p.img}" alt="${p.name}" class="card-img-top">
        <div class="p-3 d-flex flex-column" style="flex:1;">
          <h5>${p.name}</h5>
          <p class="text-muted small">${p.desc}</p>
          <div class="mt-auto d-flex justify-content-between align-items-center">
            <p class="fw-bold text-dark mb-0">PKR ${p.price.toLocaleString()}</p>
            <div class="btn-group" role="group" aria-label="actions">
              <button class="btn btn-outline-dark btn-sm" data-view="${p.id}">View</button>
              <button class="btn btn-dark btn-sm ms-1" data-add="${p.id}">Add to Cart</button>
            </div>
          </div>
        </div>
      </div>
    `;
    productGrid.appendChild(col);
  });

  attachCardEvents();
}

// ===================== FILTER FUNCTION =====================
function filterProducts() {
  const searchVal = document.getElementById("searchInput")?.value.toLowerCase() || "";
  const catVal = document.getElementById("categorySelect")?.value.toLowerCase() || "";
  const priceVal = document.getElementById("priceSelect")?.value;
  const sortVal = document.getElementById("sortSelect")?.value;

  let filtered = PRODUCTS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchVal);
    const matchesCat = !catVal || p.category === catVal;
    return matchesSearch && matchesCat;
  });

  // Sort by price
  if (priceVal === "low") filtered.sort((a, b) => a.price - b.price);
  else if (priceVal === "high") filtered.sort((a, b) => b.price - a.price);

  // Sort by name
  if (sortVal === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
  if (sortVal === "price") filtered.sort((a, b) => a.price - b.price);

  renderProducts(filtered);
}

// ===================== VIEW BUTTON HANDLER =====================
function attachCardEvents() {
  // view buttons
  document.querySelectorAll("[data-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-view"));
      const product = PRODUCTS.find(p => p.id === id);
      if (!product) return;

      // Simple preview popup (you can later replace this with a modal)
      const win = window.open("", "_blank");
      win.document.write(`
        <html><head><title>${product.name}</title></head>
        <body style="font-family:Poppins,sans-serif;text-align:center;padding:20px">
          <h1>${product.name}</h1>
          <img src="${product.img}" style="max-width:400px;width:100%;border-radius:12px"/><br><br>
          <p>${product.desc}</p>
          <h3>Price: PKR ${product.price}</h3>
        </body></html>
      `);
    });
  });

  // add to cart buttons
  document.querySelectorAll("[data-add]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-add"));
      addToCart(id, 1);
    });
  });
}
// ================== DOWNLOAD DOC FILE ==================
function downloadMirrorDoc(product) {
  const docContent = `
  CLEAR-REFLECTION MIRROR DETAILS

  Mirror Name: ${product.name}
  Category: ${product.category}
  Price: $${product.price}
  
  Description:
  ${product.description || "No description available."}
  
  Thank you for choosing Clear-Reflection Mirrors!
  `;

  const blob = new Blob([docContent], { type: "application/msword" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = `${product.name.replace(/\s+/g, "_")}_details.doc`;
  link.click();
}

// Listen for download button click
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("btn-doc")) {
    const id = e.target.getAttribute("data-id");
    const product = allProducts.find(p => p.id == id);
    if (product) downloadMirrorDoc(product);
  }
});

// ===================== INIT =====================
document.addEventListener("DOMContentLoaded", () => {
  renderProducts(PRODUCTS);

  // Ensure modal exists and update it
  ensureCartModalExists();
  renderCartModal();

  // Small "Cart" button in header (floating) to open cart modal:
  if (!document.getElementById("crOpenCartBtn")) {
    const cartBtn = document.createElement("button");
    cartBtn.id = "crOpenCartBtn";
    cartBtn.type = "button";
    cartBtn.className = "btn btn-dark";
    cartBtn.style.position = "fixed";
    cartBtn.style.right = "20px";
    cartBtn.style.bottom = "80px";
    cartBtn.style.zIndex = 99998;
    cartBtn.style.borderRadius = "50%";
    cartBtn.style.width = "56px";
    cartBtn.style.height = "56px";
    cartBtn.innerHTML = `<span style="font-size:18px;">🛒</span>`;
    document.body.appendChild(cartBtn);
    cartBtn.addEventListener("click", () => {
      renderCartModal();
      const modalEl = document.getElementById("crCartModal");
      const bsModal = bootstrap.Modal.getOrCreateInstance(modalEl);
      bsModal.show();
    });
  }

  // ✅ Safely attach event listeners (prevent null errors)
  const categorySelect = document.getElementById("categorySelect");
  const priceSelect = document.getElementById("priceSelect");
  const searchInput = document.getElementById("searchInput");
  const sortSelect = document.getElementById("sortSelect");

  if (categorySelect) categorySelect.addEventListener("change", filterProducts);
  if (priceSelect) priceSelect.addEventListener("change", filterProducts);
  if (searchInput) searchInput.addEventListener("input", filterProducts);
  if (sortSelect) sortSelect.addEventListener("change", filterProducts);
});

// const categories = [
//   { name: "Bathroom", folder: "Bathroom", count: 16 },
//   { name: "Bedroom", folder: "Bedroom", count: 16 },
//   { name: "Dressing", folder: "Dressing", count: 16 },
//   { name: "Livingroom", folder: "Livingroom", count: 9 },
// ];

// const PRODUCTS = [];
// let idCounter = 1;

// categories.forEach(cat => {
//   for (let i = 1; i <= cat.count; i++) {
//     PRODUCTS.push({
//       id: idCounter++,
//       name: `${cat.name} Mirror ${i}`,
//       category: cat.folder.toLowerCase(),
//       price: (2500 + Math.floor(Math.random() * 1500)).toFixed(0),
//       desc: `Elegant ${cat.name.toLowerCase()} mirror with fine wooden finish and premium glass clarity.`,
//       img: `img/${cat.folder}/${i}.jpg`
//     });
//   }
// });

// const productGrid = document.querySelector(".product-grid");

// // ===================== RENDER FUNCTION =====================
// function renderProducts(list) {
//   if (!productGrid) return;
//   productGrid.innerHTML = "";

//   list.forEach(p => {
//     const col = document.createElement("div");
//     col.className = "col-md-3 col-sm-6 mb-4";

//     col.innerHTML = `
//       <div class="card product-card h-100">
//         <img src="${p.img}" alt="${p.name}" class="card-img-top">
//         <div class="p-3">
//           <h5>${p.name}</h5>
//           <p class="text-muted small">${p.desc}</p>
//           <div class="d-flex justify-content-between align-items-center">
//             <p class="fw-bold text-dark">PKR ${p.price}</p>
//             <button class="btn btn-outline-dark btn-sm" data-view="${p.id}">View</button>
        
//           </div>
//         </div>
//       </div>
//     `;
//     productGrid.appendChild(col);
//   });

//   attachCardEvents();
// }

// // ===================== FILTER FUNCTION =====================
// function filterProducts() {
//   const searchVal = document.getElementById("searchInput")?.value.toLowerCase() || "";
//   const catVal = document.getElementById("categorySelect")?.value.toLowerCase() || "";
//   const priceVal = document.getElementById("priceSelect")?.value;
//   const sortVal = document.getElementById("sortSelect")?.value;

//   let filtered = PRODUCTS.filter(p => {
//     const matchesSearch = p.name.toLowerCase().includes(searchVal);
//     const matchesCat = !catVal || p.category === catVal;
//     return matchesSearch && matchesCat;
//   });

//   // Sort by price
//   if (priceVal === "low") filtered.sort((a, b) => a.price - b.price);
//   else if (priceVal === "high") filtered.sort((a, b) => b.price - a.price);

//   // Sort by name
//   if (sortVal === "name") filtered.sort((a, b) => a.name.localeCompare(b.name));
//   if (sortVal === "price") filtered.sort((a, b) => a.price - b.price);

//   renderProducts(filtered);
// }

// // ===================== VIEW BUTTON HANDLER =====================
// function attachCardEvents() {
//   document.querySelectorAll("[data-view]").forEach(btn => {
//     btn.addEventListener("click", () => {
//       const id = Number(btn.getAttribute("data-view"));
//       const product = PRODUCTS.find(p => p.id === id);
//       if (!product) return;

//       // Simple preview popup (you can later replace this with a modal)
//       const win = window.open("", "_blank");
//       win.document.write(`
//         <html><head><title>${product.name}</title></head>
//         <body style="font-family:Poppins,sans-serif;text-align:center;padding:20px">
//           <h1>${product.name}</h1>
//           <img src="${product.img}" style="max-width:400px;width:100%;border-radius:12px"/><br><br>
//           <p>${product.desc}</p>
//           <h3>Price: PKR ${product.price}</h3>
//         </body></html>
//       `);
//     });
//   });
// }

// // ===================== INIT =====================
// document.addEventListener("DOMContentLoaded", () => {
//   renderProducts(PRODUCTS);

//   // ✅ Safely attach event listeners (prevent null errors)
//   const categorySelect = document.getElementById("categorySelect");
//   const priceSelect = document.getElementById("priceSelect");
//   const searchInput = document.getElementById("searchInput");
//   const sortSelect = document.getElementById("sortSelect");

//   if (categorySelect) categorySelect.addEventListener("change", filterProducts);
//   if (priceSelect) priceSelect.addEventListener("change", filterProducts);
//   if (searchInput) searchInput.addEventListener("input", filterProducts);
//   if (sortSelect) sortSelect.addEventListener("change", filterProducts);
// });
