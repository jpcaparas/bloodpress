"use strict";

(() => {
  const wp = window.wp ||= {};
  const mounted = new Map();
  function element(tag, className = "") {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  }
  function button(title, caption, onClick) {
    const node = element("button", "button");
    node.type = "button";
    node.setAttribute("aria-label", title);
    node.textContent = caption;
    node.addEventListener("click", onClick);
    return node;
  }
  function remove(id) {
    const active = mounted.get(id);
    if (!active) return;
    const {source, container, generated} = active;
    for (const node of generated) node.remove();
    source.hidden = false;
    source.removeAttribute("data-visual");
    container.classList.remove("visual-controls");
    mounted.delete(id);
  }
  function initialize(id, settings = {}) {
    const source = document.getElementById(id);
    if (!(source instanceof HTMLTextAreaElement)) return;
    if (mounted.get(id)?.source === source) return;
    remove(id);
    if (settings.tinymce === false || !window.BloodpressClassic || !window.BloodpressBlocks) return;
    let container = source.closest(".wp-editor-container");
    if (!container) {
      container = element("div", "wp-editor-container field-editor");
      source.before(container);
      container.append(source);
    }
    const original = new Set(container.children);
    const toggle = button("Switch between visual and HTML editing", "HTML", () => control.toggle());
    toggle.dataset.editorMode = "";
    source.before(toggle);
    const control = window.BloodpressClassic({
      form: container, state: {canUpload: !!settings.mediaButtons && typeof window.choosePicture === "function",
        id: Number(document.querySelector('[name="post_ID"]')?.value) || 0},
      source, codec: window.BloodpressBlocks, element, button,
      grow(input) { input.style.height = ""; input.style.height = Math.max(input.scrollHeight, 150) + "px"; }
    });
    const generated = Array.from(container.children).filter(node => !original.has(node));
    mounted.set(id, {source, container, generated});
    container.classList.add("visual-controls");
    source.dataset.visual = "";
    control.load();
    const canvas = container.querySelector(".classic-text");
    canvas?.setAttribute("aria-label", source.getAttribute("aria-label") || "Visual editor");
    canvas?.addEventListener("input", () => source.dispatchEvent(new Event("input", {bubbles: true})));
  }
  const api = {initialize, remove, getContent: id => document.getElementById(id)?.value || ""};
  Object.assign(wp.editor ||= {}, api);
  wp.oldEditor = wp.editor;
  function ready() {
    for (const field of document.querySelectorAll(".field-editor[data-mode=visual]")) {
      const area = field.querySelector("textarea[id]");
      if (area) initialize(area.id, {mediaButtons: field.dataset.upload === "true"});
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready, {once:true});
  else ready();
})();
