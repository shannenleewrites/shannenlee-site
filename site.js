/*
  Fills the page with the words from content/site.json.
  The editing dashboard uses this same file, so the preview there
  always matches the real site.

  In index.html:
    data-field="hero.headline"   -> the element's text
    data-link="contact.email"    -> the element's link (add data-link-prefix="mailto:" for email)
    data-list="services.items"   -> repeats the <template> inside for every item;
                                    inside it, paths are relative to the item ("name")
*/
(function () {
  function get(obj, path) {
    return path.split(".").reduce(function (o, k) {
      return o == null ? undefined : o[k];
    }, obj);
  }

  function resolve(el, attr) {
    var rel = el.getAttribute(attr);
    var item = el.closest("[data-scope]");
    return item ? item.getAttribute("data-scope") + "." + rel : rel;
  }

  function render(data, doc, options) {
    doc = doc || document;
    options = options || {};
    var editing = !!options.editing;

    // 1. Repeat list items
    doc.querySelectorAll("[data-list]").forEach(function (list) {
      var path = list.getAttribute("data-list");
      var tpl = list.querySelector("template");
      list.querySelectorAll(":scope > [data-scope]").forEach(function (n) { n.remove(); });
      var items = get(data, path) || [];
      items.forEach(function (_, i) {
        var node = tpl.content.firstElementChild.cloneNode(true);
        node.setAttribute("data-scope", path + "." + i);
        node.setAttribute("data-list-path", path);
        node.setAttribute("data-index", i);
        list.insertBefore(node, tpl);
      });
    });

    // 2. Fill in text
    doc.querySelectorAll("[data-field]").forEach(function (el) {
      if (el.closest("template")) return;
      var path = resolve(el, "data-field");
      el.setAttribute("data-path", path);
      var value = get(data, path);
      el.textContent = value == null ? "" : String(value);
      el.hidden = !editing && el.hasAttribute("data-hide-if-empty") && !el.textContent.trim();
    });

    // 3. Fill in links
    doc.querySelectorAll("[data-link]").forEach(function (el) {
      if (el.closest("template")) return;
      var path = resolve(el, "data-link");
      el.setAttribute("data-link-path", path);
      var value = get(data, path) || "";
      var prefix = el.getAttribute("data-link-prefix") || "";
      if (value) el.setAttribute("href", prefix + value);
      else el.removeAttribute("href");
      el.hidden = !editing && !value;
    });

    if (data.meta) {
      if (data.meta.title) doc.title = data.meta.title;
      var desc = doc.querySelector('meta[name="description"]');
      if (desc && data.meta.description) desc.setAttribute("content", data.meta.description);
    }
    doc.documentElement.classList.remove("is-loading");
  }

  window.SiteContent = { render: render, get: get };

  // On the real site, load the words and fill the page.
  // (The dashboard sets window.__EDITOR__ and fills the page itself.)
  if (!window.__EDITOR__) {
    fetch("content/site.json", { cache: "no-cache" })
      .then(function (r) { return r.json(); })
      .then(function (data) { render(data); })
      .catch(function () { document.documentElement.classList.remove("is-loading"); });
  }
})();
