// The pledge: fill in the sentence, sign it, and it is kept in this browser.
const form = document.getElementById("pledgeForm");
const signed = document.getElementById("signed");
const nameInput = document.getElementById("pledgeName");
const actionSelect = document.getElementById("pledgeAction");
const oftenSelect = document.getElementById("pledgeOften");

// Copies each dropdown's choice into the large text beneath it.
function showChoices() {
  [actionSelect, oftenSelect].forEach(select => {
    select.previousElementSibling.textContent = select.value;
  });
}
actionSelect.addEventListener("change", showChoices);
oftenSelect.addEventListener("change", showChoices);

function showSigned(pledge, moveFocus) {
  document.getElementById("signedName").textContent = pledge.name;
  document.getElementById("signedAction").textContent = pledge.action;
  document.getElementById("signedOften").textContent = pledge.often;
  document.getElementById("signedDate").textContent =
    new Date(pledge.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  form.hidden = true;
  signed.hidden = false;
  if (moveFocus) signed.focus();
}

function editPledge() {
  signed.hidden = true;
  form.hidden = false;
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const name = nameInput.value.trim();
  if (!GP.setError(nameInput, name ? "" : "Add your name to sign the pledge.")) {
    nameInput.focus();
    return;
  }
  const pledge = { name, action: actionSelect.value, often: oftenSelect.value, date: new Date().toISOString() };
  GP.save("pledge", pledge);
  showSigned(pledge, true);
});

nameInput.addEventListener("input", () => GP.setError(nameInput, ""));

document.getElementById("changePledge").addEventListener("click", () => {
  editPledge();
  nameInput.focus();
});

// "Pledge this" puts that action into the sentence.
document.querySelectorAll("[data-pledge]").forEach(button => {
  button.addEventListener("click", () => {
    actionSelect.value = button.dataset.pledge;
    showChoices();
    editPledge();
    form.scrollIntoView({ block: "center" });
    (nameInput.value ? actionSelect : nameInput).focus({ preventScroll: true });
  });
});

const saved = GP.load("pledge", null);
if (saved && saved.name) {
  nameInput.value = saved.name;
  actionSelect.value = saved.action;
  oftenSelect.value = saved.often;
  showChoices();
  showSigned(saved, false);
}

// Background video: off by default for people who prefer less motion.
const video = document.querySelector(".pledge video");
const videoToggle = document.querySelector(".video-toggle");
const labelToggle = () => { videoToggle.textContent = video.paused ? "Play video" : "Pause video"; };
video.addEventListener("play", labelToggle);
video.addEventListener("pause", labelToggle);
videoToggle.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  video.removeAttribute("autoplay");
  video.pause();
}
labelToggle();
