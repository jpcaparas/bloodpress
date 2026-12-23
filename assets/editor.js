"use strict";

(() => {
  const form = document.querySelector("form#editor, #editor form#post");
  if (!form) return;
  const $ = selector => form.querySelector(selector);
  const state = JSON.parse($("#initial").value);
  const codec = window.BloodpressBlocks;
  const api = document.querySelector('meta[name="bp-api"]').content;
  const token = document.querySelector('meta[name="bp-nonce"]');
  const collection = "/wp/v2/" + state.type + "s";
  const container = $("#blocks");
  const source = $("#source");
  const title = $("#title");
  const indicator = $("#save-state");
  const publish = $("#publish");
  const draft = $("#draft");
  const view = $("#view-entry");
  const panel = $("#toggle-details");
  const narrow = window.matchMedia("(max-width: 1060px)");
  let blocks = state.classic ? [] : codec.parse(state.source);
  let classic;
  let dirty = false, pending = false, changes = 0, timer;
  let dateChanged = false;

  function element(tag, cls, label) {
    const result = document.createElement(tag);
    if (cls) result.className = cls;
    if (label) result.textContent = label;
    return result;
  }

  function button(label, text, callback) {
    const btn = element("button", "", text);
    btn.type = "button";
    btn.title = label;
    btn.setAttribute("aria-label",label);
    btn.addEventListener("click", callback);
    return btn;
  }

  function grow(input) {
    if (input.hidden) return;
    input.style.height = "auto";
    input.style.height = input.scrollHeight + 3 + "px";
  }

  function wordCount() {
    const data = !state.classic && source.hidden ? blocks.map(b => b.value).join(" ") : source.value;
    const tpl = document.createElement("template");
    tpl.innerHTML = data;
    for (const part of tpl.content.querySelectorAll("p,div,h1,h2,h3,h4,h5,h6,br,li,pre,blockquote,figcaption")) part.after(" ");
    const count = (tpl.content.textContent.match(/\S+/g) || []).length;
    $("#word-count").textContent = count === 1 ? "1 word" : count + " words";
  }

  function changed() {
    dirty = true;
    changes++;
    clearTimeout(timer);
    indicator.textContent = "Unsaved";
    wordCount();
    if (state.id && state.status !== "trash") timer = setTimeout(autosave, 30000);
  }

  function focusBlock(index) {
    const input = container.children[index]?.querySelector(".block-input");
    if (!input) return;
    input.focus();
    if (input.isContentEditable) {
      const range = document.createRange();
      range.selectNodeContents(input);
      range.collapse(false);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }

  function insert(type, index = blocks.length) {
    const block = codec.blank(type);
    blocks.splice(index, 0, block);
    togglePicker(false);
    draw();
    changed();
    focusBlock(index);
  }

  function remove(index) {
    blocks.splice(index,1);
    if (!blocks.length) blocks.push(codec.blank());
    draw();
    changed();
    focusBlock(Math.min(index,blocks.length-1));
  }

  function move(index, delta) {
    const dest = index + delta;
    if (dest < 0 || dest >= blocks.length) return;
    const [block] = blocks.splice(index,1);
    blocks.splice(dest,0,block);
    draw();
    changed();
    focusBlock(dest);
  }

  function modify(block, value) {
    block.value = value;
    block.dirty = true;
  }

  function transform(index,type) {
    const block = blocks[index];
    const tpl = document.createElement("template");
    tpl.innerHTML = block.value;
    const plain = isInline(block) ? tpl.content.textContent : block.value;
    const next = codec.blank(type);
    modify(next, isInline(next) ? codec.escapeText(plain) : plain);
    blocks[index] = next;
    draw();
    changed();
    focusBlock(index);
  }

  function isInline(block) {
    return ["paragraph","heading","quote"].includes(block.type);
  }

  function markup(input, tag) {
    const selection = window.getSelection();
    if (!selection.rangeCount || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    if (!input.contains(range.commonAncestorContainer)) return;
    const node = element(tag);
    if (tag === "a") {
      const link = window.prompt("Link address");
      if (!link || !codec.safeURL(link)) return;
      node.setAttribute("href", link);
    }
    node.append(range.extractContents());
    range.insertNode(node);
    range.selectNodeContents(node);
    selection.removeAllRanges();
    selection.addRange(range);
    input.dispatchEvent(new Event("input",{bubbles:true}));
  }

  function richInput(block,index,tools) {
    const input = element(block.type === "heading" ? "h" + block.level : "div","block-input prose");
    input.contentEditable = "true";
    input.setAttribute("role","textbox");
    input.setAttribute("aria-label",codec.types[block.type]);
    input.dataset.placeholder = block.type === "paragraph" ? "Write a paragraph…" : codec.types[block.type];
    const tpl = document.createElement("template");
    tpl.innerHTML = block.value;
    input.append(codec.inline(tpl.content));
    input.addEventListener("input", () => modify(block,codec.clean(input)));
    input.addEventListener("paste", event => {
      event.preventDefault();
      const text = event.clipboardData.getData("text/plain");
      const range = window.getSelection().getRangeAt(0);
      range.deleteContents();
      const node = document.createTextNode(text);
      range.insertNode(node);
      range.setStartAfter(node);
      range.collapse(true);
      input.dispatchEvent(new Event("input",{bubbles:true}));
    });
    input.addEventListener("drop",event => event.preventDefault());
    input.addEventListener("keydown", event => {
      if (event.isComposing) return;
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        const selection = window.getSelection();
        let trailing = "";
        if (selection.rangeCount) {
          const range = selection.getRangeAt(0);
          if (input.contains(range.commonAncestorContainer)) {
            range.deleteContents();
            range.setEnd(input,input.childNodes.length);
            trailing = codec.clean(range.extractContents());
            modify(block,codec.clean(input));
          }
        }
        const next = codec.blank();
        modify(next,trailing);
        blocks.splice(index+1,0,next);
        draw();
        changed();
        focusBlock(index+1);
        selection.collapse(container.children[index+1].querySelector(".block-input"),0);
      }
      if (event.key === "Backspace" && !input.textContent && blocks.length > 1) {
        event.preventDefault();
        remove(index);
        focusBlock(Math.max(index-1,0));
      }
    });
    for (const [tag, label, name] of [["strong","B","Bold"],["em","I","Italic"],["a","↗","Link"]]) {
      const btn = button(name,label,() => markup(input,tag));
      btn.className = "inline-" + tag;
      btn.addEventListener("mousedown",event=>event.preventDefault());
      tools.append(btn);
    }
    return input;
  }

  function imageInput(block) {
    const group = element("div","image-entry");
    const url = element("input","block-input");
    const alt = element("input");
    const caption = element("input");
    caption.placeholder = "Caption";
    caption.setAttribute("aria-label","Image caption");
    caption.value = block.caption;
    const preview = element("img");
    preview.referrerPolicy = "no-referrer";
    url.type = "text";
    url.value = block.value;
    url.placeholder = "Image URL";
    url.setAttribute("aria-label","Image URL");
    alt.placeholder = "Alternative text";
    alt.value = block.alt;
    alt.setAttribute("aria-label","Alternative text");
    function update() {
      const link = codec.safeURL(url.value,true);
      preview.hidden = !link;
      if (link) preview.src = link;
      preview.alt = alt.value;
    }
    url.addEventListener("input",() => {
      modify(block,url.value);
      block.attrs = "";
      block.mediaId = 0;
      update();
    });
    caption.addEventListener("input",() => { block.caption = caption.value; block.dirty = true; });
    alt.addEventListener("input",() => { block.alt = alt.value; block.dirty = true; update(); });
    group.append(preview);
    if (state.canUpload) {
      const select = button("Choose from library","Choose from library",()=>{
        window.choosePicture(state.id, item=>{
          modify(block,item.source_url);
          block.mediaId = item.id;
          block.attrs = JSON.stringify({id:item.id,sizeSlug:"full",linkDestination:"none"});
          url.value = item.source_url;
          block.alt = alt.value = item.alt_text || "";
          block.caption = caption.value = item.caption?.raw || "";
          update();
          changed();
        });
      });
      select.className = "button";
      group.append(select);
    }
    group.append(url,alt,caption);
    update();
    return group;
  }

  function draw() {
    if (state.classic) {
      classic.load();
      wordCount();
      return;
    }
    container.replaceChildren();
    for (const [index, block] of blocks.entries()) {
      const node = element("section", "block " + block.type);
      const tools = element("div","block-tools");
      if (["heading","paragraph","list","code","quote"].includes(block.type)) {
        const select = element("select");
        select.setAttribute("aria-label","Block type");
        for (const key of ["paragraph","heading","list","quote","code"]) {
          const option = new Option(codec.types[key],key);
          option.selected = block.type === key;
          select.add(option);
        }
        select.addEventListener("change",() => transform(index,select.value));
        tools.append(select);
      } else {
        tools.append(element("span","",codec.types[block.type] || "Source"));
      }
      if (isInline(block)) {
        node.append(richInput(block,index,tools));
      } else if (block.type === "image") {
        node.append(imageInput(block));
      } else if (block.type === "separator") {
        const hr = element("hr","block-input");
        hr.tabIndex = 0;
        node.append(hr);
      } else {
        const input = element("textarea","block-input");
        input.setAttribute("aria-label",codec.types[block.type] || "Original source");
        input.value = block.value;
        input.rows = 2;
        input.spellcheck = block.type === "list";
        input.placeholder = block.type === "list" ? "One item per line" : "Enter " + (codec.types[block.type] || "block source");
        input.addEventListener("input",() => { modify(block,input.value); grow(input); });
        node.append(input);
      }
      const up = button("Move up","↑",()=>move(index,-1));
      const down = button("Move down","↓",()=>move(index,1));
      up.disabled = !index;
      down.disabled = index === blocks.length-1;
      tools.append(up,down,
        button("Insert below","+",()=>insert("paragraph",index+1)),
        button("Remove block","×",()=>remove(index)));
      node.prepend(tools);
      container.append(node);
    }
    container.querySelectorAll("textarea").forEach(grow);
    wordCount();
  }

  function togglePicker(open) {
    $("#block-types").hidden = !open;
    $("#insert").setAttribute("aria-expanded",String(open));
  }

  if (state.classic) {
    container.hidden = true;
    $("#inserter").hidden = true;
    source.value = state.source;
    classic = window.BloodpressClassic({form, state, source, codec, button, element, grow});
  }
  for (const [type, name] of Object.entries(codec.types)) {
    $("#block-types").append(button(name,name,()=>insert(type)));
  }
  $("#insert").addEventListener("click",()=>togglePicker($("#block-types").hidden));
  $("#toggle-mode").addEventListener("click",event=>{
    if (state.classic) return classic.toggle();
    const code = source.hidden;
    source.hidden = !code;
    container.hidden = code;
    $("#inserter").hidden = code;
    event.currentTarget.textContent = code ? "Blocks" : "Source";
    if (code) {
      source.value = codec.serialize(blocks);
      grow(source);
      source.focus();
    } else {
      blocks = codec.parse(source.value);
      draw();
    }
  });
  source.addEventListener("input",()=>grow(source));
  title.addEventListener("input",()=>grow(title));
  title.addEventListener("keydown",event=>{
    if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      if (state.classic) classic.focus();
      else if (source.hidden) focusBlock(0); else source.focus();
    }
  });
  function showDetails(open) {
    form.classList.toggle("show-details",open);
    panel.setAttribute("aria-expanded",String(open));
  }
  panel.addEventListener("click",()=>showDetails(!form.classList.contains("show-details")));
  narrow.addEventListener("change",()=>showDetails(!narrow.matches));
  showDetails(!narrow.matches);
  let sheetWidth = 0;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === sheetWidth) return;
    sheetWidth = entry.contentRect.width;
    grow(title);
    if (!source.hidden) grow(source);
    else container.querySelectorAll("textarea").forEach(grow);
  }).observe($(".sheet"), {box:"border-box"});

  function field(name) { return form.elements.namedItem(name); }

  if (state.canUpload) {
    const cover = $("#featured img");
    const clear = $("#clear-featured");
    clear.hidden = !Number(field("featured_media").value);
    $("#choose-featured").addEventListener("click",()=>window.choosePicture(state.id, item=>{
      field("featured_media").value = item.id;
      cover.src = codec.safeURL(item.media_details?.sizes?.medium?.source_url || item.source_url,true);
      cover.alt = item.alt_text || "";
      cover.hidden = clear.hidden = false;
      changed();
    }));
    clear.addEventListener("click",()=>{
      field("featured_media").value = 0;
      cover.removeAttribute("src");
      cover.hidden = clear.hidden = true;
      changed();
    });
  }

  function snapshot(status) {
    const payload = {
      title:title.value, content:!state.classic && source.hidden ? codec.serialize(blocks) : source.value,
      slug:field("slug").value, excerpt:field("excerpt").value,
      comment_status:field("comments").checked ? "open" : "closed",
      password:field("password").value
    };
    if (state.canUpload) payload.featured_media = Number(field("featured_media").value);
    if (status) payload.status = status;
    if (dateChanged || status === "future") payload.date = field("date").value;
    if (payload.date?.length === 16) payload.date += ":00";
    if (field("sticky")) payload.sticky = field("sticky").checked;
    if (state.type === "page") {
      payload.parent = Number(field("parent").value);
      payload.menu_order = Number(field("menu_order").value);
    } else {
      for (const name of ["categories","tags"]) {
        const checks = form.querySelectorAll('input[name="' + name + '"]');
        if (checks.length) payload[name] = [...checks].filter(el=>el.checked).map(el=>Number(el.value));
      }
    }
    return payload;
  }

  function message(error) {
    $("#error").hidden = !error;
    $("#error").textContent = error ? error.message : "";
    if (error) indicator.textContent = "Not saved";
  }

  async function request(path, method = "GET", data = null) {
    const url = new URL(api + collection + path.replace(/\?.*/, ""));
    if (url.origin !== location.origin) throw Error("Use the configured site URL to edit this entry.");
    if (path.includes("?")) {
      const extras = new URLSearchParams(path.slice(path.indexOf("?")+1));
      extras.forEach((value,key)=>url.searchParams.append(key,value));
    }
    const headers = {"X-WP-Nonce":token.content, "Content-Type":"application/json"};
    const res = await fetch(url,{method,headers,body:data ? JSON.stringify(data) : null,credentials:"same-origin"});
    const next = res.headers.get("X-WP-Nonce");
    if (next) token.content = next;
    const value = await res.json();
    if (!res.ok) throw Error(value.message || "The server could not save this entry.");
    return value;
  }

  function syncBar() {
    view.hidden = state.status !== "publish";
    if (!view.hidden) view.href = state.link;
    const trash = state.status === "trash";
    draft.textContent = trash ? "Restore draft" : state.status === "publish" ? "Unpublish" : "Save draft";
    publish.hidden = trash;
    const action = field("visibility").value;
    publish.textContent = !state.canPublish || action === "pending" ? "Send for review" :
      action === "future" ? "Schedule" : state.status === "publish" || state.status === "private" ? "Update" : "Publish";
    $("#trash")?.toggleAttribute("hidden", !state.id);
    if ($("#trash")) $("#trash").textContent = trash ? "Delete permanently" : "Move to trash";
    $("[data-history]").hidden = !state.id;
  }

  function busy(value) {
    pending = value;
    publish.disabled = value;
    draft.disabled = value;
    if ($("#trash")) $("#trash").disabled = value;
  }

  async function saveWithPanels(data) {
    const url = new URL(state.base + "/post.php",location.href);
    if (url.origin !== location.origin) throw Error("Use the configured site URL to edit this entry.");
    // Keep the editor controls and extension fields separate. Include repeated
    // keys and brackets so PHP plugins receive their original form structure.
    const fields = new FormData(form);
    const body = new URLSearchParams();
    for (const [name,value] of fields) {
      if (typeof value === "string") body.append(name,value);
    }
    body.set("post_title",data.title);
    body.set("post_status",data.status);
    body.set("content",data.content);
    body.set("bp_document",JSON.stringify(data));
    const response = await fetch(url,{method:"POST",body,credentials:"same-origin"});
    if (!response.headers.get("Content-Type")?.includes("json")) {
      throw Error("The editor did not get a save receipt. Check the entry before trying again.");
    }
    const result = await response.json();
    if (!response.ok || result.id !== state.id) throw Error(result.message || "The entry could not be saved.");
    return result;
  }

  async function save(status) {
    if (pending) return;
    if (state.status === "publish" && status === "draft" && !confirm("Make this published entry a draft?")) return;
    const current = changes;
    busy(true);
    message(null);
    clearTimeout(timer);
    try {
      indicator.textContent = "Saving…";
      const data = snapshot(status);
      const result = state.panels ? await saveWithPanels(data) :
        await request(state.id ? "/" + state.id : "", "POST", data);
      state.id = result.id;
      state.link = result.link;
      state.status = result.status;
      history.replaceState(null, "", state.base + "/post.php?post=" + result.id + "&action=edit");
      document.title = (result.title?.raw || "Untitled") + " · Bloodpress";
      $(".kicker").textContent = "Edit " + state.type;
      if (current === changes) {
        dirty = false;
        dateChanged = false;
        field("slug").value = result.slug;
        if (result.date) field("date").value = result.date;
        indicator.textContent = result.status === "publish" ? "Published" : "Saved";
      } else indicator.textContent = "Unsaved";
      syncBar();
      if ($("[data-history]").open) await historyList();
    } catch (error) { message(error); }
    finally { busy(false); }
  }

  async function autosave() {
    if (pending || !dirty || !state.id || state.status === "trash") return;
    const current = changes;
    const data = snapshot();
    if (!data.title && !data.content) return;
    busy(true);
    indicator.textContent = "Saving…";
    try {
      await request("/" + state.id + "/autosaves", "POST", data);
      if (changes === current) indicator.textContent = state.status === "draft" ? "Draft saved" : "Snapshot saved";
    } catch (error) { indicator.textContent = "Unsaved"; }
    finally { busy(false); }
  }

  async function historyList() {
    if (!state.id) return;
    const list = $("#revisions");
    list.textContent = "Loading…";
    try {
      const revisions = await request("/" + state.id + "/revisions?context=edit");
      list.replaceChildren();
      if (!revisions.length) list.textContent = "No revisions yet.";
      for (const item of revisions) {
        const btn = button("Load version " + item.id, item.modified.replace("T"," "), () => {
          if (dirty && !confirm("Replace unsaved changes with this version?")) return;
          title.value = item.title.raw;
          field("excerpt").value = item.excerpt.raw;
          if (!state.classic) blocks = codec.parse(item.content.raw);
          source.value = item.content.raw;
          draw();
          grow(title);
          grow(source);
          changed();
          indicator.textContent = "Version loaded";
        });
        btn.prepend(element("strong","",item.title.raw || "Untitled"));
        list.append(btn);
      }
    } catch (error) { list.textContent = error.message; }
  }

  $("[data-history]").addEventListener("toggle",event => { if (event.currentTarget.open) historyList(); });
  $("#trash")?.addEventListener("click",async()=>{
    const permanently = state.status === "trash";
    if (!confirm(permanently ? "Permanently delete this entry and its revisions?" : "Move this entry to the trash?")) return;
    busy(true);
    try {
      await request("/" + state.id + (permanently ? "?force=true" : ""), "DELETE");
      dirty = false;
      location.assign(state.base + "/edit.php?post_type=" + state.type);
    } catch (error) { message(error); busy(false); }
  });
  field("date").addEventListener("input",()=>{dateChanged = true;});
  field("visibility").addEventListener("change",syncBar);
  form.addEventListener("input", changed);
  form.addEventListener("submit",event=>{
    event.preventDefault();
    save(state.canPublish ? field("visibility").value : "pending");
  });
  draft.addEventListener("click",()=>save("draft"));
  document.addEventListener("keydown",event=>{
    if (document.querySelector(".picture-picker[open]")) return;
    if (event.key === "Escape") {
      togglePicker(false);
      if (narrow.matches) showDetails(false);
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      save(state.status === "trash" ? "draft" : state.status);
    }
  });
  window.addEventListener("beforeunload",event=>{
    if (dirty) { event.preventDefault(); event.returnValue = ""; }
  });
  draw();
  syncBar();
  grow(title);
})();
