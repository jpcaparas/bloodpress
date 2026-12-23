"use strict";

const reveal = document.querySelector("[data-reveal]");
if (reveal) {
  reveal.hidden = false;
  const input = document.getElementById("user_pass");
  reveal.addEventListener("click", () => {
    input.type = input.type === "password" ? "text" : "password";
    reveal.textContent = input.type === "password" ? "Show" : "Hide";
  });
}

const menu = document.querySelector("[data-menu]");
if (menu) {
  function toggleMenu(open) {
    document.body.classList.toggle("menu-open", open);
    menu.setAttribute("aria-expanded", String(open));
  }
  menu.addEventListener("click", () => toggleMenu(!document.body.classList.contains("menu-open")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.querySelector(".workspace").addEventListener("click", () => toggleMenu(false));
}
