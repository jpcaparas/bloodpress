"use strict";

// A small share of the jQuery DOM API for scripts emitted by extensions.
// Keep the short name scoped to ready callbacks.
(() => {
  if (window.jQuery) return;
  class Nodes extends Array {
    static get [Symbol.species]() { return Array; }
    ready(fn) {
      const run = () => fn.call(document, select);
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded",run,{once:true});
      } else queueMicrotask(run);
      return this;
    }
    each(fn) {
      for (const [index, node] of this.entries()) {
        if (fn.call(node,index,node) === false) break;
      }
      return this;
    }
    closest(query) { return select(this.map(el=>el.closest(query)).filter(Boolean)); }
    find(query) { return select(this.flatMap(el=>[...el.querySelectorAll(query)])); }
    addClass(names) { return this.each(function(){ this.classList.add(...names.trim().split(/\s+/)); }); }
    removeClass(names) { return this.each(function(){ this.classList.remove(...names.trim().split(/\s+/)); }); }
    hasClass(name) { return this.some(el=>el.classList.contains(name)); }
    before(nodes) { return this.each(function(){ this.before(...select(nodes)); }); }
    after(nodes) { return this.each(function(){ this.after(...select(nodes)); }); }
    hide() { return this.each(function(){ this.hidden = true; }); }
    show() { return this.each(function(){ this.hidden = false; }); }
    val(value) {
      if (arguments.length === 0) return this[0]?.value;
      return this.each(function(){ this.value = value; });
    }
    attr(name, value) {
      if (arguments.length === 1) return this[0]?.getAttribute(name);
      return this.each(function(){ this.setAttribute(name,value); });
    }
    prop(name, value) {
      if (arguments.length === 1) return this[0]?.[name];
      return this.each(function(){ this[name] = value; });
    }
    on(events, target, handler) {
      const listener = handler ? function(event) {
        const el = event.target.closest(target);
        if (el && this.contains(el)) handler.call(el,event);
      } : target;
      return this.each(function(){
        for (const name of events.split(/\s+/)) this.addEventListener(name.split(".")[0],listener);
      });
    }
  }
  function select(selector,root=document) {
    if (typeof selector === "function") return new Nodes(document).ready(selector);
    if (typeof selector === "string") return new Nodes(...root.querySelectorAll(selector));
    if (selector instanceof Node || selector === window) return new Nodes(selector);
    return new Nodes(...new Set(selector));
  }
  select.fn = Nodes.prototype;
  window.jQuery = select;
})();
