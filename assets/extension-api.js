"use strict";

// Browser services shared by plugin forms and JavaScript applications.
(() => {
  const wp=window.wp ||= {};
  const meta=name=>document.querySelector('meta[name="'+name+'"]')?.content;
  const settings=window.wpApiSettings ||= {root:meta("bp-api"),nonce:meta("bp-nonce")};
  const safeKey=key=>!["__proto__","prototype","constructor"].includes(key);
  const absolute=url=>new URL(url,location.href);
  const parts=input=>{
    const source=String(input ?? "");
    const hash=source.indexOf("#");
    const suffix=hash<0 ? "" : source.slice(hash);
    const path=hash<0 ? source : source.slice(0,hash);
    const start=path.indexOf("?");
    return [start<0 ? path : path.slice(0,start),new URLSearchParams(start<0 ? "" : path.slice(start+1)),suffix];
  };
  function append(query,name,value){
    if (value===undefined) return;
    if (Array.isArray(value)) value.forEach((item,i)=>append(query,name+"["+i+"]",item));
    else if (value && typeof value==="object") {
      for (const [key,item] of Object.entries(value)) if (safeKey(key)) append(query,name+"["+key+"]",item);
    } else query.append(name,value ?? "");
  }
  function addQueryArgs(url,args) {
    const [path,params,hash]=parts(url);
    for (const [name,value] of Object.entries(args ?? {})) {
      for (const key of Array.from(params.keys())) if (key===name || key.startsWith(name+"[")) params.delete(key);
      append(params,name,value);
    }
    const query=params.toString();
    return path+(query?"?"+query:"")+hash;
  }
  function getQueryArgs(url) {
    const out={};
    for (const [key,value] of parts(url)[1]) {
      const path=key.replace(/\]/g,"").split("[");
      if (!path.every(safeKey) || path.length>32) continue;
      let group=out;
      path.forEach((part,i)=>{
        const field=part==="" && Array.isArray(group) ? group.length : part;
        if (i+1===path.length) group[field]=value;
        else {
          if (!Object.hasOwn(group,field) || typeof group[field]!=="object") group[field]=/^\d*$/.test(path[i+1])?[]:{};
          group=group[field];
        }
      });
    }
    return out;
  }
  function isURL(value) {
    try { return ["https:","http:"].includes(new URL(value).protocol); } catch { return false; }
  }
  wp.url ||= {
    addQueryArgs,getQueryArgs,
    buildQueryString:args=>addQueryArgs("",args).slice(1),
    getQueryArg:(url,key)=>getQueryArgs(url)[key],
    getQueryString:url=>parts(url)[1].toString()||undefined,
    removeQueryArgs:(url,...keys)=>addQueryArgs(url,Object.fromEntries(keys.flat().map(name=>[name,undefined]))),
    hasQueryArg:(url,key)=>Object.hasOwn(getQueryArgs(url),key),
    getProtocol:url=>String(url).match(/^([a-z][\w+.-]*):/i)?.[1],
    getDomain:url=>absolute(url).hostname, getPath:url=>absolute(url).pathname,
    getFragment:url=>parts(url)[2].slice(1)||undefined,
    isURL,isValidURL:isURL,
    isEmail:value=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value),
    prependHTTP:url=>/^(?:[a-z][\w+.-]*:|[/?#])/i.test(url)?url:"http://"+url,
    filterURLForDisplay:url=>String(url).replace(/^https?:\/\//i,"").replace(/\/$/,""),
    cleanForSlug:s=>String(s).normalize("NFKD").toLowerCase().replace(/\p{Mark}/gu,"").trim().replace(/[^\p{Letter}\d_-]+/gu,"-").replace(/^-+|-+$/g,""),
    joinURL:(base,...items)=>[String(base).replace(/\/+$/,""),...items.map(x=>String(x).replace(/^\/+|\/+$/g,""))].join("/"),
    safeDecodeURI:s=>{try{return decodeURI(s);}catch{return s;}},
    safeDecodeURIComponent:s=>{try{return decodeURIComponent(s);}catch{return s;}}
  };

  function createHooks() {
    const api={createHooks};
    for (const type of ["Action","Filter"]) {
      const records=new Map(),counts=new Map(),stack=[];
      const list=name=>records.get(name) ?? [];
      api["add"+type]=(name,key,callback,priority=10)=>{
        const entries=list(name);
        entries.push({key,callback,priority});
        records.set(name,entries.sort((a,b)=>a.priority-b.priority));
      };
      api["has"+type]=(name,key)=>list(name).some(entry=>!key || key===entry.key);
      api["remove"+type]=(name,key)=>{
        const old=list(name), kept=old.filter(entry=>entry.key!==key);
        records.set(name,kept);
        return old.length-kept.length;
      };
      api["removeAll"+type+"s"]=name=>{const n=list(name).length;records.delete(name);return n;};
      api["doing"+type]=name=>name?stack.includes(name):stack.length>0;
      api["current"+type]=()=>stack.at(-1);
      api["did"+type]=name=>counts.get(name) ?? 0;
      api[type==="Action"?"doAction":"applyFilters"]=(name,...args)=>{
        counts.set(name,(counts.get(name)??0)+1);
        stack.push(name);
        try {
          for (const {callback} of [...list(name)]) {
            const value=callback(...args);
            if (type==="Filter") args[0]=value;
          }
          if (type==="Filter") return args[0];
        } finally { stack.pop(); }
      };
    }
    return api;
  }
  wp.hooks ||= createHooks();
  wp.domReady ||= fn=>document.readyState==="loading"?document.addEventListener("DOMContentLoaded",fn,{once:true}):queueMicrotask(fn);
  wp.a11y ||= {
    speak(message,priority="polite"){
      const area=document.createElement("div");
      area.className="screen-reader-text";
      area.setAttribute("aria-live",priority);
      document.body.append(area);
      setTimeout(()=>{area.textContent=message;},30);
      setTimeout(()=>area.remove(),30000);
    }
  };

  function route(root,path) {
    if (!root) throw new Error("The site has no REST address.");
    const base=absolute(root), relative=String(path || "/").replace(/^\/+/,"");
    if (base.searchParams.has("rest_route")) {
      const [name,query]=parts(relative);
      base.searchParams.set("rest_route","/"+name);
      for (const [key,value] of query) base.searchParams.append(key,value);
      return base;
    }
    return new URL(relative,base.href.replace(/\/?$/,"/"));
  }
  async function send(options) {
    const {path,data,url,parse=true,...init}=options;
    const address=url ? absolute(url) : route(settings.root,path);
    if (address.origin!==location.origin) throw new Error("Use this site's REST address.");
    const headers=new Headers(init.headers);
    if (!headers.has("Accept")) headers.set("Accept","application/json");
    const token=meta("bp-nonce") || settings.nonce;
    if (token && !headers.has("X-WP-Nonce")) headers.set("X-WP-Nonce",token);
    if (data!==undefined) {
      headers.set("Content-Type","application/json");
      init.body=JSON.stringify(data);
    }
    const response=await fetch(address,{credentials:"same-origin",...init,headers});
    const next=response.headers.get("X-WP-Nonce");
    if (next) {
      settings.nonce=next;
      const tag=document.querySelector('meta[name="bp-nonce"]');
      if (tag) tag.content=next;
    }
    if (!parse) { if (!response.ok) throw response; return response; }
    if (response.status===204 || init.method==="HEAD" && response.ok) return null;
    const result=await response.json().catch(()=>({code:"invalid_json",message:"The site returned an unreadable response."}));
    if (!response.ok || result?.code==="invalid_json") throw result;
    return result;
  }
  let transport=send;
  const layers=[];
  const apiFetch=async options=>layers.reduce((next,layer)=>opts=>layer(opts,next),transport)(options);
  apiFetch.use=fn=>layers.push(fn);
  apiFetch.setFetchHandler=fn=>{transport=fn;};
  apiFetch.createRootURLMiddleware=root=>(options,next)=>next(!options.url && options.path ? {...options,url:route(root,options.path).href}:options);
  apiFetch.createNonceMiddleware=nonce=>{
    const withNonce=(options,next)=>{
      const headers=new Headers(options.headers);
      if (withNonce.nonce && !headers.has("X-WP-Nonce")) headers.set("X-WP-Nonce",withNonce.nonce);
      return next({...options,headers});
    };
    withNonce.nonce=nonce;
    return withNonce;
  };
  apiFetch.createPreloadingMiddleware=records=>(options,next)=>{
    const key=options.path;
    if ((options.method||"GET").toUpperCase()!=="GET" || !Object.hasOwn(records,key)) return next(options);
    const record=records[key];
    delete records[key];
    return Promise.resolve(options.parse===false ? new Response(JSON.stringify(record.body),{headers:record.headers}) : record.body);
  };
  wp.apiFetch ||= apiFetch;
})();
