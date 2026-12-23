"use strict";

(() => {
  function node(tag, label, cls) {
    const el = document.createElement(tag);
    if (label) el.textContent = label;
    if (cls) el.className = cls;
    return el;
  }

  function control(label, action, cls = "button") {
    const el = node("button",label,cls);
    el.type = "button";
    el.addEventListener("click",action);
    return el;
  }

  // The modal lives outside the editor form. Searching or cancelling should
  // neither mark the post as changed nor submit the draft.
  window.choosePicture = (post, choose) => {
    const dialog = node("dialog",null,"picture-picker");
    dialog.setAttribute("aria-labelledby","picture-heading");
    const heading = node("h2","Choose an image");
    heading.id = "picture-heading";
    const top = node("div",null,"row");
    top.append(heading,control("Close",()=>dialog.close()));
    const search = node("input");
    search.type = "search";
    search.placeholder = "Search images";
    search.setAttribute("aria-label",search.placeholder);
    const file = node("input");
    file.type = "file";
    file.accept = "image/jpeg,image/png,image/gif,image/webp";
    file.hidden = true;
    const upload = control("Upload image",()=>file.click(),"button primary");
    const status = node("p");
    status.setAttribute("role","status");
    const tools = node("form");
    tools.append(search,upload,file);
    const cards = node("div",null,"media-grid");
    const more = control("Show more",()=>load(page+1));
    const token = document.querySelector('meta[name="bp-nonce"]');
    const endpoint = document.querySelector('meta[name="bp-api"]').content + "/wp/v2/media";
    let active, page = 0, timer;
    const finish = image => { dialog.close(); choose(image); };
    function tile(image) {
      const name = image.title?.raw || image.alt_text || "Image " + image.id;
      const card = control(name,()=>finish(image),"media-card");
      card.replaceChildren();
      const area = node("div");
      const preview = node("img");
      preview.loading = "lazy";
      preview.alt = "";
      preview.referrerPolicy = "no-referrer";
      const size = image.media_details?.sizes?.medium;
      const link = window.BloodpressBlocks.safeURL(size?.source_url || image.source_url,true);
      if (link) preview.src = link;
      area.append(preview);
      card.append(area,node("strong",name));
      return card;
    }
    async function load(number, blob) {
      active?.abort();
      const controller = active = new AbortController();
      status.textContent = blob ? "Uploading…" : "Loading…";
      more.hidden = true;
      if (number === 1) cards.replaceChildren();
      search.disabled = upload.disabled = !!blob;
      try {
        const url = new URL(endpoint);
        if (url.origin !== location.origin) throw Error("Use the configured site URL to choose images.");
        const options = {credentials:"same-origin",signal:controller.signal,headers:{"X-WP-Nonce":token.content}};
        if (blob) {
          if (blob.size > 8388608) throw Error("Choose an image of 8 MiB or less.");
          options.method = "POST";
          options.body = new FormData();
          options.body.append("file",blob);
          if (post) options.body.append("post",String(post));
        } else {
          for (const [name,value] of Object.entries({context:"edit",media_type:"image",
            search:search.value.trim(),page:number,per_page:18})) url.searchParams.set(name,value);
        }
        const result = await fetch(url,options);
        if (result.headers.has("X-WP-Nonce")) token.content = result.headers.get("X-WP-Nonce");
        const data = await result.json();
        if (controller.signal.aborted) return;
        if (!result.ok) throw Error(data.message || "Could not load media.");
        if (blob) return finish(data);
        page = number;
        cards.append(...data.map(tile));
        status.textContent = cards.childElementCount ? "" : "No matching images. Try another search or upload an image.";
        more.hidden = page >= Number(result.headers.get("X-WP-TotalPages"));
      } catch (error) {
        if (!controller.signal.aborted) status.textContent = error.message;
      } finally {
        if (active === controller) search.disabled = upload.disabled = false;
      }
    }
    const reset = () => { clearTimeout(timer); load(1); };
    tools.addEventListener("submit", event => { event.preventDefault(); reset(); });
    search.addEventListener("input",()=>{ clearTimeout(timer); timer = setTimeout(reset,250); });
    file.addEventListener("change",()=>{
      clearTimeout(timer);
      if (file.files[0]) load(1,file.files[0]);
      file.value = "";
    });
    dialog.addEventListener("close",()=>{ clearTimeout(timer); active?.abort(); dialog.remove(); });
    dialog.append(top,tools,status,cards,more);
    document.body.append(dialog);
    dialog.showModal();
    search.focus();
    reset();
    return dialog;
  };

  // Extensions consume a media frame with selection and close events.
  // Both entry points use the same upload checks and REST nonce.
  const wp=window.wp ||= {};
  function attachment(record) {
    const info=record.media_details || {};
    const sizes={};
    for (const [key,size] of Object.entries(info.sizes || {})) {
      sizes[key]={...size,url:size.source_url};
    }
    const data={
      ...record,url:record.source_url,alt:record.alt_text || "",
      title:record.title?.raw ?? record.title?.rendered ?? "",
      caption:record.caption?.raw ?? record.caption?.rendered ?? "",
      description:record.description?.raw ?? record.description?.rendered ?? "",
      type:record.media_type,mime:record.mime_type,width:info.width,height:info.height,sizes
    };
    return {id:data.id,attributes:data,get:key=>data[key],toJSON:()=>({...data})};
  }
  function media(options={}) {
    const listeners=new Map();
    let dialog;
    const selection={
      models:[],first(){return this.models[0];},at(i){return this.models.at(i);},
      get length(){return this.models.length;},
      reset(items=[]){this.models=Array.from(items);},
      add(model){this.models.push(model);},
      toJSON(){return this.models.map(item=>item.toJSON());}
    };
    const state={get:key=>key==="selection"?selection:options[key]};
    const frame={
      options,state:()=>state,
      on(event,callback,context){
        if (!listeners.has(event)) listeners.set(event,[]);
        listeners.get(event).push({callback,context});
        return this;
      },
      off(event,callback){
        if (event===undefined) listeners.clear();
        else if (!callback) listeners.delete(event);
        else listeners.set(event,(listeners.get(event)||[]).filter(entry=>entry.callback!==callback));
        return this;
      },
      trigger(event,...args) {
        for (const {callback,context} of listeners.get(event)||[]) callback.apply(context ?? this,args);
        return this;
      },
      open(){
        if (dialog?.open) return this;
        dialog=window.choosePicture(options.post?.id || options.post,record=>{
          selection.reset([attachment(record)]);
          this.trigger("select",selection);
        });
        dialog.addEventListener("close",()=>this.trigger("close"),{once:true});
        return this.trigger("open");
      },
      close(){dialog?.close();return this;},
      remove(){return this.close().off();}
    };
    return frame;
  }
  media.frames={};
  wp.media ||= media;
})();
