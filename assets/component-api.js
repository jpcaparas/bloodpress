"use strict";

(()=>{
  const wp=window.wp ||= {};
  const {createElement:h,createContext,useMemo,useState,useRef,useLayoutEffect,useEffect,
    useContext,useSyncExternalStore,Fragment,forwardRef}=wp.element;
  function isShallowEqual(a,b) {
    if (Object.is(a,b)) return true;
    if (!a || !b || typeof a!=="object" || typeof b!=="object") return false;
    const keys=Object.keys(a);
    return keys.length===Object.keys(b).length && keys.every(key=>Object.hasOwn(b,key) && Object.is(a[key],b[key]));
  }
  wp.isShallowEqual=isShallowEqual;
  wp.htmlEntities={decodeEntities(text) {
    if (typeof text!=="string" || !text.includes("&")) return text;
    const area=document.createElement("textarea");
    area.innerHTML=text.replace(/</g,"&lt;");
    return area.value;
  }};
  const flow=steps=>(...args)=>steps.reduce((value,fn,index)=>index ? fn(value) : fn(...args),args[0]);
  const compose=(...steps)=>flow(steps.flat().reverse());
  function createHigherOrderComponent(factory,name) {
    return View=>{
      const Wrap=factory(View);
      Wrap.displayName=name+"("+(View.displayName || View.name || "Component")+")";
      return Wrap;
    };
  }
  const ids=new Map();
  function useInstanceId(type,prefix,requested) {
    return useMemo(()=>{
      if (requested!=null) return requested;
      const number=ids.get(type) ?? 0;
      ids.set(type,number+1);
      return prefix ? prefix+"-"+number : number;
    },[type,prefix,requested]);
  }
  function usePrevious(value) {
    const previous=useRef();
    useEffect(()=>{previous.current=value;},[value]);
    return previous.current;
  }
  function useMergeRefs(refs) {
    return useMemo(()=>node=>{
      for (const ref of refs) {
        if (typeof ref==="function") ref(node);
        else if (ref) ref.current=node;
      }
    },refs);
  }
  wp.compose={compose,pipe:(...steps)=>flow(steps.flat()),createHigherOrderComponent,
    useInstanceId,usePrevious,useMergeRefs,
    withInstanceId:View=>props=>h(View,{...props,instanceId:useInstanceId(View)}),
    ifCondition:test=>View=>props=>test(props) ? h(View,props) : null,
    useMediaQuery(query) {
      const matcher=useMemo(()=>matchMedia(query),[query]);
      return useSyncExternalStore(fn=>{
        matcher.addEventListener("change",fn);
        return ()=>matcher.removeEventListener("change",fn);
      },()=>matcher.matches);
    }
  };

  const storeName=store=>typeof store==="string" ? store : store?.name;
  function combineReducers(reducers) {
    const entries=Object.entries(reducers).filter(([,fn])=>typeof fn==="function");
    return (state={},action)=>{
      let changed=Object.keys(state).length!==entries.length;
      const next={};
      for (const [key,fn] of entries) {
        next[key]=fn(state[key],action);
        if (!Object.is(state[key],next[key])) changed=true;
      }
      return changed ? next : state;
    };
  }
  const Registry=createContext(null);
  function createRegistry(seed={},parent) {
    const stores=new Map(), listeners=new Set();
    let revision=0,paused=0;
    const pending=new Set();
    function notify(name) {
      pending.add(name);
      if (paused) return;
      revision++;
      const changes=new Set(pending);
      pending.clear();
      for (const {call,key} of [...listeners]) if (!key || changes.has(key)) call();
    }
    const lookup=store=>stores.get(storeName(store));
    const registry={
      stores:Object.create(null),
      register(descriptor) {
        const name=storeName(descriptor);
        if (!name || stores.has(name)) return;
        const store=descriptor.instantiate(registry);
        stores.set(name,store);
        registry.stores[name]=store;
        store.subscribe(()=>notify(name));
        notify(name);
      },
      registerStore(name,options) {
        registry.register(createReduxStore(name,options));
        return lookup(name).store;
      },
      select:name=>lookup(name)?.getSelectors() ?? parent?.select(name),
      resolveSelect:name=>lookup(name)?.getResolveSelectors?.() ?? registry.select(name),
      dispatch:name=>lookup(name)?.getActions() ?? parent?.dispatch(name),
      subscribe(call,store) {
        const item={call,key:storeName(store)};
        listeners.add(item);
        return ()=>listeners.delete(item);
      },
      batch(run) {
        paused++;
        try {return run();}
        finally {if (!--paused && pending.size) notify(pending.values().next().value);}
      },
      revision:()=>revision
    };
    for (const [name,config] of Object.entries(seed)) registry.registerStore(name,config);
    return registry;
  }
  function createReduxStore(name,options) {
    return {name,instantiate(registry){
      const {reducer,controls={},resolvers={}}=options;
      const listeners=new Set(),actions={},selectors={},resolveSelectors={},resolution=new Map();
      let state=reducer(options.initialState,{type:"@@init"});
      function notify() { for (const call of [...listeners]) call(); }
      function dispatch(action) {
        if (typeof action==="function") return action({
          dispatch:Object.assign(dispatch,actions),select:selectors,resolveSelect:resolveSelectors,registry
        });
        if (action?.then) return action.then(dispatch);
        if (typeof action?.next==="function") return advance(action);
        if (action==null) return action;
        const control=controls[action.type];
        if (typeof control==="function") return control(action);
        const next=reducer(state,action);
        if (next!==state) {state=next;notify();}
        return action;
      }
      async function advance(iterator) {
        let reply,method="next";
        for (;;) {
          const {done,value}=iterator[method](reply);
          if (done) return value;
          try {
            reply=await (value?.then ? value : dispatch(value));
            method="next";
          } catch (error) {
            if (!iterator.throw) throw error;
            reply=error;method="throw";
          }
        }
      }
      for (const [key,create] of Object.entries(options.actions ?? {})) {
        actions[key]=(...args)=>{
          const value=dispatch(create(...args));
          return Promise.resolve(value);
        };
      }
      const token=(key,args)=>JSON.stringify([key,args]);
      function resolve(key,args) {
        const id=token(key,args);
        if (!resolvers[key] || resolution.has(id)) return resolution.get(id)?.task;
        const resolver=resolvers[key];
        const entry={pending:true};
        resolution.set(id,entry);
        entry.task=Promise.resolve().then(()=>dispatch((resolver.fulfill ?? resolver)(...args))).finally(()=>{
          entry.pending=false;
          notify();
        });
        return entry.task;
      }
      for (const [key,fn] of Object.entries(options.selectors ?? {})) {
        const invoke=fn.isRegistrySelector ? fn(registry.select) : fn;
        selectors[key]=(...args)=>{if (resolvers[key]) resolve(key,args);return invoke(state,...args);};
        resolveSelectors[key]=async(...args)=>{await resolve(key,args);return invoke(state,...args);};
      }
      selectors.isResolving=(key,args=[])=>resolution.get(token(key,args))?.pending===true;
      selectors.hasFinishedResolution=(key,args=[])=>resolution.get(token(key,args))?.pending===false;
      selectors.hasStartedResolution=(key,args=[])=>resolution.has(token(key,args));
      actions.invalidateResolution=(key,args=[])=>{resolution.delete(token(key,args));notify();};
      const subscribe=fn=>{listeners.add(fn);return ()=>listeners.delete(fn);};
      return {getSelectors:()=>selectors,getActions:()=>actions,getResolveSelectors:()=>resolveSelectors,
        subscribe,store:{getState:()=>state,dispatch,subscribe}};
    }};
  }
  const registry=createRegistry();
  const useRegistry=()=>useContext(Registry) || registry;
  function useSelect(read,deps) {
    const current=useRegistry();
    if (typeof read!=="function") return current.select(read);
    const previous=useRef();
    const revision=useSyncExternalStore(current.subscribe,current.revision);
    return useMemo(()=>{
      const value=read(current.select,current);
      if (!isShallowEqual(previous.current,value)) previous.current=value;
      return previous.current;
    },deps && [current,revision,...deps]);
  }
  function useDispatch(name) {
    const current=useRegistry();
    return name ? current.dispatch(name) : current.dispatch;
  }
  const withSelect=read=>View=>props=>h(View,{...props,...useSelect((select,current)=>read(select,props,current))});
  const withDispatch=map=>View=>props=>{
    const current=useRegistry();
    return h(View,{...props,...map(current.dispatch,props,current)});
  };
  wp.data={...registry,combineReducers,createReduxStore,createRegistry,useSelect,useDispatch,useRegistry,
    withSelect,withDispatch,RegistryProvider:Registry.Provider,RegistryConsumer:Registry.Consumer,
    withRegistry:View=>props=>h(View,{...props,registry:useRegistry()}),
    createRegistrySelector:fn=>Object.assign(fn,{isRegistrySelector:true})};

  // A provider owns its fills. Only the consumers of a changed slot redraw.
  function slots() {
    const children=new Map(),readers=new Map();
    const none=[];
    return {
      list:key=>children.get(key) || none,
      subscribe(key,fn) {
        const group=readers.get(key) || new Set();
        group.add(fn);readers.set(key,group);
        return ()=>group.delete(fn);
      },
      change(key,id,value) {
        const items=(children.get(key) ?? []).filter(item=>item.id!==id);
        if (value!==undefined) items.push({id,value});
        children.set(key,items);
        for (const notify of readers.get(key) ?? []) notify();
      }
    };
  }
  const Slots=createContext(slots());
  function SlotFillProvider({children}) {
    const registry=useMemo(slots,[]);
    return h(Slots.Provider,{value:registry},children);
  }
  function useSlotFills(name) {
    const provider=useContext(Slots);
    const fills=useSyncExternalStore(fn=>provider.subscribe(name,fn),()=>provider.list(name));
    return useMemo(()=>fills.map(entry=>entry.value),[fills]);
  }
  function Fill({name,children}) {
    const provider=useContext(Slots),key=useRef({});
    useLayoutEffect(()=>{
      provider.change(name,key,children);
      return ()=>provider.change(name,key,undefined);
    },[provider,name,children]);
    return null;
  }
  function Slot({name,children,fillProps={},bubblesVirtually}) {
    const fills=useSlotFills(name).map(value=>typeof value==="function" ? value(fillProps) : value);
    return typeof children==="function" ? children(fills) : h(Fragment,null,fills.length ? fills : children);
  }
  function createSlotFill(name) {
    const NamedFill=props=>h(Fill,{...props,name});
    const NamedSlot=props=>h(Slot,{...props,name});
    NamedFill.Slot=NamedSlot;
    return {Fill:NamedFill,Slot:NamedSlot};
  }

  // Plugin bundles register their edit, save and transform callbacks as
  // soon as the script loads. Keep these definitions local to this page.
  const blockTypes=new Map();
  wp.blocks ||= {
    registerBlockType(input,settings={}) {
      const metadata=typeof input==="string" ? {name:input} : input;
      const name=metadata?.name;
      if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(name) || blockTypes.has(name)) return;
      const definition={...metadata,...settings,name};
      const registered=wp.hooks?.applyFilters("blocks.registerBlockType",definition,name) ?? definition;
      blockTypes.set(name,registered);
      return registered;
    },
    getBlockType:name=>blockTypes.get(name),
    getBlockTypes:()=>[...blockTypes.values()],
    unregisterBlockType(name) {
      const previous=blockTypes.get(name);
      blockTypes.delete(name);
      return previous;
    },
    createBlock(name,attributes={},innerBlocks=[]) {
      return {name,attributes,innerBlocks,clientId:crypto.randomUUID(),isValid:true};
    }
  };
  const useBlockProps=(props={})=>({...props,className:["wp-block",props.className].filter(Boolean).join(" ")});
  useBlockProps.save=(props={})=>({...props});
  wp.blockEditor ||= {InspectorControls:createSlotFill("InspectorControls").Fill,useBlockProps};

  const Button=forwardRef(({href,children,variant,isPrimary,isSecondary,isBusy,icon,label,showTooltip,
    accessibleWhenDisabled,disabled,type="button",className="",...props},ref)=>h(href ? "a" : "button",{
      ref,...props,href:disabled ? undefined : href,type:href ? undefined : type,
      className:["button",isPrimary || variant==="primary" ? "primary" : "",className].join(" "),
      disabled:!href && disabled,"aria-label":label,"aria-busy":isBusy,title:showTooltip ? label : props.title
    },typeof icon==="string" ? h("span",{"aria-hidden":true,className:"dashicons dashicons-"+icon}) : icon,
    children || (!icon ? label : null)));
  function Notice({children,status="info",onRemove,isDismissible=true,className=""}) {
    return h("div",{className:"notice notice-"+status+" "+className,role:status==="error" ? "alert" : "status"},
      children,isDismissible && onRemove && h(Button,{onClick:onRemove,label:"Dismiss"},"×"));
  }
  function inputControl(type) {
    return function Control({label,help,onChange,options=[],value,checked,className="",...other}) {
      return h("label",{className:"bp-control "+className},label && h("span",null,label),
        h(type==="select" ? "select" : type==="textarea" ? "textarea" : "input",
          {...other,type,value,checked,onChange:e=>onChange?.(type==="checkbox" ? e.target.checked : e.target.value)},
          type==="select" ? options.map(item=>h("option",{value:item.value,key:item.value,disabled:item.disabled},item.label)) : null),
        help && h("small",null,help));
    };
  }
  function Modal({children,title,onRequestClose,className="",contentLabel}) {
    const ref=useRef();
    useLayoutEffect(()=>{
      const dialog=ref.current;
      dialog.showModal();
      return ()=>dialog.close();
    },[]);
    return h("dialog",{className,ref,"aria-label":contentLabel || title,onCancel:onRequestClose},
      h("header",null,h("h2",null,title),h(Button,{onClick:onRequestClose,label:"Close"},"×")),children);
  }
  wp.components={SlotFillProvider,Slot,Fill,createSlotFill,__experimentalUseSlotFills:useSlotFills,
    Button,Notice,Modal,TextControl:inputControl("text"),TextareaControl:inputControl("textarea"),
    SelectControl:inputControl("select"),ToggleControl:inputControl("checkbox"),CheckboxControl:inputControl("checkbox"),
    Spinner:()=>h("progress",{"aria-label":"Loading"}),
    Panel:({children,className})=>h("section",{className},children),
    PanelBody:({title,children,initialOpen=true})=>h("details",{open:initialOpen},h("summary",null,title),children),
    ExternalLink:({children,...props})=>h("a",{...props,target:"_blank",rel:"noopener noreferrer"},children),
    withSpokenMessages:View=>props=>h(View,{...props,speak:wp.a11y?.speak}),
    Dashicon:({icon,...props})=>h("span",{...props,className:"dashicons dashicons-"+icon,"aria-hidden":true})
  };
  const focusables="a[href],button,input,textarea,select,[tabindex]";
  const focusable={find:node=>[...node.querySelectorAll(focusables)].filter(el=>!el.disabled && el.getClientRects().length)};
  wp.dom={focus:{focusable,tabbable:{find:node=>focusable.find(node).filter(el=>el.tabIndex>=0)}},
    isTextField:node=>!!node?.matches?.("textarea,input:not([type=checkbox],[type=radio],[type=button])"),
    isInputOrTextArea:node=>!!node?.matches?.("input, textarea"),
    isHTMLElement:node=>node instanceof HTMLElement,
    getScrollContainer(node) {
      for (let el=node?.parentElement;el;el=el.parentElement) if (el.scrollHeight>el.clientHeight &&
        /^(scroll|auto)$/.test(getComputedStyle(el).overflowY)) return el;
      return document.scrollingElement;
    }};
})();
