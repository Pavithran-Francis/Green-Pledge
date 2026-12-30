// Shared by every page: the mobile menu, saved data and form errors.
document.documentElement.classList.add("js");

const GP = {
  // Saved in this browser only. Falls back quietly if storage is blocked.
  load(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem("greenPledge." + key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  },
  save(key, value) {
    try {
      localStorage.setItem("greenPledge." + key, JSON.stringify(value));
    } catch { /* storage unavailable: the page still works for this visit */ }
  },
  remove(key) {
    try {
      localStorage.removeItem("greenPledge." + key);
    } catch { /* nothing to remove */ }
  },
  // Builds an element. Text is always set as text, never as HTML.
  el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [name, value] of Object.entries(props)) {
      if (name in node) node[name] = value;
      else node.setAttribute(name, value);
    }
    node.append(...children);
    return node;
  },
  rupees(amount) {
    return "Rs. " + amount.toLocaleString("en-LK");
  },
  isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  },
  // Shows or clears the message in #<input id>Error.
  setError(input, message) {
    const error = document.getElementById(input.id + "Error");
    error.textContent = message;
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", error.id);
    } else {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
    return !message;
  },
  // rules: { inputId: value => "message" or "" }. Focuses the first problem.
  validate(rules) {
    let firstBad = null;
    for (const [id, check] of Object.entries(rules)) {
      const input = document.getElementById(id);
      const ok = GP.setError(input, check(input.value.trim()));
      if (!ok && !firstBad) firstBad = input;
    }
    if (firstBad) firstBad.focus();
    return !firstBad;
  },
  // Re-checks a field as soon as it is corrected.
  recheck(rules) {
    for (const [id, check] of Object.entries(rules)) {
      const input = document.getElementById(id);
      input.addEventListener("input", () => {
        if (input.hasAttribute("aria-invalid")) GP.setError(input, check(input.value.trim()));
      });
    }
  }
};

const menuButton = document.querySelector(".menu-btn");
if (menuButton) {
  const nav = document.querySelector(".site-nav");
  const setMenu = open => {
    nav.classList.toggle("open", open);
    menuButton.setAttribute("aria-expanded", open);
    menuButton.textContent = open ? "Close" : "Menu";
  };
  menuButton.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      menuButton.focus();
    }
  });
}
