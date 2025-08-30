
(() => {
  const $ = (sel) => document.querySelector(sel);
  const LS_USERS = "users";
  const LS_CURRENT_USER = "currentUser";

 
  const PRODUCTS = [
    { id: 1,  name: "Amber Oud",        price: 79, audience: "Men",    category: "Perfume",   image: "images/at1.png" },
    { id: 2,  name: "Vanilla Bloom",    price: 69, audience: "Women",  category: "Perfume",   image: "images/pr1.png" },
    { id: 3,  name: "Citrus Fresh",     price: 59, audience: "Unisex", category: "Perfume",   image: "images/at3.png" },
    { id: 4,  name: "Noir Intense",     price: 95, audience: "Men",    category: "Perfume",   image: "images/at3.png" },
    { id: 5,  name: "Classic Steel",    price: 120, audience: "Men",   category: "Watch",     image: "images/featured1.png" },
    { id: 6,  name: "Rose Gold Petite", price: 135, audience: "Women", category: "Watch",     image: "images/product1.png" },
    { id: 7,  name: "Minimal Black",    price: 110, audience: "Unisex",category: "Watch",     image: "images/new2.png" },
    { id: 8,  name: "Diamond Halo",     price: 260, audience: "Women", category: "Ring",      image: "images/aces-slide-img1.jpg" },
    { id: 9,  name: "Onyx Signet",      price: 180, audience: "Men",   category: "Ring",      image: "images/ring2.webp" },
    { id: 10, name: "Pearl Grace",      price: 220, audience: "Women", category: "Necklace",  image: "images/Love-Girl-Necklace.webp" },
    { id: 11, name: "Cross Pendant",    price: 140, audience: "Men",   category: "Necklace",  image: "images/necklaces.webp" },
    { id: 12, name: "Leather Cuff",     price: 90,  audience: "Men",   category: "Bracelet",  image: "images/bracelet3.webp" },
    { id: 13, name: "Charm Dainty",     price: 85,  audience: "Women", category: "Bracelet",  image: "images/bracelet2.webp" },
    { id: 14, name: "Stud Solitaire",   price: 150, audience: "Women", category: "Earrings",  image: "images/Luxy-Earrings.webp" },
    { id: 15, name: "Hoop Bold",        price: 130, audience: "Unisex",category: "Earrings",  image: "images/earring3.webp" },
  ];

  const getUsers = () => JSON.parse(localStorage.getItem(LS_USERS) || "[]");
  const setUsers = (u) => localStorage.setItem(LS_USERS, JSON.stringify(u));
  const getCurrentUser = () => JSON.parse(localStorage.getItem(LS_CURRENT_USER) || "null");
  const setCurrentUser = (user) => {
    if (user) localStorage.setItem(LS_CURRENT_USER, JSON.stringify(user));
    else localStorage.removeItem(LS_CURRENT_USER);
    refreshAuthUI();
    refreshCartCount();
  };

  function register(name, email, password) {
    const users = getUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("This email is already registered.");
    }
    users.push({ name, email, password });
    setUsers(users);
  }

  function login(email, password) {
    const users = getUsers();
    const u = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!u) throw new Error("Invalid email or password.");
    setCurrentUser({ name: u.name, email: u.email });
  }

  function logout() { setCurrentUser(null); }

  function refreshAuthUI() {
    const user = getCurrentUser();
    const navLogin = $("#navLoginLink");
    const navRegister = $("#navRegisterLink");
    const navUserName = $("#navUserName");
    const logoutBtn = $("#logoutBtn");
    if (navLogin)    navLogin.style.display = user ? "none" : "";
    if (navRegister) navRegister.style.display = user ? "none" : "";
    if (navUserName){
      navUserName.textContent = user ? `Hi, ${user.name}` : "";
      navUserName.style.display = user ? "" : "none";
    }
    if (logoutBtn){
      logoutBtn.style.display = user ? "" : "none";
      logoutBtn.onclick = () => logout();
    }
  }

  const cartKey = () => {
    const u = getCurrentUser();
    return `cart_${u?.email || "_guest_"}`;
  };
  const getCart = () => JSON.parse(localStorage.getItem(cartKey()) || "[]");
  const setCart = (items) => {
    localStorage.setItem(cartKey(), JSON.stringify(items));
    refreshCartCount();
  };
  const refreshCartCount = () => {
    const el = $("#cartCount");
    if (!el) return;
    const count = getCart().reduce((s, it) => s + it.qty, 0);
    el.textContent = String(count);
  };

  function addToCart(product, qty = 1) {
    const items = getCart();
    const idx = items.findIndex(it => it.id === product.id);
    if (idx >= 0) items[idx].qty += qty;
    else items.push({ id: product.id, name: product.name, price: product.price, image: product.image, audience: product.audience, category: product.category, qty });
    setCart(items);
  }

  const productsContainer = $("#productsContainer");
  const searchInput = $("#searchInput");
  const audienceSelect = $("#audienceSelect");
  const categorySelect = $("#categorySelect");
  const minPriceInput = $("#minPrice");
  const maxPriceInput = $("#maxPrice");

  function toCurrency(n){ return new Intl.NumberFormat("en", {style:"currency", currency:"USD"}).format(n); }
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));

  function renderProducts(list){
    if (!productsContainer) return;
    if (!list.length){
      productsContainer.innerHTML = `<div class="col-12 text-center text-white-50 py-5">No products match your search/filters.</div>`;
      return;
    }
    productsContainer.innerHTML = list.map(p => `
      <div class="col-12 col-sm-6 col-md-4 col-lg-3 d-flex">
        <div class="card mb-4 flex-fill shadow-sm fade-in">
          <img src="${p.image}" class="card-img-top" alt="${escapeHtml(p.name)}" onerror="this.src='images/placeholder.jpg'">
          <div class="card-body d-flex flex-column">
            <h5 class="card-title">${escapeHtml(p.name)}</h5>
            <p class="card-text mb-1">
              <span class="badge me-1">${escapeHtml(p.category)}</span>
              <span class="badge">${escapeHtml(p.audience)}</span>
            </p>
            <p class="fw-bold mb-3">${toCurrency(p.price)}</p>
            <div class="mt-auto d-flex align-items-center justify-content-between">
              <button class="btn btn-outline-danger btn-sm" data-action="add-to-cart" data-id="${p.id}">
                <i class="bi bi-heart-fill me-1"></i> Add to Cart
              </button>
              <a href="cart.html" class="btn btn-danger btn-sm glow">Go to Cart</a>
            </div>
          </div>
        </div>
      </div>
    *`).join("").replace(/\*\`/g,""); 
  }

  function applyFilters(){
    const term = (searchInput?.value || "").toLowerCase().trim();
    const aud  = audienceSelect?.value || "";
    const cat  = categorySelect?.value || "";
    const minP = minPriceInput?.value ? parseFloat(minPriceInput.value) : -Infinity;
    const maxP = maxPriceInput?.value ? parseFloat(maxPriceInput.value) : Infinity;

    const filtered = PRODUCTS.filter(p => {
      const name = p.name.toLowerCase();
      const audience = p.audience;
      const category = p.category;
      const priceNum = Number(p.price);

      const matchText   = !term || name.includes(term);
      const matchAud    = !aud || audience === aud;
      const matchCat    = !cat || category === cat;
      const matchPrice  = !Number.isNaN(priceNum) && priceNum >= minP && priceNum <= maxP;

      return matchText && matchAud && matchCat && matchPrice;
    });
    renderProducts(filtered);
  }

  if (productsContainer){
    productsContainer.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action='add-to-cart']");
      if (!btn) return;
      const id = parseInt(btn.dataset.id, 10);
      const product = PRODUCTS.find(p => p.id === id);
      if (product){
        addToCart(product, 1);
        btn.classList.add("active");
        setTimeout(() => btn.classList.remove("active"), 600);
      }
    });
  }

  const cartItemsContainer = $("#cartItemsContainer");
  const cartTotalEl = $("#cartTotal");

  function renderCart(){
    if (!cartItemsContainer) return;
    const items = getCart();
    if (!items.length){
      cartItemsContainer.innerHTML = `
        <div class="glassy p-4 rounded-4 text-center text-white-50">
          Your cart is empty. Add products from the <a href="index.html" class="text-white">home page</a>.
        </div>`;
      if (cartTotalEl) cartTotalEl.textContent = toCurrency(0);
      return;
    }
    cartItemsContainer.innerHTML = items.map(it => `
      <div class="card mb-3 shadow-sm" data-id="${it.id}">
        <div class="card-body d-flex gap-3 align-items-center">
          <img src="${it.image}" alt="${escapeHtml(it.name)}" class="rounded" style="width:80px;height:80px;object-fit:cover;" onerror="this.src='images/placeholder.jpg'">
          <div class="flex-grow-1">
            <div class="fw-bold">${escapeHtml(it.name)}</div>
            <div class="text-white-50 small">${escapeHtml(it.category)} • ${escapeHtml(it.audience)}</div>
            <div class="mt-2">${toCurrency(it.price)}</div>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button class="btn btn-outline-light btn-sm" data-action="decrease">-</button>
            <input type="number" class="form-control form-control-sm" style="width:80px" value="${it.qty}" min="1" data-action="qty-input">
            <button class="btn btn-outline-light btn-sm" data-action="increase">+</button>
          </div>
          <button class="btn btn-outline-danger btn-sm ms-2" data-action="remove">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      </div>
    `).join("");
    updateCartTotal();
  }

  function updateCartTotal(){
    if (!cartTotalEl) return;
    const total = getCart().reduce((s, it) => s + it.price * it.qty, 0);
    cartTotalEl.textContent = toCurrency(total);
  }

  if (cartItemsContainer){
    cartItemsContainer.addEventListener("click", (e) => {
      const card = e.target.closest(".card[data-id]");
      if (!card) return;
      const id = parseInt(card.dataset.id, 10);
      const actionBtn = e.target.closest("[data-action]");
      if (!actionBtn) return;
      const action = actionBtn.dataset.action;

      const items = getCart();
      const idx = items.findIndex(it => it.id === id);
      if (idx < 0) return;

      if (action === "increase") {
        items[idx].qty += 1;
      } else if (action === "decrease") {
        items[idx].qty = Math.max(1, items[idx].qty - 1);
      } else if (action === "remove") {
        items.splice(idx, 1);
      }
      setCart(items);
      renderCart();
    });

    cartItemsContainer.addEventListener("change", (e) => {
      const input = e.target.closest("input[data-action='qty-input']");
      if (!input) return;
      const card = e.target.closest(".card[data-id]");
      if (!card) return;
      const id = parseInt(card.dataset.id, 10);

      const items = getCart();
      const idx = items.findIndex(it => it.id === id);
      if (idx < 0) return;

      const val = Math.max(1, parseInt(input.value || "1", 10));
      items[idx].qty = val;
      setCart(items);
      updateCartTotal();
    });
  }

  const loginForm = $("#loginForm");
  const regForm = $("#registerForm");

  if (loginForm){
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = $("#loginEmail")?.value?.trim() || "";
      const pass  = $("#loginPassword")?.value || "";
      try{
        login(email, pass);
        window.location.href = "index.html";
      }catch(err){
        alert(err.message || "Login failed.");
      }
    });
  }

  if (regForm){
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name  = $("#registerName")?.value?.trim() || "";
      const email = $("#registerEmail")?.value?.trim() || "";
      const pass  = $("#registerPassword")?.value || "";
      if (!name || !email || !pass){
        alert("Please fill in all fields.");
        return;
      }
      try{
        register(name, email, pass);
        alert("Account created. You can now log in.");
        window.location.href = "login.html";
      }catch(err){
        alert(err.message || "Registration failed.");
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    refreshAuthUI();
    refreshCartCount();
    if (productsContainer){
      renderProducts(PRODUCTS);
      [$("#searchInput"), $("#audienceSelect"), $("#categorySelect"), $("#minPrice"), $("#maxPrice")]
        .filter(Boolean).forEach(el => el.addEventListener("input", applyFilters));
    }
    if (cartItemsContainer){
      renderCart();
    }
  });

  function applyFilters(){
    const term = (searchInput?.value || "").toLowerCase().trim();
    const aud  = audienceSelect?.value || "";
    const cat  = categorySelect?.value || "";
    const minP = minPriceInput?.value ? parseFloat(minPriceInput.value) : -Infinity;
    const maxP = maxPriceInput?.value ? parseFloat(maxPriceInput.value) : Infinity;

    const filtered = PRODUCTS.filter(p => {
      const name = p.name.toLowerCase();
      const priceNum = Number(p.price);

      const matchText   = !term || name.includes(term);
      const matchAud    = !aud || p.audience === aud;
      const matchCat    = !cat || p.category === cat;
      const matchPrice  = !Number.isNaN(priceNum) && priceNum >= minP && priceNum <= maxP;

      return matchText && matchAud && matchCat && matchPrice;
    });
    renderProducts(filtered);
  }
})();
