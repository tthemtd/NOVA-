// NOVA Restaurant — edit this number to your WhatsApp number, including country code.
const WHATSAPP_NUMBER = ""; // Example format: 213555123456 (digits only)

const products = {
  classic: { name: "Classic Burger", price: 900 },
  pizza: { name: "Golden Pizza", price: 1200 },
  salad: { name: "Garden Salad", price: 650 },
  double: { name: "Double Smash", price: 1300 },
  spicy: { name: "Spicy Slice", price: 1400 },
  avocado: { name: "Avocado Bowl", price: 850 }
};

let cart = JSON.parse(localStorage.getItem("novaCart") || "{}");
const $ = (selector) => document.querySelector(selector);
const money = (amount) => `${amount.toLocaleString("en-US")} DA`;

function saveCart() {
  localStorage.setItem("novaCart", JSON.stringify(cart));
  renderCart();
}
function cartQuantity() {
  return Object.values(cart).reduce((sum, quantity) => sum + quantity, 0);
}
function renderCart() {
  $("#cartCount").textContent = cartQuantity();
  const entries = Object.entries(cart).filter(([id, qty]) => products[id] && qty > 0);
  const container = $("#cartItems");
  if (!entries.length) {
    container.innerHTML = '<p class="empty-cart">Your cart is empty. Add something delicious!</p>';
  } else {
    container.innerHTML = entries.map(([id, qty]) => {
      const item = products[id];
      return `<div class="cart-row">
        <div><strong>${item.name}</strong><small>${money(item.price)} each</small></div>
        <div class="qty-controls"><button data-action="minus" data-id="${id}" aria-label="Decrease">−</button><span>${qty}</span><button data-action="plus" data-id="${id}" aria-label="Increase">+</button></div>
        <button class="remove-item" data-action="remove" data-id="${id}" aria-label="Remove item">×</button>
      </div>`;
    }).join("");
  }
  const total = entries.reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);
  $("#cartTotal").textContent = money(total);
}
function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}
function openCart() {
  $("#cartOverlay").classList.add("open");
  $("#cartOverlay").setAttribute("aria-hidden", "false");
}
function closeCart() {
  $("#cartOverlay").classList.remove("open");
  $("#cartOverlay").setAttribute("aria-hidden", "true");
}

document.querySelectorAll(".add-button").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.id;
    cart[id] = (cart[id] || 0) + 1;
    saveCart();
    showToast(`${products[id].name} added to cart!`);
  });
});
$("#openCart").addEventListener("click", openCart);
$("#closeCart").addEventListener("click", closeCart);
$("#cartOverlay").addEventListener("click", event => {
  if (event.target === $("#cartOverlay")) closeCart();
});
$("#cartItems").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { id, action } = button.dataset;
  if (action === "plus") cart[id] = (cart[id] || 0) + 1;
  if (action === "minus") cart[id] = Math.max(0, (cart[id] || 0) - 1);
  if (action === "remove" || cart[id] === 0) delete cart[id];
  saveCart();
});
$("#filters").addEventListener("click", event => {
  const button = event.target.closest(".filter");
  if (!button) return;
  document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  document.querySelectorAll(".food-card").forEach(card => {
    card.hidden = button.dataset.filter !== "all" && card.dataset.category !== button.dataset.filter;
  });
});
$("#menuToggle").addEventListener("click", () => $("#mainNav").classList.toggle("open"));
document.querySelectorAll("#mainNav a").forEach(link => link.addEventListener("click", () => $("#mainNav").classList.remove("open")));

function sendWhatsApp(message) {
  if (!WHATSAPP_NUMBER) {
    showToast("Add your WhatsApp number in script.js first.");
    return;
  }
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
}
$("#checkoutButton").addEventListener("click", () => {
  const entries = Object.entries(cart).filter(([id, qty]) => products[id] && qty > 0);
  if (!entries.length) {
    showToast("Your cart is empty.");
    return;
  }
  const lines = entries.map(([id, qty]) => `${products[id].name} x${qty} — ${money(products[id].price * qty)}`);
  const total = entries.reduce((sum, [id, qty]) => sum + products[id].price * qty, 0);
  sendWhatsApp(`Hello NOVA! I would like to order:\n${lines.join("\n")}\n\nTotal: ${money(total)}`);
});
$("#reserveButton").addEventListener("click", event => {
  event.preventDefault();
  sendWhatsApp("Hello NOVA! I would like to ask about making a reservation.");
});
document.addEventListener("keydown", event => { if (event.key === "Escape") closeCart(); });
renderCart();
