"use strict";

// Per-domain message catalogs for extension scripts. Locale metadata is data
// only. Plural selection uses the browser's language rules.
(() => {
  const wp = window.wp ||= {};
  if (wp.i18n) return;

  function sprintf(pattern, ...values) {
    let next = 0;
    return String(pattern).replace(/%%|%(?:(\d+)\$|\(([\w.[\]-]+)\))?([+0-]*)(\d+)?(?:\.(\d+))?([sdfiu])/g,
      (token, index, path, flags, width, precision, type) => {
        if (token === "%%") return "%";
        let value = values[path ? 0 : index ? Number(index) - 1 : next++];
        if (path) for (const key of path.match(/[\w-]+/g) ?? []) {
          if (value==null || !Object.hasOwn(value,key)) return token;
          value = value[key];
        }
        let text = String(value);
        if (type === "s" && precision != null) text = text.slice(0, Number(precision));
        if (type === "d" || type === "i") text = String(Math.trunc(Number(value)));
        if (type === "u") text = String(Number(value) >>> 0);
        if (type === "f") text = Number(value).toFixed(Math.min(100, Number(precision ?? 6)));
        if (type !== "s" && flags.includes("+") && Number(value) >= 0) text = "+" + text;
        const size = Math.min(65536, Number(width) || 0);
        if (flags.includes("-")) return text.padEnd(size);
        if (flags.includes("0") && /^[+-]/.test(text)) return text[0] + text.slice(1).padStart(size - 1, "0");
        return text.padStart(size, flags.includes("0") ? "0" : " ");
      });
  }

  function createI18n(initial, defaultDomain = "default") {
    const catalogs = new Map();
    const listeners = new Set();
    function getLocaleData(domain = defaultDomain) {
      return catalogs.get(domain) || {};
    }
    function resetLocaleData(data, domain = defaultDomain) {
      catalogs.set(domain, Object.assign(Object.create(null), data));
      for (const notify of listeners) notify();
    }
    function setLocaleData(data, domain) {
      resetLocaleData({...getLocaleData(domain), ...data}, domain);
    }
    function entry(msg, context, domain) {
      const key = context ? context + "\u0004" + msg : msg;
      const messages = getLocaleData(domain);
      return Object.hasOwn(messages, key) ? messages[key] : undefined;
    }
    function plural(single, many, n, context, domain) {
      const options = entry(single, context, domain);
      if (!options?.length) return Number(n) === 1 ? single : many;
      const lang = String(getLocaleData(domain)[""]?.lang || document.documentElement.lang || "en").replaceAll("_", "-");
      let category;
      try { category = new Intl.PluralRules(lang).select(n); }
      catch { category = Number(n) === 1 ? "one" : "other"; }
      const index = options.length > 2 && category === "few" ? 1 : category === "one" ? 0 : options.length - 1;
      return options[index] || (Number(n) === 1 ? single : many);
    }
    function subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    }
    if (initial) setLocaleData(initial);
    return {
      getLocaleData, setLocaleData, resetLocaleData, subscribe,
      isRTL: () => document.documentElement.dir === "rtl",
      hasTranslation: (msg, context, domain) => !!entry(msg, context, domain)?.length,
      __: (msg, domain) => entry(msg, "", domain)?.[0] || msg,
      _x: (msg, context, domain) => entry(msg, context, domain)?.[0] || msg,
      _n: (single, many, n, domain) => plural(single, many, n, "", domain),
      _nx: plural
    };
  }

  const defaultI18n = createI18n();
  wp.i18n = {...defaultI18n, defaultI18n, createI18n, sprintf};
})();
