"use strict";

document.documentElement.classList.add("js");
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

for (const notice of document.querySelectorAll(".notice.is-dismissible")) {
  if (notice.querySelector(".notice-dismiss")) continue;
  const dismiss = document.createElement("button");
  dismiss.type = "button";
  dismiss.className = "notice-dismiss";
  dismiss.setAttribute("aria-label","Dismiss message");
  dismiss.textContent = "×";
  dismiss.addEventListener("click",() => { notice.hidden = true; });
  notice.append(dismiss);
}

// A single submission path for small desk forms. Read their fields before
// disabling controls so the chosen submit button can contribute its value.
document.addEventListener("submit", async event => {
  const form = event.target;
  if (!form.matches("form[data-rest]")) return;
  event.preventDefault();
  if (form.getAttribute("aria-busy") === "true") return;
  const button = event.submitter;
  if (button?.dataset.confirm && !window.confirm(button.dataset.confirm)) return;
  const token = document.querySelector('meta[name="bp-nonce"]');
  const api = document.querySelector('meta[name="bp-api"]');
  const data = new FormData(form);
  for (const control of form.querySelectorAll("[data-omit-empty]")) {
    if (!control.value) data.delete(control.name);
  }
  if (button?.name) data.set(button.name, button.value);
  const buttons = Array.from(form.querySelectorAll("button:not(:disabled)"));
  const method = button?.dataset.method || form.dataset.method || "POST";
  const old = form.nextElementSibling;
  if (old?.matches("[data-rest-error]")) old.remove();
  form.setAttribute("aria-busy","true");
  buttons.forEach(b => b.disabled = true);
  try {
    const url = new URL(api.content + "/wp/v2/" + form.dataset.rest);
    if (url.origin !== location.origin) throw Error("Open the desk at the configured site URL.");
    const headers = {"X-WP-Nonce":token.content};
    const upload = form.enctype === "multipart/form-data";
    if (!upload) headers["Content-Type"] = "application/json";
    const response = await fetch(url, {method, credentials:"same-origin", headers,
      body:upload ? data : JSON.stringify(Object.fromEntries(data))});
    const updated = response.headers.get("X-WP-Nonce");
    if (updated) token.content = updated;
    const value = await response.json();
    if (!response.ok) throw Error(value.message || "The change could not be saved.");
    if (form.dataset.return) {
      const next = new URL(form.dataset.return, location.href);
      if (next.origin !== location.origin) throw Error("Invalid return URL.");
      if (form.dataset.returnId && Number.isInteger(value.id)) next.searchParams.set(form.dataset.returnId, value.id);
      location.assign(next.href);
    } else {
      location.reload();
    }
  } catch (error) {
    const note = document.createElement("p");
    note.className = "alert";
    note.dataset.restError = "";
    note.setAttribute("role","alert");
    note.textContent = error instanceof SyntaxError ? "The server did not return a valid response." : error.message;
    form.after(note);
    buttons.forEach(b => b.disabled = false);
    form.removeAttribute("aria-busy");
  }
});
