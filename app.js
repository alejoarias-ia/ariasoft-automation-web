"use strict";

const byId = id => document.getElementById(id);
const money = new Intl.NumberFormat("es-CO", {
  style: "currency", currency: "COP", maximumFractionDigits: 0
});
const products = [
  { name: "Hamburguesa clásica", price: 18000 },
  { name: "Pizza margarita", price: 28000 },
  { name: "Limonada", price: 7000 }
];
const workflow = [
  { label: "Pedido confirmado" },
  { label: "Pago verificado", action: "Verificar pago" },
  { label: "En preparación", action: "Iniciar preparación" },
  { label: "Pedido listo", action: "Marcar como listo" },
  { label: "En camino", action: "Marcar en camino", deliveryOnly: true },
  { label: "Entregado", action: "Marcar como entregado" }
];
const delivery = byId("delivery");
const form = byId("order-form");
let current = -1;

const quantities = products.map((product, index) => {
  const row = document.createElement("div");
  row.className = "product";
  const label = document.createElement("label");
  const name = document.createElement("strong");
  const price = document.createElement("span");
  name.textContent = product.name;
  price.textContent = money.format(product.price);
  label.append(name, price);
  label.htmlFor = `qty-${index}`;
  const input = document.createElement("input");
  Object.assign(input, {
    id: label.htmlFor, type: "number", min: "0", max: "99", step: "1",
    inputMode: "numeric", defaultValue: "0", required: true
  });
  row.append(label, input);
  byId("products").append(row);
  return input;
});

function render() {
  const route = workflow.filter(step => !step.deliveryOnly || delivery.value === "delivery");
  const valid = quantities.every(input => input.validity.valid);
  const subtotal = products.reduce((sum, product, index) =>
    sum + product.price * (quantities[index].valueAsNumber || 0), 0);
  const fee = subtotal > 0 && delivery.value === "delivery" ? 5000 : 0;
  byId("total").textContent = valid ? money.format(subtotal + fee) : "—";
  byId("confirm").disabled = current >= 0 || !valid || subtotal <= 0;
  byId("order-fields").disabled = current >= 0;
  const status = route[current]?.label || "Arma tu pedido para comenzar.";
  if (byId("status").textContent !== status) byId("status").textContent = status;
  byId("steps").replaceChildren(...route.map((step, index) => {
    const item = document.createElement("li");
    item.textContent = step.label;
    if (index <= current) item.classList.add("completed");
    if (index === current) item.setAttribute("aria-current", "step");
    return item;
  }));
  const next = byId("next");
  next.hidden = current < 0 || current >= route.length - 1;
  next.textContent = next.hidden ? "" : route[current + 1].action;
}

form.addEventListener("input", render);
form.addEventListener("change", render);
form.addEventListener("submit", event => {
  event.preventDefault();
  if (byId("confirm").disabled) return;
  current = 0;
  render();
  byId("next").focus();
});
byId("next").addEventListener("click", () => {
  if (byId("next").hidden) return;
  current++;
  render();
  if (byId("next").hidden) byId("reset").focus();
});
byId("reset").addEventListener("click", () => {
  form.reset();
  current = -1;
  render();
  quantities[0].focus();
});
render();

function contact(channel, value, href, label) {
  if (!value) return;
  const link = byId(`${channel}-link`);
  link.href = href;
  link.textContent = label;
  link.hidden = false;
  byId(`${channel}-empty`).hidden = true;
}
const settings = window.ariaSoftContact || {};
const email = String(settings.email || "").trim();
const whatsapp = String(settings.whatsapp || "").replace(/[\s()+-]/g, "");
if (/^[\w.%+-]+@[\w.-]+\.[a-z]{2,}$/i.test(email)) {
  contact("email", email, `mailto:${email}`, email);
}
if (/^[1-9]\d{6,14}$/.test(whatsapp)) {
  contact("whatsapp", whatsapp, `https://wa.me/${whatsapp}`, "Abrir WhatsApp");
}
const logo = document.querySelector(".brand-mark img");
function showLogo() {
  if (!logo.naturalWidth) return;
  logo.hidden = false;
  logo.nextElementSibling.hidden = true;
}
logo.addEventListener("load", showLogo);
if (logo.complete) showLogo();
