// Profile: 12 questions in 3 steps, one at a time. Any of them can be skipped
// and answered later. Answers are kept in this browser only.
const steps = [
  { title: "About you", questions: [
    { key: "name", label: "Name", ask: "What should we call you?" },
    { key: "address", label: "Location", ask: "Which town or city do you live in?" },
    { key: "age", label: "Age", ask: "How old are you?", type: "number" },
    { key: "email", label: "Email", ask: "What is your email address?", type: "email" }
  ] },
  { title: "Your interests", questions: [
    { key: "aspects", label: "Cares about", ask: "Which part of climate change matters most to you?", hint: "Rising seas, wildlife, food, health" },
    { key: "sectors", label: "Sector", ask: "Which sector would you most like to see change?", choices: ["Energy", "Transport", "Farming and food", "Industry", "Forests and land", "Waste"] },
    { key: "knowledge", label: "Knowledge", ask: "How much do you know about climate change?", choices: ["I am just starting", "I know the basics", "I follow it closely", "I study or work in it"] },
    { key: "climate", label: "Favourite climate", ask: "Which climate do you like best?", choices: ["Tropical", "Dry", "Temperate", "Cold", "Polar"] }
  ] },
  { title: "Volunteering", questions: [
    { key: "volunteered", label: "Volunteering", ask: "What volunteering have you done so far?" },
    { key: "events", label: "Events", ask: "Which climate events or campaigns have you joined?" },
    { key: "organisations", label: "Organisations", ask: "Which organisations have you worked with?" },
    { key: "interested", label: "Wants to volunteer", ask: "Would you like to volunteer with us?", choices: ["Yes", "Maybe later", "No"] }
  ] }
];

const all = steps.flatMap((step, stepIndex) => step.questions.map(question => ({ ...question, stepIndex })));
const profile = GP.load("profile", {});
const ask = document.getElementById("ask");
const finished = document.getElementById("finished");
let current = 0;

const answered = question => Boolean(profile[question.key]);
const doneCount = () => all.filter(answered).length;

function problem(question, value) {
  if (!value) return "Type an answer, or skip this question.";
  if (question.type === "email" && !GP.isEmail(value)) return "Enter an email like name@example.com.";
  if (question.type === "number" && !(Number(value) >= 1 && Number(value) <= 120)) return "Enter an age between 1 and 120.";
  return "";
}

function goTo(index, moveFocus = true) {
  current = index;
  drawQuestion(moveFocus);
  drawSteps();
}

// Moves to the next unanswered question after this one, then to skipped ones.
function goNext() {
  const order = [...all.keys()].map(i => (current + 1 + i) % all.length);
  const later = order.find(i => i > current && !answered(all[i]));
  if (later !== undefined) goTo(later);
  else finish();
}

function finish() {
  current = -1;
  const left = all.length - doneCount();
  document.getElementById("finishedTitle").textContent = left ? "That is every question" : "Your profile is complete";
  document.getElementById("finishedText").textContent = left
    ? `You skipped ${left}. You can answer ${left === 1 ? "it" : "them"} now or come back another time.`
    : "Thank you for telling us about yourself. You can change any answer from the profile card.";
  document.getElementById("answerSkipped").hidden = !left;
  ask.hidden = true;
  finished.hidden = false;
  finished.focus();
  drawSteps();
}

function drawQuestion(moveFocus) {
  const question = all[current];
  finished.hidden = true;
  ask.hidden = false;

  const input = question.choices
    ? GP.el("select", {}, GP.el("option", { value: "", textContent: "Choose one" }),
        ...question.choices.map(choice => GP.el("option", { textContent: choice })))
    : GP.el("input", { type: question.type || "text", placeholder: question.hint || "" });
  input.id = "answer";
  input.value = profile[question.key] || "";

  ask.replaceChildren(
    GP.el("label", { htmlFor: "answer", textContent: question.ask }),
    input,
    GP.el("p", { id: "answerError", className: "error" }),
    GP.el("div", { className: "btn-row" },
      GP.el("button", { className: "btn", textContent: "Save answer" }),
      GP.el("button", { className: "btn quiet", type: "button", textContent: "Skip", onclick: goNext }),
      ...(current > 0 ? [GP.el("button", { className: "link-btn", type: "button", textContent: "Previous question", onclick: () => goTo(current - 1) })] : [])));
  if (moveFocus) input.focus();
}

ask.addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("answer");
  const value = input.value.trim();
  if (!GP.setError(input, problem(all[current], value))) {
    input.focus();
    return;
  }
  profile[all[current].key] = value;
  GP.save("profile", profile);
  drawCard();
  goNext();
});

function drawSteps() {
  document.getElementById("steps").replaceChildren(...steps.map((step, index) => {
    const count = step.questions.filter(answered).length;
    const button = GP.el("button", {
      type: "button",
      textContent: `${step.title} (${count} of ${step.questions.length})`,
      onclick: () => {
        const inStep = all.map((q, i) => i).filter(i => all[i].stepIndex === index);
        goTo(inStep.find(i => !answered(all[i])) ?? inStep[0]);
      }
    });
    if (current >= 0 && all[current].stepIndex === index) button.setAttribute("aria-current", "step");
    return GP.el("li", {}, button);
  }));
}

function drawCard() {
  const percent = Math.round(doneCount() / all.length * 100);
  document.getElementById("cardName").textContent = profile.name || "Your profile";
  document.getElementById("percent").textContent = `${percent}% complete`;
  document.querySelector(".meter span").style.transform = `scaleX(${percent / 100})`;
  document.getElementById("cardSteps").replaceChildren(...steps.flatMap(step => [
    GP.el("h3", { textContent: step.title }),
    GP.el("dl", {}, ...step.questions.map(question => GP.el("div", {},
      GP.el("dt", { textContent: question.label }),
      GP.el("dd", {}, GP.el("button", {
        type: "button", className: "link-btn",
        textContent: profile[question.key] || "Add",
        ariaLabel: `${question.label}: ${profile[question.key] ? profile[question.key] + ", change" : "add"}`,
        onclick: () => goTo(all.findIndex(q => q.key === question.key))
      })))))
  ]));
  document.getElementById("clear").hidden = doneCount() === 0;
}

const pledge = GP.load("pledge", null);
if (pledge && pledge.name) {
  document.getElementById("cardPledge").textContent = `I pledge to ${pledge.action} ${pledge.often}.`;
  document.getElementById("pledgeLink").textContent = "Change your pledge";
}

document.getElementById("answerSkipped").addEventListener("click", () => goTo(all.findIndex(q => !answered(q))));

// Clearing asks for a second press instead of a pop-up.
const clear = document.getElementById("clear");
clear.addEventListener("click", () => {
  if (!clear.dataset.sure) {
    clear.dataset.sure = "yes";
    clear.textContent = "Press again to clear all answers";
    return;
  }
  Object.keys(profile).forEach(key => delete profile[key]);
  GP.remove("profile");
  resetClear();
  drawCard();
  goTo(0);
});
function resetClear() {
  delete clear.dataset.sure;
  clear.textContent = "Clear my answers";
}
clear.addEventListener("blur", resetClear);

drawCard();
const firstOpen = all.findIndex(q => !answered(q));
if (firstOpen === -1) finish();
else goTo(firstOpen, false);
