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
