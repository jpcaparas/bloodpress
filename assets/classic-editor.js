"use strict";

window.BloodpressClassic = function ({form, state, source, codec, button, element, grow}) {
  const mode = form.querySelector("#toggle-mode,[data-editor-mode]");
  const bar = element("div","classic-tools");
  bar.setAttribute("role","group");
  bar.setAttribute("aria-label","Format selection");
  const note = element("p","classic-note");
  note.setAttribute("role","status");
  const canvas = element("div","classic-text prose");
  canvas.contentEditable = "true";
  canvas.setAttribute("role","textbox");
  canvas.setAttribute("aria-multiline","true");
  canvas.setAttribute("aria-label","Visual editor");
  canvas.dataset.placeholder = "Start writing…";
  source.setAttribute("aria-label","HTML source");
  source.before(bar,note,canvas);
  const tags = new Set("a b blockquote br code del div em figcaption figure h1 h2 h3 h4 h5 h6 hr i img li mark ol p pre s small span strong sub sup u ul".split(" "));

  // Build fresh nodes. Documents with embeds, block markers or unsupported
  // attributes stay editable as source so switching views never strips them.
  function visual(root,depth=0) {
    if (depth>96) return null;
    const fragment = document.createDocumentFragment();
    for (const node of root.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        fragment.append(document.createTextNode(node.data));
        continue;
      }
      const tag = node.localName;
      if (node.nodeType !== Node.ELEMENT_NODE || !tags.has(tag)) return null;
      const copy = document.createElement(tag);
      for (const {name,value} of node.attributes) {
        if (tag==="a" && name==="href" && codec.safeURL(value)) copy.setAttribute(name,value);
        else if (tag==="img" && name==="src" && codec.safeURL(value,true)) copy.setAttribute(name,value);
        else if (tag==="img" && name==="class" && /^wp-image-\d+$/.test(value)) copy.className=value;
        else if (tag==="img" && ["width","height"].includes(name) && /^\d{1,4}$/.test(value)) copy.setAttribute(name,value);
        else if (name==="title" || (tag==="img" && name==="alt")) copy.setAttribute(name,value);
        else return null;
      }
      const children = visual(node,depth+1);
      if (!children) return null;
      copy.append(children);
      fragment.append(copy);
    }
    return fragment;
  }

  function display(code) {
    note.textContent="";
    if (!code) {
      const tpl = document.createElement("template");
      tpl.innerHTML = source.value;
      const body = visual(tpl.content);
      if (body) canvas.replaceChildren(body);
      else {
        code=true;
        note.textContent="This entry uses markup that needs HTML editing. Your source is intact.";
      }
    }
    canvas.hidden = code;
    source.hidden = !code;
    mode.textContent = code ? "Visual" : "HTML";
    if (code) grow(source);
  }
  function focus() { (source.hidden ? canvas : source).focus(); }
  function selected() {
    const sel = window.getSelection();
    if (sel.rangeCount && canvas.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      return sel.getRangeAt(0).cloneRange();
    }
    const range = document.createRange();
    range.selectNodeContents(canvas);
    range.collapse(false);
    return range;
  }
  function update(node, range) {
    focus();
    if (!source.hidden) {
      source.setRangeText(node.outerHTML,source.selectionStart,source.selectionEnd,"end");
      source.dispatchEvent(new Event("input",{bubbles:true}));
      return;
    }
    range.deleteContents();
    range.insertNode(node);
    range.setStartAfter(node);
    range.collapse(true);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    canvas.dispatchEvent(new Event("input",{bubbles:true}));
  }
  function wrap(tag) {
    const range = selected();
    const node = element(tag);
    if (tag === "a") {
      const url = window.prompt("Link address");
      if (!url || !codec.safeURL(url)) return;
      node.setAttribute("href",url);
    }
    const target = tag==="ul" ? node.appendChild(element("li")) : node;
    if (source.hidden) {
      if (!range.collapsed) target.append(range.extractContents());
      else if (tag==="a") target.textContent=node.getAttribute("href");
      else {
        const text = window.prompt("Text to format");
        if (!text) return;
        target.textContent=text;
      }
    } else {
      const text = source.value.slice(source.selectionStart,source.selectionEnd);
      const markup = node.outerHTML;
      const start = markup.indexOf("</");
      const pos = source.selectionStart+start;
      source.setRangeText(markup.slice(0,start)+text+markup.slice(start));
      source.setSelectionRange(pos,pos+text.length);
      source.dispatchEvent(new Event("input",{bubbles:true}));
      source.focus();
      return;
    }
    update(node,range);
  }
  function tool(label,caption,call) {
    const btn=button(label,caption,call);
    btn.addEventListener("mousedown",e=>e.preventDefault());
    bar.append(btn);
  }
  for (const [tag,label,caption] of [
    ["strong","Bold","B"],["em","Italic","I"],["a","Link","Link"],
    ["code","Inline code","Code"],["ul","Bulleted list","List"],["blockquote","Quote","Quote"]
  ]) tool(label,caption,()=>wrap(tag));

  if (state.canUpload) tool("Insert an image","Image",()=>{
    const range = selected();
    window.choosePicture(state.id,item=>{
      const src = codec.safeURL(item.source_url,true);
      if (!src) return;
      const img=element("img","wp-image-"+item.id);
      img.src=src;
      img.alt=item.alt_text||"";
      update(img,range);
    });
  });

  canvas.addEventListener("dragover",e=>e.preventDefault());
  canvas.addEventListener("drop",e=>e.preventDefault());
  canvas.addEventListener("paste",event=>{
    event.preventDefault();
    update(document.createTextNode(event.clipboardData.getData("text/plain")),selected());
  });
  canvas.addEventListener("input",()=>{source.value=canvas.innerHTML;});
  return {
    focus,
    load() { display(false); },
    toggle() { display(source.hidden); focus(); }
  };
};
