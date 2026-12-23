"use strict";

// An untouched block is a slice of the stored document. A renderer that
// cannot safely edit a block leaves the complete source available instead.
window.BloodpressBlocks = (() => {
  const types = {
    paragraph: "Paragraph", heading: "Heading", list: "List", quote: "Quote",
    code: "Code", separator: "Divider", image: "Image", html: "HTML"
  };

  function escapeText(text) {
    const node = document.createElement("span");
    node.textContent = text;
    return node.innerHTML;
  }

  function safeURL(input, image = false) {
    try {
      const url = new URL(input, document.baseURI);
      const allowed = image ? ["http:", "https:"] : ["http:", "https:", "mailto:", "tel:"];
      return allowed.includes(url.protocol) ? input : "";
    } catch { return ""; }
  }

  function inline(root) {
    const target = document.createDocumentFragment();
    for (const child of root.childNodes) {
      if (child.nodeType === Node.TEXT_NODE) {
        target.append(document.createTextNode(child.data));
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        const tag = child.localName;
        if (["b","i","strong","em","a","code","br","s","sub","sup","mark"].includes(tag)) {
          const copy = document.createElement(tag);
          if (tag === "a") {
            const href = safeURL(child.getAttribute("href") || "");
            if (href) copy.setAttribute("href", href);
          }
          copy.append(inline(child));
          target.append(copy);
        } else if (!["script","style","svg","math","iframe","object"].includes(tag)) {
          target.append(inline(child));
          if (tag === "div" || tag === "p") target.append(document.createElement("br"));
        }
      }
    }
    return target;
  }

  function clean(root) {
    const container = document.createElement("div");
    container.append(inline(root));
    return container.innerHTML;
  }

  function blank(type = "paragraph") {
    return {type, value:"", original:null, prefix:"", dirty:false, alt:"", caption:"", mediaId:0, level:2, attrs:""};
  }

  function parseOne(source, name, body, meta) {
    const block = blank(name);
    block.original = source;
    block.attrs = meta;
    const raw = () => Object.assign(block, {type:"raw", value:source});
    if (!Object.hasOwn(types, name)) return raw();
    const tpl = document.createElement("template");
    tpl.innerHTML = body;
    const element = tpl.content.firstElementChild;
    if (name === "html") {
      block.value = body.trim();
    } else if (name === "separator") {
      return block;
    } else if (!element || tpl.content.childElementCount !== 1) {
      return raw();
    } else if (name === "heading" && /^H[1-6]$/.test(element.tagName)) {
      block.level = Number(element.tagName[1]);
      block.value = clean(element);
    } else if (name === "paragraph" && element.localName === "p") {
      block.value = clean(element);
    } else if (name === "quote" && element.localName === "blockquote") {
      if (element.querySelector("cite") || element.querySelectorAll("p").length > 1) return raw();
      block.value = clean(element.querySelector("p") || element);
    } else if (name === "list" && element.localName === "ul" && !element.querySelector("ul,ol")) {
      block.value = [...element.children].map(li => li.textContent).join("\n");
    } else if (name === "code" && element.localName === "pre") {
      block.value = element.textContent;
    } else if (name === "image" && element.querySelector("img")) {
      const img = element.querySelector("img");
      const caption = element.querySelector("figcaption");
      if (img.parentElement !== element || element.querySelectorAll("img").length !== 1 ||
          caption?.childElementCount || element.querySelector("picture")) return raw();
      try {
        const options = JSON.parse(meta || "{}");
        if (Number.isSafeInteger(options.id) && options.id > 0) block.mediaId = options.id;
      } catch { return raw(); }
      block.value = img.getAttribute("src") || "";
      block.alt = img.alt;
      block.caption = caption?.textContent || "";
    } else {
      return raw();
    }
    return block;
  }

  function parse(source) {
    const blocks = [];
    let end = 0, depth = 0, start, bodyStart, name, meta;
    const tag = /<!--\s*(\/?)wp:([a-z0-9_-]+(?:\/[a-z0-9_-]+)?)([\s\S]*?)-->/gi;
    function append(block, gap) {
      if (gap.trim()) blocks.push(parseOne(gap, "raw", "", ""));
      else block.prefix = gap;
      blocks.push(block);
    }
    for (const match of source.matchAll(tag)) {
      const closing = Boolean(match[1]);
      const single = match[3].trimEnd().endsWith("/");
      const next = match.index + match[0].length;
      if (closing && depth === 0) continue;
      if (depth === 0) {
        start = match.index;
        name = match[2].replace(/^core\//, "");
        meta = match[3].trim();
        bodyStart = next;
      }
      if (closing) depth--;
      else if (!single) depth++;
      if (depth !== 0) continue;
      const part = source.slice(start, next);
      const body = single ? "" : source.slice(bodyStart, match.index);
      append(parseOne(part, name, body, meta), source.slice(end, start));
      end = next;
    }
    const rest = source.slice(end);
    if (rest.trim()) blocks.push(parseOne(rest,"raw","",""));
    else if (blocks.length) blocks[blocks.length-1].tail = rest;
    if (!blocks.length) {
      const initial = blank();
      initial.original = rest;
      blocks.push(initial);
    }
    return blocks;
  }

  function write(block) {
    if (!block.dirty && block.original !== null) return block.original;
    const {type,value} = block;
    let body, attrs = block.attrs;
    switch (type) {
      case "paragraph": body = `<p>${value}</p>`; break;
      case "heading": {
        const tag = "h" + block.level;
        if (block.level !== 2) attrs = JSON.stringify({level:block.level});
        body = `<${tag} class="wp-block-heading">${value}</${tag}>`;
        break;
      }
      case "list": {
        const lis = value.split("\n").map(item => `<!-- wp:list-item --><li>${escapeText(item)}</li><!-- /wp:list-item -->`);
        body = `<ul class="wp-block-list">${lis.join("\n")}</ul>`;
        break;
      }
      case "quote": body = `<blockquote class="wp-block-quote"><!-- wp:paragraph --><p>${value}</p><!-- /wp:paragraph --></blockquote>`; break;
      case "code": body = `<pre class="wp-block-code"><code>${escapeText(value)}</code></pre>`; break;
      case "separator": body = '<hr class="wp-block-separator has-alpha-channel-opacity"/>'; break;
      case "image": {
        const img = document.createElement("img");
        img.setAttribute("src",safeURL(value,true));
        img.alt = block.alt;
        if (block.mediaId) img.className = "wp-image-" + block.mediaId;
        const caption = block.caption ? '<figcaption class="wp-element-caption">' + escapeText(block.caption) + '</figcaption>' : "";
        body = `<figure class="wp-block-image${block.mediaId ? " size-full" : ""}">${img.outerHTML}${caption}</figure>`;
        break;
      }
      case "html": body = value; break;
      default: return value;
    }
    return `<!-- wp:${type}${attrs ? " " + attrs : ""} -->\n${body}\n<!-- /wp:${type} -->`;
  }

  function serialize(blocks) {
    return blocks.map((block,i) => {
      const gap = block.original === null && i > 0 ? "\n\n" : block.prefix;
      return gap + write(block) + (block.tail || "");
    }).join("");
  }

  return {types, parse, serialize, blank, inline, clean, escapeText, safeURL};
})();
