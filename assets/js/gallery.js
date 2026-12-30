// Opens a photo with its description, and lets the visitor restyle that view.
const viewer = document.getElementById("viewer");
const image = document.getElementById("viewerImage");
const title = document.getElementById("viewerTitle");
const description = document.getElementById("viewerDescription");
const fontSelect = document.getElementById("font");
const colourInput = document.getElementById("colour");
const items = [...document.querySelectorAll(".gallery button")];
let current = 0;

function show(index) {
  current = (index + items.length) % items.length;
  const thumb = items[current].querySelector("img");
  image.src = thumb.src;
  image.alt = thumb.alt;
  title.textContent = items[current].querySelector("span").textContent;
  description.textContent = items[current].dataset.description;
}

// Picks dark or light text, whichever is easier to read on the chosen colour.
function readableText(hex) {
  const [r, g, b] = [1, 3, 5]
    .map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.19 ? "#0d2a28" : "#ffffff";
}

function applyStyle() {
  viewer.style.fontFamily = fontSelect.value;
  viewer.style.backgroundColor = colourInput.value;
  viewer.style.color = readableText(colourInput.value);
}

const saved = GP.load("gallery", {});
if (saved.font) fontSelect.value = saved.font;
if (/^#[0-9a-f]{6}$/i.test(saved.colour)) colourInput.value = saved.colour;
if (fontSelect.selectedIndex < 0) fontSelect.selectedIndex = 0;
applyStyle();

[fontSelect, colourInput].forEach(input => input.addEventListener("input", () => {
  applyStyle();
  GP.save("gallery", { font: fontSelect.value, colour: colourInput.value });
}));

items.forEach((button, index) => button.addEventListener("click", () => {
  show(index);
  viewer.showModal();
}));
document.getElementById("previous").addEventListener("click", () => show(current - 1));
document.getElementById("next").addEventListener("click", () => show(current + 1));
document.getElementById("closeViewer").addEventListener("click", () => viewer.close());
viewer.addEventListener("click", event => { if (event.target === viewer) viewer.close(); });
viewer.addEventListener("keydown", event => {
  if (event.target.matches("select, input")) return;
  if (event.key === "ArrowLeft") show(current - 1);
  if (event.key === "ArrowRight") show(current + 1);
});
