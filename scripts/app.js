// scripts/app.js

/* Helpers */
function $(s){ return document.querySelector(s); }
function qs(s){ return document.querySelectorAll(s); }

/* Cart helpers */
function getCart(){ return JSON.parse(localStorage.getItem('cart')||'[]'); }
function saveCart(c){ localStorage.setItem('cart', JSON.stringify(c)); }

function addToCart(productId, qty = 1){
  const prod = PRODUCTS.find(p=>p.id===productId);
  if(!prod) return;
  const cart = getCart();
  const existing = cart.find(i=>i.id===productId);
  if(existing) existing.quantity += qty;
  else cart.push({ id: prod.id, name: prod.name, price: prod.price, quantity: qty });
  saveCart(cart);
  alert(prod.name + " added to cart");
}

/* Render header user/cart status (call on each page) */
function renderHeaderInfo(){
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const cart = getCart();
  const cartCount = cart.reduce((s,i)=>s+i.quantity,0);
  const userEl = document.getElementById('nav-user');
  const cartEl = document.getElementById('nav-cart');
  if(userEl) userEl.textContent = user ? `${user.name}` : 'Login';
  if(cartEl) cartEl.textContent = `Cart (${cartCount})`;
}

/* PRODUCTS PAGE rendering */
function renderProductsList(containerSelector){
  const container = document.querySelector(containerSelector);
  if(!container) return;
  container.innerHTML = '';
  PRODUCTS.forEach(p=>{
    const div = document.createElement('div');
    div.className = 'card';
    div.innerHTML = `
      <img src="${p.image}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>${p.brand}</p>
      <p class="price">₹${p.price}</p>
      <div class="row">
        <button onclick="location.href='product.html?id=${p.id}'">View</button>
        <button onclick="addToCart('${p.id}',1)" class="cart-btn">Add to Cart</button>
      </div>
    `;
    container.appendChild(div);
  });
}

/* PRODUCT DETAIL page */
function renderProductDetail(){
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p) { document.getElementById('product-root').innerHTML = '<p>Product not found.</p>'; return; }
  const root = document.getElementById('product-root');
  root.innerHTML = `
    <div class="product-detail">
      <img src="${p.image}" alt="${p.name}">
      <div class="product-info">
        <h2>${p.name}</h2>
        <p><strong>Brand:</strong> ${p.brand}</p>
        <p>${p.desc}</p>
        <p class="price">₹${p.price}</p>
        <div class="form-row" style="max-width:320px; margin-top:12px;">
          <input id="qtyInput" type="number" min="1" value="1">
          <button onclick="addToCart('${p.id}', parseInt(document.getElementById('qtyInput').value||1))" class="cart-btn">Add to Cart</button>
        </div>
      </div>
    </div>
  `;
}

/* CART PAGE rendering */
function renderCartPage(){
  const cart = getCart();
  const root = document.getElementById('cart-root');
  if(!root) return;
  if(cart.length===0){ 
    root.innerHTML = '<p class="center">Your cart is empty. Go to <a href="products.html">Products</a></p>'; 
    renderHeaderInfo(); 
    return; 
  }
  let html = '<div class="grid">';
  cart.forEach((it, idx)=>{
    html += `<div class="card">
      <h3>${it.name}</h3>
      <p>Price: ₹${it.price}</p>
      <div class="row" style="justify-content:center; margin-top:8px;">
        <button onclick="updateQty(${idx}, ${it.quantity-1})">-</button>
        <input type="text" value="${it.quantity}" style="width:40px; text-align:center;" readonly>
        <button onclick="updateQty(${idx}, ${it.quantity+1})">+</button>
      </div>
      <p style="margin-top:10px;"><strong>Total: ₹${it.price*it.quantity}</strong></p>
      <button onclick="removeCartItem(${idx})" class="remove-btn">Remove</button>
    </div>`;
  });
  html += `</div>
  <div style="text-align:center; margin-top:18px;">
    <button onclick="proceedToCheckout()" class="cart-btn">Proceed to Checkout</button>
  </div>`;
  root.innerHTML = html;
  renderHeaderInfo();
}

function updateQty(index, newQty){
  const cart = getCart();
  if(newQty<=0) { cart.splice(index,1); }
  else cart[index].quantity = newQty;
  saveCart(cart);
  renderCartPage();
  renderHeaderInfo();
}
function removeCartItem(index){
  const cart = getCart();
  cart.splice(index,1);
  saveCart(cart);
  renderCartPage();
  renderHeaderInfo();
}

/* PROCEED TO CHECKOUT */
function proceedToCheckout(){
  const user = JSON.parse(localStorage.getItem('user')||'null');
  if(!user){ alert("Please login first."); location.href='login.html'; return; }

  const cart = getCart();
  if(cart.length === 0){ alert("Cart is empty."); location.href='products.html'; return; }

  // Save cart as lastOrder for checkout/invoice pages
  const lastOrder = {
    id: "INV" + Date.now(),
    date: new Date().toLocaleString(),
    items: cart
  };
  localStorage.setItem('lastOrder', JSON.stringify(lastOrder));

  // Go to checkout page
  location.href = 'checkout.html';
}

/* LOGIN */
function doLogin(){
  const name = document.getElementById('login-name').value.trim();
  const phone = document.getElementById('login-phone').value.trim();
  if(!name) { alert('Enter name'); return; }
  localStorage.setItem('user', JSON.stringify({ name, phone }));
  alert('Login success');
  location.href = 'index.html';
}
function doLogout(){
  localStorage.removeItem('user');
  renderHeaderInfo();
  alert('Logged out');
}

/* INIT call on each page */
document.addEventListener('DOMContentLoaded', ()=>{
  window.PRODUCTS = window.PRODUCTS || (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []);
  renderHeaderInfo();
});
