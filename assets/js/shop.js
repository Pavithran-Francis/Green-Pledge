// Product list and the cart drawer.
const drawer = document.getElementById("cart");
const cartList = document.getElementById("cartLines");
const openCart = document.getElementById("openCart");
const cartStatus = document.getElementById("cartStatus");

function drawCart() {
  Cart.render(cartList, drawCart);
  const empty = Cart.count() === 0;
  openCart.textContent = `Cart (${Cart.count()})`;
  document.getElementById("cartTotal").textContent = GP.rupees(Cart.total());
  document.getElementById("cartEmpty").hidden = !empty;
  document.getElementById("cartFoot").hidden = empty;
  cartList.hidden = empty;
}

document.getElementById("products").append(...products.map(product => {
  const price = GP.el("span", { className: "price" });
  const form = GP.el("form", {});
  let select = null;

  if (product.choices) {
    select = GP.el("select", { id: `choice${product.id}` },
      ...product.choices.map((choice, index) => GP.el("option", { value: index, textContent: choice.label })));
    form.append(GP.el("div", { className: "field" },
      GP.el("label", { htmlFor: select.id, textContent: product.option }), select));
  }
  const chosen = () => (select ? Number(select.value) : null);
  const drawPrice = () => {
    price.textContent = GP.rupees(Cart.details({ id: product.id, choice: chosen() }).price);
  };
  if (select) select.addEventListener("change", drawPrice);
  drawPrice();

  form.append(GP.el("button", { className: "btn", textContent: "Add to cart", ariaLabel: `Add to cart: ${product.name}` }));
  form.addEventListener("submit", event => {
    event.preventDefault();
    Cart.add(product.id, chosen());
    drawCart();
    cartStatus.textContent = `${product.name} added to cart.`;
    drawer.showModal();
  });

  return GP.el("li", { className: "product" },
    GP.el("img", { src: `../assets/images/products/${product.image}.webp`, alt: "", loading: "lazy", className: product.fill ? "fill" : "" }),
    GP.el("div", { className: "product-title" }, GP.el("h2", { textContent: product.name, style: "font-size:1.3125rem" }), price),
    GP.el("p", { textContent: product.text }),
    form);
}));

openCart.addEventListener("click", () => drawer.showModal());
document.getElementById("closeCart").addEventListener("click", () => drawer.close());
drawer.addEventListener("click", event => { if (event.target === drawer) drawer.close(); });
drawCart();
