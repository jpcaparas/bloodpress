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
    css(name, value) {
      if (Array.isArray(name)) return Object.fromEntries(name.map(key=>[key,this.css(key)]));
      if (typeof name==="string" && arguments.length===1) {
        const style=this[0] && getComputedStyle(this[0]);
        return style && (style.getPropertyValue(name) || style[name]);
      }
      const changes=typeof name==="string" ? {[name]:value} : name;
      return this.each(function(i) {
        for (const [property, raw] of Object.entries(changes)) {
          const key=property.replace(/[A-Z]/g,c=>"-"+c.toLowerCase());
          let next=typeof raw==="function" ? raw.call(this,i,select(this).css(key)) : raw;
          if (typeof next==="number" && !/^(opacity|z-index|font-weight|flex|order|line-height|zoom)$/.test(key)) next+="px";
          this.style.setProperty(key,next ?? "");
        }
      });
    }
    width(value) { return value===undefined ? dimension(this[0],"width") : this.css("width",value); }
    height(value) { return value===undefined ? dimension(this[0],"height") : this.css("height",value); }
    outerWidth(margin) { return dimension(this[0],"width",true,margin); }
    outerHeight(margin) { return dimension(this[0],"height",true,margin); }
    offset() {
      const rect=this[0]?.getBoundingClientRect();
      return rect && {left:rect.left+scrollX,top:rect.top+scrollY};
    }
    hide() {
      return this.each(function(){
        if (this.style.display!=="none") displays.set(this,this.style.display);
        this.style.display="none";
      });
    }
    show() {
      return this.each(function(){
        this.hidden=false;
        this.style.display=displays.get(this) ?? "";
        if (getComputedStyle(this).display==="none") this.style.display="block";
      });
    }
    toggle(show) {
      return this.each(function(){
        const visible=show ?? (getComputedStyle(this).display==="none" || this.hidden);
        if (visible) select(this).show(); else select(this).hide();
      });
    }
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
  const displays=new WeakMap();
  function dimension(el,name,outer=false,margin=false) {
    if (!el) return;
    const axis=name==="width" ? "Width" : "Height";
    if (el===window) return document.documentElement["client"+axis];
    if (el===document) return Math.max(document.body["scroll"+axis], document.documentElement["scroll"+axis]);
    const style=getComputedStyle(el);
    let size=el.getBoundingClientRect()[name];
    for (const side of (axis==="Width" ? ["Left","Right"] : ["Top","Bottom"])) {
      if (outer && margin) size+=parseFloat(style["margin"+side])||0;
      if (!outer) size-=(parseFloat(style["padding"+side])||0)+(parseFloat(style["border"+side+"Width"])||0);
    }
    return Math.max(0,size);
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
  select.extend = function(...args) {
    const deep=args[0]===true;
    if (typeof args[0]==="boolean") args.shift();
    const target=args.length>1 ? args.shift() ?? {} : this;
    for (const source of args) {
      for (const key of Object.keys(source ?? {})) {
        if (key==="__proto__" || key==="prototype" || key==="constructor") continue;
        const value=source[key];
        if (deep && value && (Array.isArray(value) || Object.getPrototypeOf(value)===Object.prototype)) {
          const original=Object.hasOwn(target,key) && typeof target[key]==="object" ? target[key] : null;
          target[key]=select.extend(true,original ?? (Array.isArray(value)?[]:{}),value);
        } else if (value!==undefined) target[key]=value;
      }
    }
    return target;
  };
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
      task.status=response.status;
      task.statusText=response.statusText;
      task.getResponseHeader = name => response.headers.get(name);
      task.responseText=await response.text();
      const type=opts.dataType ?? response.headers.get("content-type") ?? "";
      if (type.includes("json") && task.responseText) {
        try { task.responseJSON=JSON.parse(task.responseText); }
        catch (error) { if (response.ok) throw error; }
      }
      if (!response.ok) throw new Error(response.statusText);
      return type.includes("json") ? task.responseJSON : task.responseText;
    });
    const context=opts.context ?? opts;
    const success=fn=>value=>fn.call(context,value,"success",task);
    const failure=fn=>error=>fn.call(context,task,controller.signal.aborted?"abort":"error",error.message);
    task.status=0;
    task.getResponseHeader=()=>null;
    task.done = fn => { task.then(success(fn),()=>{}); return task; };
    task.fail = fn => { task.catch(failure(fn)); return task; };
    task.always = fn => { task.then(success(fn),failure(fn)); return task; };
    task.abort = () => controller.abort();
    if (opts.success) task.done(opts.success);
    if (opts.error) task.fail(opts.error);
    if (opts.complete) task.always(()=>opts.complete.call(context,task,task.statusText));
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
