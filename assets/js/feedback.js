// Feedback: check, preview, edit, then hand over to the visitor's email app.
// Add the address that should receive feedback. While it is empty, the visitor
// has to fill in the "To" line themselves.
const feedbackAddress = "";
const form = document.getElementById("feedbackForm");
const preview = document.getElementById("preview");
const done = document.getElementById("done");

const rules = {
  name: value => (value ? "" : "Enter your name."),
  email: value => (GP.isEmail(value) ? "" : "Enter an email like name@example.com.")
};
GP.recheck(rules);

const questions = [
  ["name", "Name"],
  ["email", "Email"],
  ["firstTime", "First visit"],
  ["informative", "Informative and easy to use"],
  ["improvements", "Suggested improvements"],
  ["satisfaction", "Satisfaction out of 10"],
  ["recommend", "Would recommend"],
  ["updates", "Wants email updates"],
  ["additionalRequests", "Questions or requests"]
];

function answers() {
  const data = new FormData(form);
  return questions.map(([key, label]) => [label, (data.get(key) || "").trim() || "Not answered"]);
}

function showOnly(section) {
  [form, preview, done].forEach(part => { part.hidden = part !== section; });
  if (section !== form) section.focus();
  document.getElementById("feedbackTop").scrollIntoView();
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!GP.validate(rules)) return;
  document.getElementById("answers").replaceChildren(...answers().map(([label, value]) =>
    GP.el("div", {}, GP.el("dt", { textContent: label }), GP.el("dd", { textContent: value }))));
  showOnly(preview);
});

document.getElementById("edit").addEventListener("click", () => {
  showOnly(form);
  document.getElementById("name").focus({ preventScroll: true });
});

document.getElementById("send").addEventListener("click", () => {
  const subject = `Feedback from ${form.elements.name.value.trim()}`;
  const body = answers().map(([label, value]) => `${label}: ${value}`).join("\r\n");
  const link = `mailto:${feedbackAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  document.getElementById("mailAgain").href = link;
  showOnly(done);
  location.href = link;
});
