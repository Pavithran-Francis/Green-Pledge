// Moves on to the home page after 4 seconds.
setTimeout(() => location.replace("pages/home.html"), 4000);

if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelector("video").pause();
}
