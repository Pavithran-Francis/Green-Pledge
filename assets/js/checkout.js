// Demo checkout: checks the form and confirms. No card details are saved or sent.
const form = document.getElementById("checkoutForm");
const list = document.getElementById("orderLines");
const cardNumber = document.getElementById("cardNumber");
const expiry = document.getElementById("expiry");
const digits = value => value.replace(/\D/g, "");

function drawOrder() {
  Cart.render(list, drawOrder);
  document.getElementById("orderCount").textContent = Cart.count() + (Cart.count() === 1 ? " item" : " items");
  document.getElementById("orderTotal").textContent = GP.rupees(Cart.total());
  const empty = Cart.count() === 0;
  document.getElementById("checkoutLayout").hidden = empty;
  document.getElementById("nothing").hidden = !empty;
}

function expiryProblem(value) {
  const match = value.match(/^(0[1-9]|1[0-2])\/(\d{2})$/);
  if (!match) return "Enter the date as MM/YY.";
  const endOfMonth = new Date(2000 + Number(match[2]), Number(match[1]), 1);
  return endOfMonth <= new Date() ? "This card has expired." : "";
}

const rules = {
  name: value => (value ? "" : "Enter your full name."),
  email: value => (GP.isEmail(value) ? "" : "Enter an email like name@example.com."),
  phone: value => (/^\+?[\d\s()-]+$/.test(value) && digits(value).length >= 7 ? "" : "Enter a phone number with at least 7 digits."),
  address: value => (value ? "" : "Enter your address."),
  city: value => (value ? "" : "Enter your city."),
  country: value => (value ? "" : "Choose your country."),
  cardName: value => (value ? "" : "Enter the name on the card."),
  cardNumber: value => (/^\d{13,19}$/.test(digits(value)) ? "" : "Enter a card number of 13 to 19 digits."),
  expiry: expiryProblem,
  cvv: value => (/^\d{3,4}$/.test(value) ? "" : "Enter the 3 or 4 digit code.")
};
GP.recheck(rules);

cardNumber.addEventListener("input", () => {
  cardNumber.value = digits(cardNumber.value).slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 ");
});
expiry.addEventListener("input", () => {
  const value = digits(expiry.value).slice(0, 4);
  expiry.value = value.length > 2 ? value.slice(0, 2) + "/" + value.slice(2) : value;
});

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!GP.validate(rules)) return;
  document.getElementById("doneText").textContent =
    `Thank you, ${form.elements.name.value.trim()}. Your demo order of ${Cart.count()} ${Cart.count() === 1 ? "item" : "items"} comes to ${GP.rupees(Cart.total())}. No payment was taken.`;
  Cart.empty();
  form.reset();
  document.getElementById("checkoutLayout").hidden = true;
  const done = document.getElementById("done");
  done.hidden = false;
  done.focus();
  scrollTo(0, 0);
});

drawOrder();
