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
  function fields(data) {
    const body = new URLSearchParams();
    function add(name, value) {
      if (Array.isArray(value)) value.forEach(item => add(name+"[]",item));
      else if (value && typeof value==="object") {
        for (const key of Object.keys(value)) add(name+"["+key+"]",value[key]);
      } else body.append(name,value ?? "");
    }
    for (const key of Object.keys(data ?? {})) add(key,data[key]);
    return body;
  }
  select.param = data => fields(data).toString();
  select.ajax = function(url,options) {
    const opts = typeof url==="object" ? url : {...options,url};
    const target = new URL(opts.url ?? location.href,location.href);
    const method = (opts.method ?? opts.type ?? "GET").toUpperCase();
    const headers = new Headers(opts.headers);
    if (target.origin===location.origin) headers.set("X-Requested-With","XMLHttpRequest");
    let body = opts.data;
    if (body && typeof body!=="string" && opts.processData!==false && !(body instanceof FormData)) body=fields(body);
    if (method==="GET" || method==="HEAD") {
      for (const [key,value] of new URLSearchParams(body)) target.searchParams.append(key,value);
      body=undefined;
    }
    if (opts.contentType) headers.set("Content-Type",opts.contentType);
    const controller=new AbortController();
    const task=fetch(target,{method,body,headers,signal:controller.signal}).then(async response=>{
      if (!response.ok) throw response;
      const type=opts.dataType ?? response.headers.get("content-type") ?? "";
      const data=type.includes("json") ? await response.json() : await response.text();
      opts.success?.(data,"success",response);
      return data;
    });
    task.done = fn => { task.then(fn,()=>{}); return task; };
    task.fail = fn => { task.catch(fn); return task; };
    task.always = fn => { task.then(fn,fn); return task; };
    task.abort = () => controller.abort();
    if (opts.error) task.fail(opts.error);
    if (opts.complete) task.always(opts.complete);
    return task;
  };
  for (const method of ["get","post"]) {
    select[method] = function(url,data,success,dataType) {
      if (typeof data === "function") { dataType=success; success=data; data=undefined; }
      return select.ajax({url,method,data,success,dataType});
    };
  }
  select.fn = Nodes.prototype;
  window.jQuery = select;
})();
