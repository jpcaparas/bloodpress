"use strict";

// Native, keyboard-operable input controls for extensions using the widget API.
(($)=>{
  if (!$ || $.ui?.bloodpress) return;
  $.ui={...$.ui,bloodpress:true};
  $.support={...$.support,iris:true};
  const two=n=>String(n).padStart(2,"0");
  const iso=date=>date && Number.isFinite(date.getTime()) ?
    [date.getFullYear(),two(date.getMonth()+1),two(date.getDate())].join("-") : "";
  const defaults={dateFormat:"mm/dd/yy",firstDay:0};
  function formatDate(pattern,date) {
    if (!date || isNaN(+date)) return "";
    const day=date.getDate(),month=date.getMonth()+1,year=date.getFullYear();
    const label=(kind,width)=>date.toLocaleDateString(document.documentElement.lang||"en",{[kind]:width});
    const parts={d:day,dd:two(day),m:month,mm:two(month),yy:year,y:two(year%100),
      D:label("weekday","short"),DD:label("weekday","long"),M:label("month","short"),MM:label("month","long")};
    return (pattern || defaults.dateFormat).replace(/'([^']*)'|dd?|mm?|yy?|DD?|MM?/g,(key,literal)=>literal ?? parts[key]);
  }
  function parseDate(pattern,value) {
    if (!value || value instanceof Date) return value || null;
    const names=String(pattern).match(/y+|m+|d+/g);
    const numbers=String(value).match(/\d+/g);
    if (!names || !numbers || numbers.length!==3 || names.length!==3 || /M/.test(pattern)) {
      const result=new Date(value);
      return isNaN(result.getTime()) ? null : result;
    }
    const parts={};
    names.forEach((name,i)=>parts[name[0]]=Number(numbers[i]));
    const date=new Date(parts.y<100 ? 2000+parts.y : parts.y,parts.m-1,parts.d);
    return date.getDate()===parts.d && date.getMonth()+1===parts.m ? date : null;
  }
  const sortables=new WeakMap();
  function sortable(list,settings) {
    const old=sortables.get(list);
    if (old) { Object.assign(old.options,settings); old.refresh(); return; }
    const options={items:"> *",cancel:"input,textarea,button,select,option",...settings};
    const events=new AbortController(), signal=events.signal;
    const collection=()=>$(list).find(options.items).filter((i,el)=>el.parentElement===list && !el.classList.contains("ui-sortable-placeholder"));
    const assigned=new Set();
    function refresh(){
      for (const row of collection()) {
        const handle=options.handle ? row.querySelector(options.handle) : row;
        if (!handle || handle.hasAttribute("tabindex")) continue;
        handle.tabIndex=0;
        assigned.add(handle);
      }
    }
    function identify(event) {
      const target=event.target;
      if (options.disabled || options.cancel && target.closest(options.cancel)) return;
      if (options.handle && !target.closest(options.handle)) return;
      return [...collection()].find(row=>row.contains(target));
    }
    function signalSort(kind,event,item,placeholder,helper){
      const detail={item:$(item),placeholder:$(placeholder),helper:$(helper||item),sender:null};
      const proceed=options[kind]?.call(list,event,detail)!==false;
      $(list).trigger(kind==="sort" ? "sort" : "sort"+kind,[detail]);
      return proceed;
    }
    function keyboard(event) {
      if (!event.altKey || !/^Arrow(Up|Down|Left|Right)$/.test(event.key)) return;
      const item=identify(event);
      if (!item) return;
      const rows=collection(),delta=/Up|Left/.test(event.key)?-1:1;
      const next=rows[rows.indexOf(item)+delta];
      if (!next) return;
      event.preventDefault();
      if (!signalSort("start",event,item)) return;
      if (delta===1) next.after(item); else next.before(item);
      event.target.focus();
      signalSort("update",event,item);
      signalSort("stop",event,item);
    }
    let cancel;
    function press(event) {
      if (event.button!==0 || cancel) return;
      const item=identify(event);
      if (!item) return;
      const origin=item.getBoundingClientRect(), initial=item.nextSibling;
      const moving=new AbortController();
      const marker=document.createElement(item.localName);
      marker.className="ui-sortable-placeholder "+(options.placeholder||"");
      marker.style.height=origin.height+"px";
      const hidden=item.hidden;
      let helper;
      function release(e,abort) {
        moving.abort();
        cancel=null;
        if (!helper) return;
        helper.remove();
        if (!abort) marker.before(item);
        item.hidden=hidden;
        marker.remove();
        if (item.nextSibling!==initial) signalSort("update",e,item);
        signalSort("stop",e,item);
      }
      function move(e) {
        if (e.pointerId!==event.pointerId) return;
        if (!helper) {
          if (Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY)<4) return;
          const custom=typeof options.helper==="function" && options.helper.call(list,event,$(item));
          helper=custom && custom[0]!==item && custom[0] || item.cloneNode(true);
          helper.classList.add("ui-sortable-helper");
          helper.inert=true;
          Object.assign(helper.style,{position:"fixed",width:origin.width+"px",height:origin.height+"px",
            zIndex:options.zIndex||9999,pointerEvents:"none",margin:"0"});
          document.body.append(helper);
          item.before(marker);
          if (!signalSort("start",event,item,marker,helper)) { release(e,true); return; }
          item.hidden=true;
        }
        e.preventDefault();
        helper.style.left=origin.left+e.clientX-event.clientX+"px";
        helper.style.top=origin.top+e.clientY-event.clientY+"px";
        const hover=document.elementFromPoint(e.clientX,e.clientY);
        if (hover && !marker.contains(hover)) {
          const target=[...collection()].find(el=>el!==item && el.contains(hover));
          if (target) {
            const box=target.getBoundingClientRect();
            if (options.axis==="x" ? e.clientX>box.x+box.width/2 : e.clientY>box.y+box.height/2) target.after(marker);
            else target.before(marker);
          }
        }
        signalSort("sort",e,item,marker,helper);
      }
      cancel=()=>release(event,true);
      const opts={signal:moving.signal};
      document.addEventListener("pointermove",move,opts);
      document.addEventListener("pointerup",e=>release(e,false),opts);
      document.addEventListener("pointercancel",cancel,opts);
      document.addEventListener("keydown",e=>{ if (e.key==="Escape") cancel?.(); },opts);
    }
    const state={options,refresh,collection,cancel:()=>cancel?.(),destroy(){
      cancel?.();
      events.abort();
      for (const el of assigned) el.removeAttribute("tabindex");
      sortables.delete(list);
      $(list).removeClass("ui-sortable").removeData("ui-sortable");
    }};
    sortables.set(list,state);
    $(list).addClass("ui-sortable").data("ui-sortable",state);
    list.addEventListener("pointerdown",press,{signal});
    list.addEventListener("keydown",keyboard,{signal});
    refresh();
  }
  $.fn.sortable=function(method,...args) {
    if (typeof method!=="string") return this.each(function(){sortable(this,method);});
    const state=sortables.get(this[0]);
    if (method==="instance") return state;
    if (method==="toArray") return Array.from(state?.collection()||[],row=>row.getAttribute(args[0]?.attribute||"id")||"");
    if (method==="option" && args.length===1 && typeof args[0]==="string") return state?.options[args[0]];
    return this.each(function(){
      const control=sortables.get(this);
      if (!control) return;
      if (method==="enable" || method==="disable") control.options.disabled=method==="disable";
      else if (method==="option") {
        if (typeof args[0]==="object") Object.assign(control.options,args[0]); else control.options[args[0]]=args[1];
        control.refresh();
      } else if (["cancel","refresh","destroy"].includes(method)) control[method]();
    });
  };

  const dates=new WeakMap();
  function calendar(el,settings) {
    if (dates.has(el)) {
      const current=dates.get(el);
      Object.assign(current.settings,settings);
      return current;
    }
    const input=document.createElement("input");
    input.type="date";
    input.setAttribute("aria-label",el.getAttribute("aria-label") || el.placeholder || "Choose date");
    const item={input:$(el),picker:input,settings:{...defaults,...settings}};
    dates.set(el,item);
    $(el).data("datepicker",item).addClass("hasDatepicker").after(input);
    input.value=iso(parseDate(item.settings.dateFormat,el.value));
    input.addEventListener("change",()=>{
      writeDate(item,parseDate("yy-mm-dd",input.value));
      item.settings.onSelect?.call(el,el.value,item);
      $(el).trigger("change");
    });
    el.addEventListener("change",()=>{input.value=iso(parseDate(item.settings.dateFormat,el.value));});
    return item;
  }
  function writeDate(item,date) {
    const settings=item.settings;
    item.picker.value=iso(date);
    item.input.val(formatDate(settings.dateFormat,date));
    if (settings.altField) $(settings.altField).val(formatDate(settings.altFormat || settings.dateFormat,date));
  }
  $.datepicker={formatDate,parseDate,regional:{"":defaults},_defaults:defaults,
    setDefaults:options=>Object.assign(defaults,options),
    _getInst:el=>dates.get(el),_get:(item,key)=>item.settings[key],_getFormatConfig:item=>item.settings,
    _getDateDatepicker:el=>parseDate(dates.get(el)?.settings.dateFormat,el.value),
    _setDateDatepicker:(el,value)=>writeDate(calendar(el),value),
    _daylightSavingAdjust:date=>date,
    _formatDate:item=>item.input.val(),
    _optionDatepicker:(el,key,value)=>$(el).datepicker("option",key,value)
  };
  $.fn.datepicker=function(action,...args) {
    if (action==="getDate") return this[0] ? parseDate(dates.get(this[0])?.settings.dateFormat,this[0].value) : null;
    if (action==="option" && args.length===1 && typeof args[0]==="string") return dates.get(this[0])?.settings[args[0]];
    return this.each(function(){
      const item=calendar(this,typeof action==="object" ? action : {});
      if (action==="setDate") writeDate(item,parseDate(item.settings.dateFormat,args[0]));
      if (action==="option") Object.assign(item.settings,typeof args[0]==="object" ? args[0] : {[args[0]]:args[1]});
      if (action==="disable" || action==="enable") item.picker.disabled=this.disabled=action==="disable";
      if (action==="show") item.picker.showPicker?.();
      if (action==="hide") item.picker.blur();
      if (action==="destroy") {
        item.picker.remove();
        $(this).removeData("datepicker").removeClass("hasDatepicker");
        dates.delete(this);
      }
    });
  };

  function Widget(){}
  Widget.prototype={
    option(key,value) {
      if (typeof key==="object") { for (const [name,v] of Object.entries(key)) this._setOption(name,v); }
      else if (arguments.length===1) return this.options[key];
      else if (!arguments.length) return {...this.options};
      else this._setOption(key,value);
      return this;
    },
    _setOption(key,value){ this.options[key]=value; },
    _trigger(name,event,data){ return this.options[name]?.call(this.element[0],event,data); },
    _on(el,events){ $(el).on(Object.fromEntries(Object.entries(events).map(([name,fn])=>[name,fn.bind(this)]))); },
    widget(){return this.element;},
    destroy(){this._destroy?.();this.element.removeData(this.widgetFullName);}
  };
  $.Widget=Widget;
  $.widget=function(fullName,parent,definition) {
    if (!definition) { definition=parent; parent=Widget; }
    const [scope,name]=fullName.split("."), key=scope+"-"+name;
    function Control(el,options) {
      this.element=$(el);
      this.widgetFullName=key;
      this.options=$.extend(true,{},this.options,options);
      this.element.data(key,this);
      this._create?.();
      this._init?.();
    }
    Control.prototype=Object.create(parent.prototype);
    for (const [property,value] of Object.entries(definition)) {
      if (property==="options") Control.prototype.options={...parent.prototype.options,...value};
      else if (typeof value==="function") Control.prototype[property]=function(...args) {
        const saved=this._super;
        this._super=(...baseArgs)=>parent.prototype[property]?.apply(this,baseArgs);
        try { return value.apply(this,args); }
        finally { this._super=saved; }
      };
      else Control.prototype[property]=value;
    }
    ($[scope] ||= {})[name]=Control;
    $.fn[name]=function(action,...args) {
      let result=this;
      this.each(function(){
        let item=$(this).data(key);
        if (typeof action==="string") {
          if (action==="instance") {result=item;return false;}
          if (!item || action.startsWith("_") || typeof item[action]!=="function") return;
          const value=item[action](...args);
          if (value!==item && value!==undefined) {result=value;return false;}
        } else if (item) item.option(action ?? {});
        else new Control(this,action);
      });
      return result;
    };
    return Control;
  };

  function Color(value) {
    if (!(this instanceof Color)) return new Color(value);
    const context=document.createElement("canvas").getContext("2d",{willReadFrequently:true});
    this.error=!CSS.supports("color",String(value));
    context.fillStyle=String(value);
    context.fillRect(0,0,1,1);
    const [r,g,b,a]=context.getImageData(0,0,1,1).data;
    Object.assign(this,{r,g,b,_alpha:a/255});
  }
  Color.fn=Color.prototype;
  Color.fn.toString=function(){return "#"+[this.r,this.g,this.b].map(c=>c.toString(16).padStart(2,"0")).join("");};
  Color.fn.toCSS=function(){return this._alpha===1 ? this.toString() :
    "rgba("+[this.r,this.g,this.b,this._alpha].join(", ")+")";};
  window.Color=Color;
  const colorControl={
    options:{color:"",hide:true},
    _create(){
      const source=this.element[0];
      this._color=Color(source.value || this.options.color || "#000");
      this.picker=$("<input>",{type:"color",value:this._color.toString(),"aria-label":"Choose colour"});
      this.picker.insertAfter(source).on("input",event=>{
        this._color=Color(event.target.value);
        this.element.val(this._color.toString()).trigger("change");
        this._trigger("change",event,{color:this._color});
      });
      this.element.on("change.color",()=>this.picker.val(Color(this.element.val()).toString()));
    },
    color(value){
      if (value===undefined) return this.element.val();
      this.element.val(value).trigger("change");
    },
    _destroy(){this.picker.remove();this.element.off(".color");},
    open(){this.picker[0].showPicker?.();},
    close(){this.picker[0].blur();}
  };
  $.widget("a8c.iris",colorControl);
  $.widget("wp.wpColorPicker",colorControl);
})(window.jQuery);
