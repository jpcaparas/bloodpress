"use strict";

// Shared collection and callback utilities for the lodash and underscore
// script handles. Work on own properties when copying extension data.
(()=>{
  if (window.lodash) return;
  const unsafe=key=>["__proto__","constructor","prototype"].includes(String(key));
  const pathOf=key=>Array.isArray(key) ? key.map(String) :
    String(key).replace(/\[(?:"([^"]+)"|'([^']+)'|([^\]]+))\]/g,(_,a,b,c)=>"."+(a??b??c)).split(".").filter((v,i)=>i!==0 || v!=="" || !String(key).startsWith("["));
  const parts=(obj,key)=>!Array.isArray(key) && obj!=null && Object.hasOwn(obj,key) ? [key] : pathOf(key);
  const keys=obj=>Object.keys(obj ?? {}), values=obj=>Object.values(obj ?? {});
  const plain=o=>o!=null && typeof o==="object" && [null,Object.prototype].includes(Object.getPrototypeOf(o));
  const object=o=>o!==null && (typeof o==="object" || typeof o==="function");
  const identity=x=>x;
  function get(obj,key,fallback) {
    for (const part of parts(obj,key)) {
      if (obj==null) return fallback;
      obj=obj[part];
    }
    return obj===undefined ? fallback : obj;
  }
  function has(obj,key) {
    for (const part of parts(obj,key)) {
      if (obj==null || !Object.hasOwn(obj,part)) return false;
      obj=obj[part];
    }
    return true;
  }
  function set(obj,key,value) {
    const route=parts(obj,key);
    if (!route.length || route.some(unsafe)) return obj;
    let cursor=obj;
    for (let i=0;i+1<route.length;i++) {
      const part=route[i];
      if (!Object.hasOwn(cursor,part) || !object(cursor[part])) cursor[part]=/^\d+$/.test(route[i+1]) ? [] : {};
      cursor=cursor[part];
    }
    cursor[route.at(-1)]=value;
    return obj;
  }
  function clone(value,deep=false,seen=new Map()) {
    if (!value || typeof value!=="object") return value;
    if (seen.has(value)) return seen.get(value);
    if (value instanceof Date) return new Date(value);
    if (value instanceof RegExp) return new RegExp(value);
    if (value instanceof Map) return new Map(value);
    if (value instanceof Set) return new Set(value);
    if (ArrayBuffer.isView(value)) return value.slice();
    if (!plain(value) && !Array.isArray(value)) return value;
    const result=Array.isArray(value) ? [] : {};
    seen.set(value,result);
    for (const key of keys(value)) if (!unsafe(key)) result[key]=deep ? clone(value[key],true,seen) : value[key];
    return result;
  }
  function merge(target,sources,deep,defaults) {
    const seen=new Map();
    function add(obj,source) {
      if (!object(source)) return obj;
      seen.set(source,obj);
      for (const key of keys(source)) {
        if (unsafe(key)) continue;
        const value=source[key],current=Object.hasOwn(obj,key) ? obj[key] : undefined;
        if (deep && (plain(value) || Array.isArray(value))) {
          if (defaults && current!==undefined && !object(current)) continue;
          const dest=Array.isArray(value) ? (Array.isArray(current) ? current : []) : (plain(current) ? current : {});
          obj[key]=seen.get(value) ?? add(dest,value);
        } else if (current===undefined || !defaults && value!==undefined) obj[key]=value;
      }
      return obj;
    }
    return sources.reduce(add,target ?? {});
  }
  function equal(a,b,partial=false,seen=new Map()) {
    if (a===b || Number.isNaN(a)&&Number.isNaN(b)) return true;
    if (!a || !b || typeof a!=="object" || typeof b!=="object" || Array.isArray(a)!==Array.isArray(b)) return false;
    if (a instanceof Date || b instanceof Date) return a instanceof Date && b instanceof Date && +a===+b;
    if (a instanceof RegExp || b instanceof RegExp) return a instanceof RegExp && b instanceof RegExp && String(a)===String(b);
    if (a instanceof Set || a instanceof Map) return a.constructor===b.constructor && equal([...a],[...b],partial,seen);
    if (seen.has(a)) return seen.get(a)===b;
    seen.set(a,b);
    const fields=keys(b);
    return (partial || keys(a).length===fields.length) &&
      fields.every(k=>Object.hasOwn(a,k) && equal(a[k],b[k],partial,seen));
  }
  function iteratee(fn) {
    if (fn==null) return identity;
    if (typeof fn==="function") return fn;
    if (Array.isArray(fn)) return item=>equal(get(item,fn[0]),fn[1],true);
    if (plain(fn)) return item=>equal(item,fn,true);
    return item=>get(item,fn);
  }
  function each(source,fn,reverse=false) {
    const loop=iteratee(fn);
    const indexed=Array.isArray(source) || typeof source==="string";
    const fields=indexed ? Array.from({length:source.length},(_,i)=>i) : keys(source);
    if (reverse) fields.reverse();
    for (const key of fields) if (loop(source[key],key,source)===false) break;
    return source;
  }
  function map(source,fn) {
    const result=[],call=iteratee(fn);
    each(source,(value,key,obj)=>{result.push(call(value,key,obj));});
    return result;
  }
  function filter(source,fn,invert=false) {
    const result=[],test=iteratee(fn);
    each(source,(value,key,obj)=>{if (!!test(value,key,obj)!==invert) result.push(value);});
    return result;
  }
  function reduce(source,fn,...seed) {
    let acc=seed[0],ready=seed.length>0;
    each(source,(value,key,obj)=>{acc=ready ? fn(acc,value,key,obj) : value;ready=true;});
    return acc;
  }
  function by(source,fn,groups) {
    const result={},pick=iteratee(fn);
    each(source,value=>{
      const key=pick(value);
      if (unsafe(key)) return;
      if (!groups) result[key]=value;
      else if (Object.hasOwn(result,key)) result[key].push(value);
      else result[key]=[value];
    });
    return result;
  }
  function orderBy(source,criteria,orders=[]) {
    const fns=(criteria==null ? [identity] : [].concat(criteria)).map(iteratee);
    return values(source).sort((a,b)=>{
      for (const [i,fn] of fns.entries()) {
        const x=fn(a),y=fn(b);
        if (x===y) continue;
        const direction=[].concat(orders)[i]==="desc" ? -1 : 1;
        if (x==null || y==null) return x==null ? direction : -direction;
        if (x>y || x<y) return x>y ? direction : -direction;
      }
      return 0;
    });
  }
  function uniqBy(items,fn) {
    const found=new Set(),pick=iteratee(fn);
    return (items ?? []).filter(item=>{
      const key=pick(item);
      if (found.has(key)) return false;
      found.add(key);
      return true;
    });
  }
  function range(from,to,step) {
    if (to===undefined) {to=from;from=0;}
    step ??=from<to ? 1 : -1;
    const length=Math.min(1000000,Math.max(0,Math.ceil((to-from)/(step || 1))));
    return Array.from({length},(_,i)=>from+i*step);
  }
  function debounce(callback,wait=0,options={}) {
    let timer,start,args,receiver,value;
    const invoke=()=>{
      const items=args,context=receiver;
      receiver=args=undefined;
      start=Date.now();
      value=callback.apply(context,items);
      return value;
    };
    const flush=()=>{
      clearTimeout(timer);
      timer=undefined;
      if (args && options.trailing!==false) return invoke();
      args=receiver=undefined;
      return value;
    };
    function delayed(...items) {
      receiver=this;
      args=items;
      const first=timer===undefined;
      if (first) start=Date.now();
      clearTimeout(timer);
      const elapsed=Date.now()-start;
      const bound=options.maxWait;
      timer=setTimeout(flush,bound==null ? wait : Math.min(wait,Math.max(0,bound-elapsed)));
      if (first && options.leading || bound!=null && elapsed>=bound) return invoke();
      return value;
    }
    delayed.flush=flush;
    delayed.cancel=()=>{clearTimeout(timer);timer=args=receiver=undefined;};
    return delayed;
  }
  function memoize(fn,resolver) {
    const cached=function(...args) {
      const key=resolver ? resolver.apply(this,args) : args[0];
      if (!cached.cache.has(key)) cached.cache.set(key,fn.apply(this,args));
      return cached.cache.get(key);
    };
    cached.cache=new Map();
    return cached;
  }
  function flow(...list) {
    const tasks=list.flat();
    return function(...args) {
      let value=tasks.length ? tasks[0].apply(this,args) : args[0];
      for (const fn of tasks.slice(1)) value=fn.call(this,value);
      return value;
    };
  }
  const words=input=>String(input??"").replace(/([a-z0-9])([A-Z])/g,"$1 $2").match(/[\p{L}\p{N}]+/gu) ?? [];
  const upperFirst=s=>s ? s[0].toUpperCase()+s.slice(1) : "";
  const title=s=>upperFirst(String(s??"").toLowerCase());
  const entities={"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"};
  const escapeRegExp=s=>String(s??"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  function trim(value,chars,side="both") {
    const text=String(value??"");
    if (typeof chars!=="string") return side==="start" ? text.trimStart() : side==="end" ? text.trimEnd() : text.trim();
    let first=0,last=text.length;
    if (side!=="end") while (first<last && chars.includes(text[first])) first++;
    if (side!=="start") while (last>first && chars.includes(text[last-1])) last--;
    return text.slice(first,last);
  }
  function truncate(value,options={}) {
    const {length=30,omission="...",separator}=options, input=String(value??"");
    if (input.length<=length) return input;
    let output=input.slice(0,Math.max(0,length-omission.length));
    if (separator) {
      const matches=separator instanceof RegExp ? Array.from(output.matchAll(new RegExp(separator.source,"g"))) : [];
      const found=typeof separator==="string" ? output.lastIndexOf(separator) : matches.at(-1)?.index;
      if (found>=0) output=output.slice(0,found);
    }
    return output+omission;
  }
  let counter=0;
  const previous=window._;
  const utilities={
    identity,noop(){},constant:value=>()=>value,iteratee,property:path=>obj=>get(obj,path),
    get,has,set,toPath:pathOf,keys,values,entries:value=>Object.entries(value ?? {}),
    clone:value=>clone(value),cloneDeep:value=>clone(value,true),
    assign:(target,...sources)=>merge(target,sources,false,false),
    merge:(target,...sources)=>merge(target,sources,true,false),
    defaults:(target,...sources)=>merge(target,sources,false,true),
    defaultsDeep:(target,...sources)=>merge(target,sources,true,true),
    pick:(source,...names)=>names.flat().reduce((obj,k)=>has(source,k)?set(obj,k,get(source,k)):obj,{}),
    omit:(source,...names)=>{
      const obj=clone(source ?? {},true);
      for (const key of names.flat()) {
        const path=parts(obj,key);
        if (path.some(unsafe)) continue;
        const name=path.pop(),where=get(obj,path);
        if (object(where)) delete where[name];
      }
      return obj;
    },
    pickBy:(obj,fn)=>Object.fromEntries(keys(obj).filter(k=>iteratee(fn)(obj[k],k)).map(k=>[k,obj[k]])),
    omitBy:(obj,fn)=>utilities.pickBy(obj,(v,k)=>!iteratee(fn)(v,k)),
    mapKeys:(obj,fn)=>Object.fromEntries(map(obj,(v,k)=>[iteratee(fn)(v,k,obj),v])),
    mapValues:(obj,fn)=>Object.fromEntries(map(obj,(v,k)=>[k,iteratee(fn)(v,k,obj)])),
    isArray:Array.isArray,isObject:object,isPlainObject:plain,isEqual:(a,b)=>equal(a,b),
    isEmpty:obj=>!utilities.size(obj),isNil:value=>value==null,isNull:value=>value===null,
    isFunction:value=>typeof value==="function",isString:value=>typeof value==="string" || value instanceof String,
    isNumber:value=>typeof value==="number" || value instanceof Number,isNaN:Number.isNaN,
    isUndefined:value=>value===undefined,isBoolean:value=>typeof value==="boolean",isDate:value=>value instanceof Date,
    size:source=>source instanceof Set || source instanceof Map ? source.size :
      Array.isArray(source) || typeof source==="string" ? source.length : keys(source).length,
    defaultTo:(value,fallback)=>value==null || Number.isNaN(value) ? fallback : value,
    forEach:(obj,fn)=>each(obj,fn),forEachRight:(obj,fn)=>each(obj,fn,true),map,reduce,
    filter:(obj,test)=>filter(obj,test),reject:(obj,test)=>filter(obj,test,true),
    find:(obj,test,from=0)=>{
      let result;
      const call=iteratee(test);
      each(obj,(v,k)=>{if ((typeof k!=="number" || k>=from) && call(v,k,obj)) {result=v;return false;}});
      return result;
    },
    findIndex:(items,test,start=0)=>(items ?? []).findIndex((v,i)=>i>=start && iteratee(test)(v,i,items)),
    some:(obj,fn)=>keys(obj).some(k=>iteratee(fn)(obj[k],k,obj)),
    every:(obj,fn)=>keys(obj).every(k=>iteratee(fn)(obj[k],k,obj)),
    includes:(obj,v,start)=>typeof obj?.includes==="function" ? obj.includes(v,start) : values(obj).includes(v,start),
    indexOf:(items,x,start)=>(items ?? []).indexOf(x,start),
    groupBy:(obj,fn)=>by(obj,fn,true),keyBy:(obj,fn)=>by(obj,fn,false),
    partition:(obj,test)=>[filter(obj,test),filter(obj,test,true)],
    flatMap:(obj,fn)=>map(obj,fn).flat(),flatten:a=>(a??[]).flat(),flattenDeep:a=>(a??[]).flat(Infinity),
    first:a=>a?.[0],last:a=>a?.[a.length-1],initial:a=>(a??[]).slice(0,-1),slice:(a,...bounds)=>(a??[]).slice(...bounds),
    take:(a,n=1)=>(a??[]).slice(0,Math.max(0,n)),drop:(a,n=1)=>(a??[]).slice(Math.max(0,n)),
    compact:items=>(items??[]).filter(Boolean),join:(a,s)=>(a??[]).join(s),
    chunk:(a,n=1)=>n>0 ? range(0,a?.length ?? 0,n).map(i=>a.slice(i,i+n)) : [],
    uniq:items=>[...new Set(items)],uniqBy,union:(...groups)=>[...new Set(groups.flat())],
    without:(items,...skip)=>(items??[]).filter(v=>!skip.includes(v)),
    difference:(items,...others)=>utilities.without(items,...others.flat()),
    intersection:(items,...others)=>utilities.uniq(items).filter(item=>others.every(list=>list?.includes(item))),
    orderBy,sortBy:(obj,...criteria)=>orderBy(obj,criteria.length ? criteria.flat() : [identity]),
    sum:items=>(items??[]).reduce((sum,x)=>sum+x,0),max:a=>a?.length ? Math.max(...a) : undefined,
    maxBy:(source,fn)=>orderBy(source,fn).at(-1),minBy:(source,fn)=>orderBy(source,fn)[0],
    range,rangeRight:(...args)=>range(...args).reverse(),times:(n,fn=identity)=>range(0,Math.max(n,0)).map(i=>fn(i)),
    clamp:(value,low,high)=>high==null ? Math.min(value,low) : Math.min(high,Math.max(value,low)),
    inRange:(value,start,end)=>end==null ? utilities.inRange(value,0,start) : value>=Math.min(start,end) && value<Math.max(start,end),
    toSafeInteger:value=>utilities.clamp(Math.trunc(Number(value))||0,Number.MIN_SAFE_INTEGER,Number.MAX_SAFE_INTEGER),
    parseInt:(value,radix)=>parseInt(value,Number(radix)||0),round:(value,places=0)=>Math.round(value*10**places)/10**places,
    toString:value=>value==null ? "" : String(value),capitalize:title,upperFirst,
    snakeCase:s=>words(s).join("_").toLowerCase(),kebabCase:s=>words(s).join("-").toLowerCase(),
    camelCase:s=>words(s).map((word,i)=>i ? title(word) : word.toLowerCase()).join(""),
    startCase:s=>words(s).map(upperFirst).join(" "),escapeRegExp,trim,truncate,
    trimStart:(s,c)=>trim(s,c,"start"),trimEnd:(s,c)=>trim(s,c,"end"),
    startsWith:(s,...args)=>String(s??"").startsWith(...args),endsWith:(s,...args)=>String(s??"").endsWith(...args),
    split:(s,...args)=>String(s??"").split(...args),replace:(s,...args)=>String(s??"").replace(...args),
    escape:s=>String(s??"").replace(/[&<>"']/g,ch=>entities[ch]),
    unescape:s=>String(s??"").replace(/&(?:amp|lt|gt|quot|#39);/g,t=>keys(entities).find(k=>entities[k]===t)),
    flow,flowRight:(...items)=>flow(...items.flat().reverse()),memoize,
    negate:fn=>function(...args){return !fn.apply(this,args);},
    once:fn=>{let called=false,result;return function(...args){ if (!called) {called=true;result=fn.apply(this,args);}return result;};},
    attempt:(fn,...args)=>{try{return fn(...args);}catch(error){return error;}},
    uniqueId:(prefix="")=>String(prefix)+String(++counter),debounce,
    throttle:(fn,wait,opts)=>debounce(fn,wait,{leading:true,...opts,maxWait:wait}),
    noConflict(){if (window._===utility) window._=previous;return utility;},
    chain:input=>utility(input)
  };
  function utility(value) {
    const chain={value:()=>value};
    for (const [name,fn] of Object.entries(utilities)) chain[name]=(...args)=>{value=fn(value,...args);return chain;};
    return chain;
  }
  Object.assign(utility,utilities,{each:utilities.forEach,extend:utilities.assign,head:utilities.first,
    pluck:map,contains:utilities.includes,indexBy:utilities.keyBy,compose:utilities.flowRight});
  window.lodash=utility;
  window._ ??=utility;
})();
