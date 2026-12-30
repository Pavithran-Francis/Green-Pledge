// Products and the cart, shared by the shop and the checkout.
// To add a product, add an entry here. A choice can set its own price.
const products = [
  { id: 1, name: "Donation to our goal", image: "donation", text: "Goes towards Green Pledge climate projects.",
    option: "Amount", choices: [{ label: "Rs. 1,000", price: 1000 }, { label: "Rs. 2,500", price: 2500 }, { label: "Rs. 5,000", price: 5000 }] },
  { id: 2, name: "Gift card", image: "gift-card", text: "Let someone else pick from the shop.",
    option: "Value", choices: [{ label: "Rs. 500", price: 500 }, { label: "Rs. 1,000", price: 1000 }, { label: "Rs. 2,500", price: 2500 }] },
  { id: 3, name: "Wooden bracelets", image: "wooden-bracelets", fill: true, text: "A pair of beaded bracelets in natural wood.", price: 1500,
    option: "Size", choices: [{ label: "Small" }, { label: "Medium" }, { label: "Large" }] },
  { id: 4, name: "Reusable jute bag", image: "jute-bag", text: "A sturdy shopping bag to replace plastic ones.", price: 750,
    option: "Trim", choices: [{ label: "Yellow" }, { label: "Blue" }, { label: "Red" }] },
  { id: 5, name: "Eco-friendly dental kit", image: "dental-kit", text: "A biodegradable toothbrush with toothpaste tablets.", price: 1000 },
  { id: 6, name: "Recycled gift box", image: "gift-box", fill: true, text: "A mixed box of recycled and reusable accessories.", price: 5000 }
];

const Cart = {
  // Each line is { id, choice, quantity }. Prices always come from the list above.
  lines: GP.load("cart", []),

  clean() {
    if (!Array.isArray(this.lines)) this.lines = [];
    this.lines = this.lines.filter(line => {
      const product = line && products.find(p => p.id === line.id);
      return product && Number.isInteger(line.quantity) && line.quantity > 0 &&
        (!product.choices || product.choices[line.choice]);
    });
  },
  details(line) {
    const product = products.find(p => p.id === line.id);
    const choice = product.choices ? product.choices[line.choice] : null;
    return {
      name: product.name,
      option: choice ? `${product.option}: ${choice.label}` : "",
      price: choice && choice.price ? choice.price : product.price,
      image: `../assets/images/products/${product.image}.webp`
    };
  },
  add(id, choice) {
    const line = this.lines.find(l => l.id === id && l.choice === choice);
    if (line) line.quantity++;
    else this.lines.push({ id, choice, quantity: 1 });
    GP.save("cart", this.lines);
  },
  change(line, by) {
    line.quantity += by;
    if (line.quantity < 1) this.lines = this.lines.filter(l => l !== line);
    GP.save("cart", this.lines);
  },
  empty() {
    this.lines = [];
    GP.remove("cart");
  },
  count() {
    return this.lines.reduce((sum, line) => sum + line.quantity, 0);
  },
  total() {
    return this.lines.reduce((sum, line) => sum + line.quantity * this.details(line).price, 0);
  },

  // Draws the cart into a list. onChange runs after a quantity button is used.
  render(list, onChange) {
    list.replaceChildren(...this.lines.map((line, index) => {
      const item = this.details(line);
      const step = (by, label, sign) => GP.el("button", {
        type: "button", textContent: sign, ariaLabel: `${label} ${item.name}`,
        onclick: () => {
          this.change(line, by);
          onChange();
          // The list was redrawn, so put keyboard focus back where it was.
          const row = list.children[Math.min(index, list.children.length - 1)];
          if (row) row.querySelectorAll("button")[by < 0 ? 0 : 1].focus();
        }
      });
      return GP.el("li", { className: "line" },
        GP.el("img", { src: item.image, alt: "" }),
        GP.el("strong", {}, item.name, GP.el("small", { textContent: item.option })),
        GP.el("span", { className: "price", textContent: GP.rupees(item.price * line.quantity) }),
        GP.el("div", { className: "stepper" },
          step(-1, "Remove one", "−"),
          GP.el("span", { textContent: line.quantity }),
          step(1, "Add one", "+")));
    }));
  }
};
Cart.clean();
