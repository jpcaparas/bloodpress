"use strict";

// Component renderer for scripts using the React and wp.element interfaces.
// Each mount owns an ordered set of children. A component may return several
// nodes or none, so a pair of empty text nodes bounds its place in the DOM.
(()=>{
  const wp=window.wp ||= {};
  const tag=name=>Symbol.for("react."+name);
  const Fragment=tag("fragment"), Suspense=tag("suspense"), StrictMode=tag("strict_mode");
  const element=tag("element"), text=Symbol("text"), portal=tag("portal");
  const isValidElement=value=>value?.$$typeof===element || value?.$$typeof===tag("transitional.element");
  const isEmpty=value=>value==null || typeof value==="boolean";
  const flatten=(input,keepEmpty=false)=>{
    const result=[];
    function visit(value) {
      if (Array.isArray(value) || (typeof value==="object" && value?.[Symbol.iterator])) {
        for (const child of value) visit(child);
      } else if (isEmpty(value)) {
        if (keepEmpty) result.push(null);
      } else result.push(value);
    }
    if (input!=null) visit(input);
    return result;
  };
  function createElement(type,options,...children) {
    const {key,ref=null,__self,__source,...props}=options ?? {};
    if (children.length) props.children=children.length===1 ? children[0] : children;
    if (type?.defaultProps) for (const [k,v] of Object.entries(type.defaultProps)) {
      if (props[k]===undefined) props[k]=v;
    }
    return {$$typeof:element,type,key:key==null ? null : String(key),ref,props,_owner:null};
  }
  function cloneElement(node,options,...children) {
    return createElement(node.type,{...node.props,ref:node.ref,key:node.key,...options},...children);
  }
  const Children={
    count:input=>flatten(input,true).length,
    forEach:(input,fn,context)=>flatten(input,true).forEach(fn,context),
    map:(input,fn,context)=>input==null ? input : flatten(flatten(input,true).map(fn,context)),
    only(value){if (!isValidElement(value)) throw new TypeError("Expected one element");return value;},
    toArray:input=>flatten(input)
  };
  function createContext(value) {
    const ctx={$$typeof:tag("context"),_currentValue:value,_currentValue2:value};
    ctx.Provider={$$typeof:tag("provider"),_context:ctx};
    ctx.Consumer=ctx;
    return ctx;
  }
  const createRef=()=>({current:null});
  const forwardRef=render=>({$$typeof:tag("forward_ref"),render});
  const memo=(type,compare)=>({$$typeof:tag("memo"),type,compare});
  function lazy(loader) {
    let value,task,failure;
    return {$$typeof:tag("lazy"),read(){
      if (failure) throw failure;
      if (value) return value;
      task ||= loader().then(module=>{value=module.default;},error=>{failure=error;});
      throw task;
    }};
  }
  function assignRef(ref,value) {
    if (typeof ref==="function") ref(value);
    else if (ref) ref.current=value;
  }
  const instances=new WeakMap(), roots=new WeakMap(), dirty=new Set();
  let rendering, batch, nextId=0, scheduled=false;
  function change(frame) {
    if (!frame || frame.removed) return;
    dirty.add(frame);
    if (!scheduled) {
      scheduled=true;
      queueMicrotask(flush);
    }
  }
  function flush() {
    scheduled=false;
    if (!dirty.size) return;
    // Parents update first. Reusing or unmounting a child clears its work.
    const frames=Array.from(dirty).sort((a,b)=>a.depth-b.depth);
    commit(()=>{
      for (const item of frames) if (dirty.has(item) && !item.removed) update(item,item.node,item.context);
    });
  }
  function commit(work,staticOnly=false) {
    const previous=batch;
    const queue=batch={refs:[],layout:[],effects:[]};
    try { work(); } finally { batch=previous; }
    if (staticOnly) return;
    for (const run of queue.refs) run();
    for (const run of queue.layout) run();
    if (queue.effects.length) queueMicrotask(()=>{for (const run of queue.effects) run();});
  }
  function Component(props,context,updater) {
    this.props=props;
    this.context=context;
    this.refs={};
    this.updater=updater;
  }
  Component.prototype.isReactComponent={};
  Component.prototype.setState=function(update,after) {
    const frame=instances.get(this);
    if (!frame) return;
    frame.pending.push(update);
    if (after) frame.after.push(after);
    if (!frame.receiving) change(frame);
  };
  Component.prototype.forceUpdate=function(after) {
    const frame=instances.get(this);
    if (!frame) return;
    frame.force=true;
    if (after) frame.after.push(after);
    change(frame);
  };
  function PureComponent(...args) { Component.apply(this,args); }
  PureComponent.prototype=Object.create(Component.prototype);
  PureComponent.prototype.constructor=PureComponent;
  PureComponent.prototype.isPureReactComponent=true;
  function equal(a,b) {
    if (Object.is(a,b)) return true;
    if (a==null || b==null || typeof a!=="object" || typeof b!=="object") return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length && keys.every(k=>Object.hasOwn(b,k) && Object.is(a[k],b[k]));
  }
  function slot(make) {
    if (!rendering) throw new Error("Hooks need a rendering component");
    const index=rendering.cursor++;
    return rendering.hooks[index] ??= make(rendering);
  }
  const useRef=value=>slot(()=>createRefWith(value));
  const createRefWith=value=>({current:value});
  const useContext=context=>rendering.context.has(context) ? rendering.context.get(context) : context._currentValue;
  const useId=()=>slot(()=>({id:":bp"+(++nextId)+":"})).id;
  function useReducer(reducer,initial,init) {
    const state=slot(frame=>{
      const item={value:init ? init(initial) : initial,dispatch(action){
        const next=item.reducer(item.value,action);
        if (!Object.is(next,item.value)) {item.value=next;change(frame);}
      }};
      return item;
    });
    state.reducer=reducer;
    return [state.value,state.dispatch];
  }
  const reduceState=(value,action)=>typeof action==="function" ? action(value) : action;
  const useState=initial=>useReducer(reduceState,initial,x=>typeof x==="function" ? x() : x);
  function changed(entry,deps) {
    return !deps || !entry.deps || deps.length!==entry.deps.length ||
      deps.some((value,i)=>!Object.is(value,entry.deps[i]));
  }
  function useMemo(compute,deps) {
    const entry=slot(()=>({}));
    if (changed(entry,deps)) {entry.value=compute(); entry.deps=deps;}
    return entry.value;
  }
  const useCallback=(fn,deps)=>useMemo(()=>fn,deps);
  function effect(queue,run,deps) {
    const frame=rendering, entry=slot(()=>({}));
    if (changed(entry,deps)) {
      const token=entry.token=Symbol();
      entry.deps=deps;
      queue.push(()=>{
        if (frame.removed || token!==entry.token) return;
        if (typeof entry.dispose==="function") entry.dispose();
        entry.dispose=run();
      });
    }
  }
  const useEffect=(run,deps)=>effect(batch.effects,run,deps);
  const useLayoutEffect=(run,deps)=>effect(batch.layout,run,deps);
  function useImperativeHandle(ref,make,deps) {
    useLayoutEffect(()=>{
      if (!ref) return;
      assignRef(ref,make());
      return ()=>assignRef(ref,null);
    },deps && [...deps,ref]);
  }
  function useSyncExternalStore(subscribe,get) {
    const frame=rendering;
    const state=useRef({});
    Object.assign(state.current,{get,value:get()});
    useLayoutEffect(()=>{
      const check=()=>{
        const {value,get}=state.current;
        if (!Object.is(value,get())) change(frame);
      };
      const stop=subscribe(check);
      check();
      return stop;
    },[subscribe]);
    return state.current.value;
  }
  const startTransition=run=>run();

  const svg="http://www.w3.org/2000/svg";
  const noUnits=/^(animationIterationCount|aspectRatio|borderImage(Outset|Slice|Width)|columnCount|flex(Grow|Shrink|Positive|Negative|Order)?|fontWeight|grid(Area|Column|Row)(End|Span|Start)?|lineClamp|lineHeight|opacity|order|orphans|scale|tabSize|widows|zIndex|zoom|fillOpacity|stopOpacity|stroke(Dasharray|Dashoffset|Miterlimit|Opacity|Width))$/;
  function styles(style,old={},next={}) {
    for (const key in old) if (!(key in next)) {
      if (key.startsWith("--")) style.removeProperty(key);
      else style[key]="";
    }
    for (const [key,value] of Object.entries(next)) {
      if (old[key]===value) continue;
      if (key.startsWith("--")) style.setProperty(key,value ?? "");
      else style[key]=typeof value==="number" && value && !noUnits.test(key) ? value+"px" : value ?? "";
    }
  }
  function eventBinding(el,key,fn,frame) {
    const capture=key.endsWith("Capture") && !key.endsWith("PointerCapture");
    let type=key.slice(2,capture ? -7 : undefined).toLowerCase();
    if (type==="doubleclick") type="dblclick";
    if (type==="change" && (el.localName==="textarea" || el.localName==="input" &&
      !/^(file|radio|checkbox|range|color|date|time)$/.test(el.type))) type="input";
    const list=frame.events ||= {};
    if (list[key]) el.removeEventListener(list[key].type,list[key].listener,capture);
    if (typeof fn!=="function") {delete list[key];return;}
    const listener=event=>{
      if (!event.nativeEvent) Object.defineProperties(event,{
        nativeEvent:{value:event},persist:{value:()=>{}},isDefaultPrevented:{value:()=>event.defaultPrevented},
        isPropagationStopped:{value:()=>event.cancelBubble}
      });
      fn(event);
    };
    list[key]={listener,type};
    el.addEventListener(type,listener,capture);
  }
  const attrName={className:"class",htmlFor:"for",httpEquiv:"http-equiv",acceptCharset:"accept-charset",
    charSet:"charset",tabIndex:"tabindex",xlinkHref:"xlink:href",crossOrigin:"crossorigin"};
  const booleans=new Set("autoFocus autoPlay allowFullScreen controls checked default defer disabled hidden loop multiple muted open playsInline readOnly required reversed selected noValidate formNoValidate inert".split(" "));
  function property(frame,key,value,old) {
    const el=frame.start;
    if (/^(children|dangerouslySetInnerHTML|key|ref|suppressContentEditableWarning|suppressHydrationWarning)$/.test(key)) return;
    if (key==="style") {styles(el.style,old ?? {},value ?? {});return;}
    if (/^on[A-Z]/.test(key)) {eventBinding(el,key,value,frame);return;}
    if (/^on/i.test(key) || !/^[a-zA-Z_:][\w.:_-]*$/.test(key)) return;
    if (key==="defaultValue" || key==="defaultChecked") {
      if (value!=null) el[key]=value;
      return;
    }
    if (key==="checked" || key==="selected" || key==="muted") {
      el[key]=Boolean(value);
      return;
    }
    if (key==="value" && "value" in el && !["li","meter","progress"].includes(el.localName)) {
      if (value==null) return;
      if (el.multiple && Array.isArray(value)) {
        const wanted=new Set(value.map(String));
        for (const opt of el.options) opt.selected=wanted.has(opt.value);
      } else if (el.value!==String(value)) el.value=value;
      return;
    }
    let name=attrName[key] ?? key;
    if (el.namespaceURI===svg && /^(fill|stroke|clip|font|marker|text|stop|color|pointer|dominant|shape|vector)[A-Z]/.test(name)) {
      name=name.replace(/[A-Z]/g,letter=>"-"+letter.toLowerCase());
    }
    if (booleans.has(key)) el.toggleAttribute(name,!!value);
    else if (value==null || typeof value==="function" || typeof value==="symbol") el.removeAttribute(name);
    else el.setAttribute(name,String(value));
  }
  function refChange(frame,ref,target) {
    if (frame.ref===ref) return;
    if (frame.ref) assignRef(frame.ref,null);
    frame.ref=ref;
    if (ref) batch.refs.push(()=>{ if (!frame.removed && ref===frame.ref) assignRef(ref,target); });
  }
  function host(frame,node,old) {
    const el=frame.start, props=node.props, before=old?.props ?? {};
    for (const key of Object.keys(before)) if (!(key in props)) property(frame,key,null,before[key]);
    for (const [key,value] of Object.entries(props)) {
      if (key!=="value" && (value!==before[key] || key==="checked")) property(frame,key,value,before[key]);
    }
    if (props.dangerouslySetInnerHTML) {
      if (frame.children.length) clear(frame);
      const html=props.dangerouslySetInnerHTML.__html ?? "";
      if (html!==before.dangerouslySetInnerHTML?.__html) el.innerHTML=html;
    } else {
      if (before.dangerouslySetInnerHTML) el.replaceChildren();
      if (props.children!=null || frame.children.length) reconcile(frame,props.children,frame.context);
    }
    if (props.value!=null) property(frame,"value",props.value,before.value);
    if (!old && props.autoFocus) batch.layout.push(()=>el.focus());
    refChange(frame,node.ref,el);
  }

  function mount(parent,before,node,depth) {
    let start,end,container=parent,limit=null;
    const type=node.type;
    if (type===text) start=end=document.createTextNode("");
    else if (typeof type==="string") {
      const inSvg=type==="svg" || (parent.namespaceURI===svg && parent.localName!=="foreignObject");
      start=end=container=inSvg ? document.createElementNS(svg,type) : document.createElement(type);
    } else {
      start=document.createTextNode("");
      end=limit=document.createTextNode("");
      if (type===portal) {
        container=node.containerInfo;
        limit=document.createTextNode("");
        container.appendChild(limit);
      }
    }
    parent.insertBefore(start,before);
    if (end!==start) parent.insertBefore(end,before);
    return {start,end,container,limit,depth,children:[],hooks:[],pending:[],after:[]};
  }
  function clear(frame) {
    for (const child of frame.children) unmount(child);
    frame.children=[];
  }
  function unmount(frame) {
    if (frame.removed) return;
    frame.removed=true;
    dirty.delete(frame);
    if (frame.instance) {
      frame.instance.componentWillUnmount?.();
      instances.delete(frame.instance);
    }
    if (frame.ref) assignRef(frame.ref,null);
    for (const hook of frame.hooks) if (typeof hook.dispose==="function") hook.dispose();
    clear(frame);
    if (frame.node?.type===portal) frame.limit.remove();
    frame.start.remove();
    if (frame.end!==frame.start) frame.end.remove();
  }
  function reorder(frame,parent,before) {
    if (frame.start===before || frame.end.nextSibling===before) return;
    let node=frame.start;
    while (node) {
      const following=node.nextSibling;
      parent.insertBefore(node,before);
      if (node===frame.end) break;
      node=following;
    }
  }
  function normalize(value) {
    if (isValidElement(value)) return value;
    if (value?.$$typeof===portal) return {...value,type:portal};
    if (["number","string","bigint"].includes(typeof value)) return {type:text,content:String(value)};
    throw new TypeError("Component returned an unsupported child");
  }
  function reconcile(frame,input,context) {
    const previous=new Map(frame.children.map(child=>[child.key,child]));
    const parent=frame.container, items=flatten(input,true);
    const next=[], keys=new Set();
    let cursor=frame.children[0]?.start ?? frame.limit;
    for (let i=0;i<items.length;i++) {
      if (items[i]==null) continue;
      const node=normalize(items[i]);
      let key=node.key==null ? i : "$"+node.key;
      if (keys.has(key)) key=i;
      keys.add(key);
      const old=previous.get(key);
      let child;
      if (old && old.node.type===node.type && old.node.containerInfo===node.containerInfo) {
        previous.delete(key);
        child=old;
        reorder(child,parent,cursor);
      } else {
        child=mount(parent,cursor,node,frame.depth+1);
        child.key=key;
      }
      next.push(child);
      try { update(child,node,context); }
      catch (error) {
        frame.children=[...next,...previous.values()];
        throw error;
      }
      cursor=child.end.nextSibling;
    }
    for (const leftover of previous.values()) unmount(leftover);
    frame.children=next;
  }

  function classView(frame,Type,node,old) {
    const props=node.props, field=Type.contextType, env=frame.context;
    const ctx=field ? (env.has(field) ? env.get(field) : field._currentValue) : {};
    const initial=!frame.instance;
    const view=frame.instance ??=new Type(props,ctx);
    const before=view.state, prev=view.props;
    instances.set(view,frame);
    const derive=Type.getDerivedStateFromProps;
    if (!derive && !view.getSnapshotBeforeUpdate) {
      frame.receiving=true;
      try {
        if (initial) (view.UNSAFE_componentWillMount ?? view.componentWillMount)?.call(view);
        else if (props!==prev) {
          (view.UNSAFE_componentWillReceiveProps ?? view.componentWillReceiveProps)?.call(view,props,ctx);
        }
      } finally { frame.receiving=false; }
    }
    let state=view.state;
    for (const entry of frame.pending.splice(0)) {
      const patch=typeof entry==="function" ? entry.call(view,state,props) : entry;
      if (patch!=null) state={...state,...patch};
    }
    if (derive) {
      const patch=derive(props,state);
      if (patch!=null) state={...state,...patch};
    }
    const draw=initial || frame.force || field && ctx!==view.context || (view.shouldComponentUpdate ?
      view.shouldComponentUpdate(props,state,ctx)!==false : !view.isPureReactComponent || !equal(state,before) || !equal(props,prev));
    frame.force=false;
    if (draw && !initial && !derive && !view.getSnapshotBeforeUpdate) {
      (view.UNSAFE_componentWillUpdate ?? view.componentWillUpdate)?.call(view,props,state,ctx);
    }
    view.props=props;
    view.state=state;
    view.context=ctx;
    if (draw) {
      const children=view.render();
      const snapshot=initial ? undefined : view.getSnapshotBeforeUpdate?.(prev,before);
      try { reconcile(frame,children,env); }
      catch (error) {
        if (error?.then || !(Type.getDerivedStateFromError || view.componentDidCatch)) throw error;
        clear(frame);
        if (Type.getDerivedStateFromError) {
          view.state={...view.state,...Type.getDerivedStateFromError(error)};
          reconcile(frame,view.render(),env);
        }
        view.componentDidCatch?.(error,{componentStack:""});
      }
      batch.layout.push(()=>{
        if (frame.removed) return;
        if (initial) view.componentDidMount?.();
        else view.componentDidUpdate?.(prev,before,snapshot);
      });
    }
    refChange(frame,node.ref,view);
    const callbacks=frame.after.splice(0);
    if (callbacks.length) batch.layout.push(()=>{for (const callback of callbacks) callback.call(view);});
  }
  function update(frame,node,context) {
    const old=frame.node;
    const forced=dirty.delete(frame);
    if (old===node && !forced && context===frame.context) return;
    const sameContext=context===frame.context;
    frame.node=node;
    frame.context=context;
    const {props,ref}=node;
    let type=node.type;
    if (type===text) {
      if (node.content!==old?.content) frame.start.data=node.content;
      return;
    }
    if (typeof type==="string") {host(frame,node,old);return;}
    if (type===portal) {reconcile(frame,node.children,context);return;}
    if (type===Fragment || type===StrictMode || type===tag("profiler")) {
      reconcile(frame,props.children,context);return;
    }
    if (type===Suspense) {
      try {reconcile(frame,props.children,context);}
      catch (waiting) {
        if (!waiting?.then) throw waiting;
        clear(frame);
        waiting.then(()=>change(frame));
        reconcile(frame,props.fallback,context);
      }
      return;
    }
    if (type?.$$typeof===tag("lazy")) type=type.read();
    while (type?.$$typeof===tag("memo")) {
      if (!forced && old && sameContext && old.ref===ref && (type.compare || equal)(old.props,props)) return;
      type=type.type;
    }
    if (type?.$$typeof===tag("provider")) {
      if (!sameContext || !old || !Object.is(props.value,old.props.value)) {
        frame.scope=new Map(context).set(type._context,props.value);
      }
      reconcile(frame,props.children,frame.scope);
      return;
    }
    if (type?.$$typeof===tag("context")) {
      const value=context.has(type) ? context.get(type) : type._currentValue;
      reconcile(frame,props.children(value),context);
      return;
    }
    if (type?.prototype?.isReactComponent || type?.prototype?.render) {
      classView(frame,type,node,old);
      return;
    }
    const previous=rendering;
    let result;
    const local={refs:batch.refs,layout:[],effects:[]}, outer=batch;
    batch=local;
    rendering=frame;
    frame.cursor=0;
    try {
      if (type?.$$typeof===tag("forward_ref")) result=type.render(props,ref);
      else if (typeof type==="function") result=type(props,{});
      else throw new TypeError("Cannot render component "+String(type));
    } finally { rendering=previous;batch=outer; }
    reconcile(frame,result,context);
    batch.layout.push(...local.layout);
    batch.effects.push(...local.effects);
  }

  function createPortal(children,containerInfo,key=null) {
    return {$$typeof:portal,key,children,containerInfo};
  }
  function createRoot(container,staticOnly=false) {
    if (!container?.insertBefore) throw new TypeError("A component root needs a DOM container");
    if (roots.has(container)) return roots.get(container);
    const frame={container,limit:null,depth:0,children:[],context:new Map()};
    let mounted=false;
    const root={
      render(content,done){
        if (!mounted) {container.replaceChildren();mounted=true;}
        commit(()=>reconcile(frame,content,frame.context),staticOnly===true);
        const result=frame.children[0]?.instance ?? frame.children[0]?.start ?? null;
        done?.call(result);
        return result;
      },
      unmount(){clear(frame);roots.delete(container);}
    };
    roots.set(container,root);
    return root;
  }
  const render=(node,container,done)=>createRoot(container).render(node,done);
  const hydrateRoot=(container,node)=>{
    const root=createRoot(container);
    root.render(node);
    return root;
  };
  function unmountComponentAtNode(container) {
    if (!roots.has(container)) return false;
    roots.get(container).unmount();
    return true;
  }
  function findDOMNode(target) {
    if (target?.nodeType) return target;
    const frame=instances.get(target);
    if (!frame) return null;
    for (let el=frame.start.nextSibling;el && el!==frame.end;el=el.nextSibling) {
      if (el.nodeType===1 || el.nodeValue) return el;
    }
    return null;
  }
  const flushSync=fn=>{const result=fn?.();flush();return result;};
  const React={
    createElement,cloneElement,isValidElement,Children,Component,PureComponent,createContext,createRef,
    createFactory:type=>createElement.bind(null,type),memo,forwardRef,lazy,Fragment,Suspense,StrictMode,
    Profiler:tag("profiler"),useReducer,useCallback,useState,useRef,useMemo,useEffect,useContext,useId,
    useImperativeHandle,useSyncExternalStore,useLayoutEffect,useInsertionEffect:useLayoutEffect,useDebugValue(){},
    useDeferredValue:value=>value,startTransition,useTransition:()=>[false,startTransition],version:"18.3.1-compat"
  };
  const ReactDOM={
    createRoot,createPortal,hydrateRoot,render,hydrate:render,unmountComponentAtNode,findDOMNode,
    flushSync,unstable_batchedUpdates:(fn,...args)=>fn(...args),version:React.version
  };
  const jsx=(type,props,key)=>createElement(type,key===undefined ? props : {...props,key});
  window.React=React;
  window.ReactDOM=ReactDOM;
  window.ReactJSXRuntime={jsx,jsxs:jsx,jsxDEV:jsx,Fragment};
  function RawHTML({children,...props}) {
    return createElement("div",{...props,dangerouslySetInnerHTML:{__html:children}});
  }
  function renderToString(node) {
    const parent=document.createElement("div");
    createRoot(parent,true).render(node);
    return parent.innerHTML;
  }
  // Only substitute named elements supplied by the caller. Translations
  // cannot add attributes or cause arbitrary markup to be interpreted.
  function createInterpolateElement(source,elements) {
    const stack=[{children:[]}];
    for (const part of String(source).split(/(<\/?[\w.-]+\s*\/?>)/g)) {
      const match=part.match(/^<(\/?)([\w.-]+)\s*(\/?)>$/);
      const current=stack.at(-1);
      if (!match || !Object.hasOwn(elements,match[2])) { if (part) current.children.push(part);continue; }
      const [,end,name,empty]=match;
      if (empty) current.children.push(elements[name]);
      else if (!end) stack.push({name,children:[]});
      else {
        if (current.name!==name) throw new Error("Unbalanced interpolation tags");
        stack.pop();
        stack.at(-1).children.push(cloneElement(elements[name],{},...current.children));
      }
    }
    if (stack.length!==1) throw new Error("Unclosed interpolation tag");
    return createElement(Fragment,null,...stack[0].children);
  }
  wp.element={...React,...ReactDOM,RawHTML,renderToString,createInterpolateElement,
    createRoot:container=>createRoot(container),
    isEmptyElement:node=>flatten(node).length===0,
    concatChildren:(...children)=>flatten(children),
    switchChildrenNodeName:(children,name)=>Children.map(children,node=>
      createElement(name,isValidElement(node) ? node.props : {children:node}))};
})();
