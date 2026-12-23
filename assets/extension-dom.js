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
    pushStack(nodes) {
      const result=collection(nodes);
      result.prevObject=this;
      return result;
    }
    end() { return this.prevObject ?? new Nodes(); }
    get(i) { return i===undefined ? [...this] : this.at(Number(i)); }
    toArray() { return this.get(); }
    eq(i) { return this.pushStack([this.get(i)].filter(x=>x!=null)); }
    first() { return this.eq(0); }
    last() { return this.eq(-1); }
    slice(...bounds) { return this.pushStack([...this].slice(...bounds)); }
    index(value) {
      if (!arguments.length) return this[0]?.parentElement ? Array.from(this[0].parentElement.children).indexOf(this[0]) : -1;
      return typeof value==="string" ? select(value).indexOf(this[0]) : this.indexOf(select(value)[0]);
    }
    map(fn) { return this.pushStack([...this].flatMap((el,i)=>fn.call(el,i,el) ?? [])); }
    filter(input) { return this.pushStack(matching([...this],input)); }
    not(input) {
      const reject=new Set(matching([...this],input));
      return this.pushStack([...this].filter(el=>!reject.has(el)));
    }
    is(input) { return this.filter(input).length>0; }
    add(input,root) { return this.pushStack(new Set([...this,...select(input,root)])); }
    addBack(selector) { return this.add(selector ? this.end().filter(selector) : this.end()); }
    traverse(fn,query) {
      const nodes=[...new Set([...this].flatMap(el=>fn(el) ?? []))];
      return this.pushStack(query ? matching(nodes,query) : nodes);
    }
    closest(query) {
      return this.traverse(el=>{
        while (el && !matches(el,query)) el=el.parentElement;
        return el;
      });
    }
    find(query) {
      return this.traverse(el=>typeof query==="string" ? search(el,query) :
        [...select(query)].filter(child=>child!==el && el.contains(child)));
    }
    has(query) { return this.filter(function(){return select(this).find(query).length>0;}); }
    parent(query) { return this.traverse(el=>el.parentElement,query); }
    parents(query) { return this.traverse(el=>along(el,"parentElement"),query); }
    parentsUntil(stop,query) { return this.traverse(el=>along(el,"parentElement",stop),query); }
    children(query) { return this.traverse(el=>[...el.children],query); }
    contents() { return this.traverse(el=>el.contentDocument ?? [...(el.content ?? el).childNodes]); }
    siblings(query) { return this.traverse(el=>[...(el.parentElement?.children ?? [])].filter(child=>child!==el),query); }
    next(query) { return this.traverse(el=>el.nextElementSibling,query); }
    prev(query) { return this.traverse(el=>el.previousElementSibling,query); }
    nextAll(query) { return this.traverse(el=>along(el,"nextElementSibling"),query); }
    nextUntil(stop,query) { return this.traverse(el=>along(el,"nextElementSibling",stop),query); }
    prevUntil(stop,query) { return this.traverse(el=>along(el,"previousElementSibling",stop),query); }
    prevAll(query) { return this.traverse(el=>along(el,"previousElementSibling"),query); }
    addClass(names) { return classes(this,names,"add"); }
    removeClass(names) { return names===undefined ? this.attr("class","") : classes(this,names,"remove"); }
    toggleClass(names,state) { return classes(this,names,"toggle",state); }
    hasClass(name) { return this.some(el=>el.classList?.contains(name)); }
    before(...nodes) { return insert(this,"before",nodes); }
    after(...nodes) { return insert(this,"after",nodes); }
    append(...nodes) { return insert(this,"append",nodes); }
    prepend(...nodes) { return insert(this,"prepend",nodes); }
    appendTo(where) { select(where).append(this); return this; }
    prependTo(where) { select(where).prepend(this); return this; }
    insertBefore(where) { select(where).before(this); return this; }
    insertAfter(where) { select(where).after(this); return this; }
    replaceWith(...nodes) { return insert(this,"replaceWith",nodes); }
    replaceAll(where) { select(where).replaceWith(this); return this; }
    empty() { return this.each(function(){ this.replaceChildren(); }); }
    remove(selector) { return (selector ? this.filter(selector) : this).each(function(){ this.remove(); }); }
    detach(selector) { return this.remove(selector); }
    clone() { return this.map((i,el)=>el.cloneNode(true)); }
    wrapAll(markup) {
      if (!this.length) return this;
      const wrap=select(markup).first().clone();
      wrap.insertBefore(this.first());
      let leaf=wrap[0];
      while (leaf.firstElementChild) leaf=leaf.firstElementChild;
      leaf.append(...this);
      return this;
    }
    wrap(markup) {
      return this.each(function(i){select(this).wrapAll(compute(markup,this,i));});
    }
    wrapInner(markup) {
      return this.each(function(i){
        const value=compute(markup,this,i), nodes=select(this).contents();
        if (nodes.length) nodes.wrapAll(value); else select(this).append(value);
      });
    }
    unwrap(selector) {
      this.parent(selector).not("body").each(function(){this.replaceWith(...this.childNodes);});
      return this;
    }
    html(value) {
      if (!arguments.length) return this[0]?.innerHTML;
      if (value instanceof Node || value instanceof Nodes) return this.empty().append(value);
      return this.each(function(i){ this.innerHTML=compute(value,this,i,this.innerHTML) ?? ""; });
    }
    text(value) {
      if (!arguments.length) return [...this].map(el=>el.textContent).join("");
      return this.each(function(i){ this.textContent=compute(value,this,i,this.textContent) ?? ""; });
    }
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
      const read=el=>el?.multiple && el.options ? Array.from(el.selectedOptions,o=>o.value) : el?.value;
      if (!arguments.length) return read(this[0]);
      return this.each(function(i){
        const next=compute(value,this,i,read(this));
        if (Array.isArray(next)) {
          if (this.options) for (const opt of this.options) opt.selected=next.includes(opt.value);
          else this.checked=next.includes(this.value);
        } else this.value=next ?? "";
      });
    }
    attr(name,value) {
      if (name && typeof name==="object") return assign(this,"attr",name);
      if (arguments.length===1) return this[0]?.getAttribute(name) ?? undefined;
      return this.each(function(i){
        const next=compute(value,this,i,this.getAttribute(name));
        if (next===null) this.removeAttribute(name); else if (next!==undefined) this.setAttribute(name,next);
      });
    }
    removeAttr(names) {
      return this.each(function(){ for (const name of words(names)) this.removeAttribute(name); });
    }
    prop(name,value) {
      if (name && typeof name==="object") return assign(this,"prop",name);
      if (arguments.length===1) return this[0]?.[name];
      return this.each(function(i){ this[name]=compute(value,this,i,this[name]); });
    }
    removeProp(name) { return this.each(function(){delete this[name];}); }
    data(name,value) {
      if (name && typeof name==="object") return assign(this,"data",name);
      if (!arguments.length) return this.length ? dataFor(this[0]) : undefined;
      const key=camel(name);
      if (arguments.length===1) return this.length ? dataFor(this[0],key)[key] : undefined;
      return this.each(function(){dataFor(this,null)[key]=value;});
    }
    removeData(name) {
      return this.each(function(){
        if (name==null) values.delete(this);
        else for (const key of words(name)) delete dataFor(this,null)[camel(key)];
      });
    }
    serializeArray() {
      return [...this].flatMap(el=>Array.from(el.elements ?? [el])).filter(el=>
        el.name && !el.matches(":disabled") && /^(INPUT|SELECT|TEXTAREA)$/.test(el.nodeName) &&
        !/^(file|button|reset|image|submit)$/.test(el.type) && (!/^(checkbox|radio)$/.test(el.type)||el.checked)
      ).flatMap(el=>[].concat(select(el).val()).map(value=>({name:el.name,value:String(value).replace(/\r?\n/g,"\r\n")})));
    }
    serialize() { return select.param(this.serializeArray()); }
    on(...args) { return bind(this,false,...args); }
    one(...args) { return bind(this,true,...args); }
    off(events="",selector,fn) {
      if (typeof selector==="function" || selector===false) {fn=selector;selector=undefined;}
      if (events && typeof events==="object") {
        for (const [key,value] of Object.entries(events)) this.off(key,selector,value);
        return this;
      }
      const specs=words(events).map(parseEvent);
      return this.each(function(){
        const list=listeners.get(this) || [];
        for (const item of [...list]) {
          if (selector!=null && selector!==item.selector || fn!=null && fn!==item.fn) continue;
          if (!specs.length || specs.some(e=>(!e.type || item.type===e.type) && subset(e.ns,item.ns))) item.remove();
        }
      });
    }
    trigger(event,data) { return this.each(function(){fire(this,event,data,true);}); }
    triggerHandler(event,data) { return this.length ? fire(this[0],event,data,false) : undefined; }
    position() { const el=this[0]; return el && {left:el.offsetLeft,top:el.offsetTop}; }
  }
  const displays=new WeakMap(), values=new WeakMap(), listeners=new WeakMap();
  const subset=(requested,have)=>requested.every(name=>have.includes(name));
  const words=value=>Array.isArray(value) ? value : String(value ?? "").match(/\S+/g) ?? [];
  const compute=(value,node,...args)=>typeof value==="function" ? value.apply(node,args) : value;
  const camel=name=>String(name).replace(/-([a-z])/g,(_,letter)=>letter.toUpperCase());
  function classes(nodes,names,operation,force) {
    return nodes.each(function(i){
      for (const name of words(compute(names,this,i,this.className,force))) {
        if (force===undefined) this.classList?.[operation](name);
        else this.classList?.[operation](name,force);
      }
    });
  }
  function assign(nodes,operation,source) {
    for (const [key,value] of Object.entries(source)) nodes[operation](key,value);
    return nodes;
  }
  function dataFor(node,key) {
    if (!values.has(node)) values.set(node,Object.create(null));
    const record=values.get(node);
    if (key!==null && (key===undefined || !(key in record))) {
      const attrs=node.dataset ?? {};
      for (const name of key===undefined ? Object.keys(attrs) : [key]) {
        if (name in record || !Object.hasOwn(attrs,name)) continue;
        const raw=attrs[name];
        let value=raw;
        if (/^(true|false|null|\{|\[)/.test(raw) || String(Number(raw))===raw) {
          try { value=JSON.parse(raw); } catch {}
        }
        record[name]=value;
      }
    }
    return record;
  }
  function insert(group,method,sources) {
    return group.each(function(i){
      const values=sources.flatMap(input=>{
        const value=compute(input,this,i,this.innerHTML);
        if (typeof value==="string") return parse(value);
        if (value==null || value===false) return [];
        if (typeof value==="number") return [document.createTextNode(String(value))];
        return [...select(value)];
      });
      this[method](...values.map(el=>i===group.length-1 ? el : el.cloneNode(true)));
    });
  }
  function along(node,property,stop) {
    const result=[];
    while ((node=node[property]) && (!stop || !select(node).is(stop))) result.push(node);
    return result;
  }
  function parseEvent(name) {
    const [type,...ns]=name.split(".");
    return {type,ns:ns.sort()};
  }
  // A delegated handler sees the matched element as currentTarget. Keep the
  // real event intact for other handlers and bind native methods to it.
  const originals=new WeakMap();
  function delegated(event,element,root,data) {
    const view=new Proxy(event,{get(target,name){
      if (name==="currentTarget") return element;
      if (name==="delegateTarget") return root;
      if (name==="data") return data;
      if (name==="originalEvent") return target;
      if (name==="isDefaultPrevented") return ()=>target.defaultPrevented;
      const value=Reflect.get(target,name,target);
      return typeof value==="function" ? value.bind(target) : value;
    }});
    originals.set(view,event);
    return view;
  }
  function bind(group,once,events,selector,data,fn) {
    if (events && typeof events==="object") {
      for (const [key,value] of Object.entries(events)) {
        if (typeof selector==="string") bind(group,once,key,selector,data,value);
        else bind(group,once,key,null,selector,value);
      }
      return group;
    }
    if (fn==null) {
      if (data==null) { fn=selector; data=undefined; selector=undefined; }
      else if (typeof selector==="string") { fn=data; data=undefined; }
      else { fn=data; data=selector; selector=undefined; }
    }
    if (fn!==false && typeof fn!=="function") return group;
    return group.each(function(){
      const root=this;
      const list=listeners.get(root) ?? [];
      listeners.set(root,list);
      for (const name of words(events)) {
        const {type,ns}=parseEvent(name);
        const listener=event=>{
          if (!subset(event.bpNamespace ?? [],ns)) return;
          let el=root;
          if (selector) {
            el=event.target;
            while (el && el!==root && !matches(el,selector)) el=el.parentElement;
            if (!el || el===root) return;
          }
          if (once) item.remove();
          const argument=delegated(event,el,root,data);
          const result=fn===false ? false : fn.call(el,argument,...(event.bpArgs ?? []));
          if (result===false) { event.preventDefault(); event.stopPropagation(); }
          if (result!==undefined) event.result=result;
        };
        const capture=!!selector && /^(focus|blur|mouseenter|mouseleave)$/.test(type);
        const item={selector,type,ns,fn,remove(){
          root.removeEventListener(type,listener,capture);
          if (list.includes(item)) list.splice(list.indexOf(item),1);
        }};
        list.push(item);
        root.addEventListener(type,listener,capture);
      }
    });
  }
  function fire(node,event,data,bubbles) {
    if (typeof event==="string" && bubbles && !data && /^(focus|blur|click)$/.test(event) && node[event]) {
      return node[event]();
    }
    const {type,ns}=parseEvent(typeof event==="string" ? event : event.type);
    const e=event instanceof Event ? (originals.get(event) ?? event) : new CustomEvent(type,{cancelable:true,bubbles,detail:data});
    if (!(event instanceof Event)) e.bpNamespace=ns;
    e.bpArgs=data==null ? [] : [].concat(data);
    node.dispatchEvent(e);
    return e.result;
  }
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
  function parse(value) {
    const template=document.createElement("template");
    template.innerHTML=value;
    return [...template.content.childNodes];
  }
  function collection(items) {
    const nodes=new Nodes();
    for (const item of items) if (item!=null) nodes.push(item);
    return nodes;
  }
  // Keep CSS parsing in the browser. Translate form selectors and apply
  // positional filters to the resulting set rather than to each parent.
  function queryParts(query) {
    let css=query.trim()
      .replace(/:input\b/g,":is(input,textarea,select,button)")
      .replace(/:(checkbox|radio|file|password|submit|reset|text|image|button)\b/g,(_,type)=>
        type==="button" ? ":is(button,input[type=button])" : type==="text" ?
        ":is(input[type=text],input:not([type]))" : "input[type="+type+"]")
      .replace(/:selected\b/g,":checked").replace(/^\s*([>+~])/g,":scope $1");
    const filters=[];
    css=css.replace(/:(visible|hidden|first|last|even|odd)(?![\w-])|:(eq|gt|lt)\((-?\d+)\)|:contains\((['"]?)(.*?)\4\)/g,
      (_,simple,position,value,quote,needle)=>{
        filters.push((el,index,all)=>{
          if (position) {
            const n=Number(value)<0 ? all.length+Number(value) : Number(value);
            return position==="eq" ? index===n : position==="gt" ? index>n : index<n;
          }
          if (simple==="visible" || simple==="hidden") return !!el.getClientRects().length===(simple==="visible");
          if (simple==="even" || simple==="odd") return index%2===(simple==="odd" ? 1 : 0);
          if (simple==="first" || simple==="last") return index===(simple==="first" ? 0 : all.length-1);
          return el.textContent.includes(needle);
        });
        return "";
      });
    return {css:css || "*",filters};
  }
  function search(root,query) {
    if (!query.trim() || !root?.querySelectorAll) return [];
    const {css,filters}=queryParts(query);
    return filters.reduce((items,fn)=>items.filter(fn),Array.from(root.querySelectorAll(css)));
  }
  function matching(items,query) {
    if (typeof query==="function") return items.filter((el,i)=>query.call(el,i,el));
    if (typeof query!=="string") return items.filter(el=>select(query).includes(el));
    if (!query.trim()) return [];
    const {css,filters}=queryParts(query);
    return filters.reduce((list,fn)=>list.filter(fn),items.filter(el=>el.matches?.(css)));
  }
  function matches(el,query) { return matching([el],query).length>0; }
  function select(selector,root) {
    if (selector instanceof Nodes) return selector;
    if (typeof selector==="function") return new Nodes(document).ready(selector);
    if (typeof selector==="string") {
      if (selector.trim().startsWith("<") && selector.trim().endsWith(">")) {
        const nodes=collection(parse(selector.trim()));
        if (select.isPlainObject(root)) {
          for (const [key,value] of Object.entries(root)) {
            if (typeof nodes[key]==="function") nodes[key](value); else nodes.attr(key,value);
          }
        }
        return nodes;
      }
      return root ? select(root).find(selector) : collection(search(document,selector));
    }
    if (selector==null || selector===false) return new Nodes();
    if (selector instanceof Node || selector===window || typeof selector.length!=="number" && !selector[Symbol.iterator]) {
      return collection([selector]);
    }
    return collection(Array.from(selector));
  }
  function fields(data) {
    const body = new URLSearchParams();
    function add(name, value) {
      if (Array.isArray(value)) value.forEach(item => add(name+"[]",item));
      else if (value && typeof value==="object") {
        for (const key of Object.keys(value)) add(name+"["+key+"]",value[key]);
      } else body.append(name,value ?? "");
    }
    if (Array.isArray(data)) for (const {name,value} of data) add(name,value);
    else for (const key of Object.keys(data ?? {})) add(key,data[key]);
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
  select.Deferred=function(init) {
    let done,fail,state="pending",result,receiver;
    const promise=new Promise((resolve,reject)=>{done=resolve;fail=reject;});
    const callbacks={resolved:[],rejected:[],progress:[]};
    function add(status,handlers) {
      for (const handler of handlers.flat()) if (typeof handler==="function") {
        if (state===status) handler.apply(receiver,result);
        else if (state==="pending") callbacks[status].push(handler);
      }
      return d;
    }
    function send(status,context,args) {
      if (state!=="pending") return d;
      if (status!=="progress") {
        receiver=context; result=args; state=status;
        if (status==="resolved") done(args[0]); else fail(args[0]);
      }
      for (const handler of callbacks[status]) handler.apply(context,args);
      return d;
    }
    promise.catch(select.noop);
    const d={
      resolveWith:(context,args=[])=>send("resolved",context,args),
      rejectWith:(context,args=[])=>send("rejected",context,args),
      resolve(...args){return d.resolveWith(this,args);},
      reject(...args){return d.rejectWith(this,args);},
      notify(...args){return send("progress",this,args);},
      state:()=>state, done:(...fns)=>add("resolved",fns), fail:(...fns)=>add("rejected",fns),
      progress:(...fns)=>add("progress",fns), always:(...fns)=>d.done(...fns).fail(...fns),
      then:(ok,err)=>promise.then(ok,err), catch:err=>promise.catch(err), promise:()=>d
    };
    if (init) init.call(d,d);
    return d;
  };
  select.when=(...tasks)=>{
    const deferred=select.Deferred();
    Promise.all(tasks).then(values=>{deferred.resolve(...values);},error=>{deferred.reject(error);});
    return deferred;
  };
  select.active=0;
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
    const notify=(name,args=[])=>{
      if (opts.global!==false) select(document).trigger("ajax"+name,args);
    };
    const task=Promise.resolve().then(()=>{
      if (opts.beforeSend?.call(context,task,opts)===false) task.abort();
      notify("Send",[task,opts]);
      return fetch(target,{method,body,headers,signal:controller.signal});
    }).then(async response=>{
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
    task.setRequestHeader=(name,value)=>headers.set(name,value);
    task.status=0;
    task.getResponseHeader=()=>null;
    task.done = fn => { task.then(success(fn),()=>{}); return task; };
    task.fail = fn => { task.catch(failure(fn)); return task; };
    task.always = fn => { task.then(success(fn),failure(fn)); return task; };
    task.abort = () => controller.abort();
    if (opts.success) task.done(opts.success);
    if (opts.error) task.fail(opts.error);
    if (opts.global!==false && ++select.active===1) notify("Start");
    const finish=(outcome,result)=>{
      notify(outcome,[task,opts,result]);
      opts.complete?.call(context,task,task.statusText);
      notify("Complete",[task,opts]);
      if (opts.global!==false && --select.active===0) notify("Stop");
    };
    task.then(value=>finish("Success",value),err=>finish("Error",err));
    return task;
  };
  for (const method of ["get","post"]) {
    select[method] = function(url,data,success,dataType) {
      if (typeof data === "function") { dataType=success; success=data; data=undefined; }
      return select.ajax({url,method,data,success,dataType});
    };
  }
  select.fn = select.prototype = Nodes.prototype;
  select.fn.extend=select.extend;
  select.fn.jquery="3.7.1-compat";
  select.isFunction=value=>typeof value==="function";
  select.isArray=Array.isArray;
  select.isPlainObject=value=>value!=null && typeof value==="object" &&
    [null,Object.prototype].includes(Object.getPrototypeOf(value));
  select.isEmptyObject=value=>!Object.keys(value ?? {}).length;
  select.isNumeric=value=>["string","number"].includes(typeof value) && String(value).trim()!=="" && isFinite(value);
  select.trim=value=>String(value ?? "").trim();
  select.type=value=>Object.prototype.toString.call(value).slice(8,-1).toLowerCase();
  select.proxy=(fn,context,...args)=>{
    if (typeof context==="string") return select.proxy(fn[context],fn,...args);
    return typeof fn==="function" ? function(...rest){return fn.call(context ?? this,...args,...rest);} : undefined;
  };
  select.each=(values,fn)=>{
    if (typeof values?.length==="number") {
      for (let i=0;i<values.length;i++) if (fn.call(values[i],i,values[i])===false) break;
    } else for (const key of Object.keys(values ?? {})) if (fn.call(values[key],key,values[key])===false) break;
    return values;
  };
  select.map=(values,fn)=>{
    const result=[];
    select.each(values,(key,value)=>{
      const item=fn(value,key);
      if (Array.isArray(item)) result.push(...item); else if (item!=null) result.push(item);
    });
    return result;
  };
  select.grep=(values,fn,invert=false)=>Array.from(values).filter((el,i)=>!!fn(el,i)!==invert);
  select.inArray=(value,items,start)=>items ? Array.prototype.indexOf.call(items,value,start) : -1;
  select.contains=(a,b)=>a!==b && a.contains(b);
  select.makeArray=value=>value==null ? [] : typeof value!=="string" && value.length!=null ? Array.from(value) : [value];
  select.merge=(a,b)=>{Array.prototype.push.apply(a,Array.from(b));return a;};
  select.data=(el,...args)=>select(el).data(...args);
  select.removeData=(el,key)=>select(el).removeData(key);
  select.parseJSON=JSON.parse;
  select.parseHTML=parse;
  select.noop=()=>{};
  select.noConflict=()=>select;
  select.now=Date.now;
  select.escapeSelector=CSS.escape;
  select.getJSON=(url,data,success)=>typeof data==="function" ? select.get(url,undefined,data,"json") : select.get(url,data,success,"json");
  select.event={fixHooks:{},special:{}};
  select.expr={pseudos:{}};
  select.expr[":"]=select.expr.pseudos;
  select.Event=function(name,props={}) {
    const {type,ns}=parseEvent(name.type ?? name);
    const e=new CustomEvent(type,{bubbles:true,cancelable:true});
    e.bpNamespace=ns;
    e.isDefaultPrevented=()=>e.defaultPrevented;
    for (const [key,value] of Object.entries(props)) Object.defineProperty(e,key,{value,configurable:true});
    return e;
  };
  select.fn.bind=select.fn.on;
  select.fn.unbind=select.fn.off;
  select.fn.hover=function(enter,leave=enter) {return this.on("mouseenter",enter).on("mouseleave",leave);};
  for (const name of words("ajaxComplete ajaxError ajaxSend ajaxStart ajaxStop ajaxSuccess click dblclick change focus blur focusin focusout keydown keyup keypress mouseup mousedown mousemove mouseenter mouseleave mouseover mouseout contextmenu select resize scroll submit")) {
    select.fn[name]=function(...args){return args.length ? this.on(name,...args) : this.trigger(name);};
  }
  for (const axis of ["Top","Left"]) {
    select.fn["scroll"+axis]=function(value) {
      const key="scroll"+axis;
      const target=el=>el===window || el===document ? document.scrollingElement : el;
      if (value===undefined) return target(this[0])?.[key];
      return this.each(function(){target(this)[key]=value;});
    };
  }
  for (const [name,show] of Object.entries({fadeIn:true,fadeOut:false,slideDown:true,slideUp:false,slideToggle:null,fadeToggle:null})) {
    select.fn[name]=function(...args){
      this.toggle(show);
      const done=args.find(select.isFunction);
      if (done) this.each(function(){queueMicrotask(()=>done.call(this));});
      return this;
    };
  }
  select.fn.stop=function(){return this.each(function(){this.getAnimations?.().forEach(animation=>animation.finish());});};
  window.jQuery = select;
})();
