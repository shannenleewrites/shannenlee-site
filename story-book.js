/*
  "Your story": Jordan's drawn book in the top right corner.
  Clicking it opens his drawing of the open book. Each page of the drawing is a link:
    left page  "Book a Story"   -> the booking request form
    right page "See your Story" -> check in (opens the client page with the client's private link)
  Buttons marked data-open-book="book" skip the drawing and go straight to the booking page.
  Direct links work too: #your-story, #book-a-story, #see-your-story

  Inside the editing dashboard the book is shown open at the bottom of the page,
  so every word in it can be clicked and changed like the rest of the site.
*/
(function () {
  // Shan's login heart: after Christmas it blends into the page until pointed at.
  var heart = document.querySelector(".login-heart");
  if (heart && !window.__EDITOR__) {
    var from = Date.parse(heart.getAttribute("data-hide-from") || "");
    if (!isNaN(from) && Date.now() >= from) heart.classList.add("is-quiet");
  }
})();

(function () {
  var book = document.getElementById("your-story");
  if (!book) return;
  var editing = !!window.__EDITOR__;
  var lastFocus = null;

  if (editing) {
    document.documentElement.classList.add("is-editing");
    book.hidden = false;
    return; // no opening/closing inside the editor
  }

  var HASH = { cover: "#your-story", book: "#book-a-story", check: "#see-your-story" };
  function viewFromHash() {
    for (var k in HASH) if (location.hash === HASH[k]) return k;
    return null;
  }

  function show(view, push) {
    book.setAttribute("data-view", view);
    var target = view === "cover" ? book.querySelector(".book__cover")
      : view === "book" ? book.querySelector(".book__page--left input:not([type=hidden]):not([tabindex])")
      : book.querySelector(".book__page--right input");
    if (target) target.focus({ preventScroll: true });
    var spread = book.querySelector(".book__spread");
    if (spread) spread.scrollTop = 0;
    if (push && location.hash !== HASH[view]) history.pushState(null, "", HASH[view]);
  }

  function open(view, push) {
    if (book.hidden) {
      lastFocus = document.activeElement;
      book.hidden = false;
      document.documentElement.classList.add("book-is-open");
    }
    book.setAttribute("data-view", view);
    requestAnimationFrame(function () {
      book.classList.add("is-open");
      show(view, push);
    });
  }

  function close(push) {
    book.classList.remove("is-open");
    document.documentElement.classList.remove("book-is-open");
    setTimeout(function () { book.hidden = true; }, prefersReducedMotion() ? 0 : 450);
    if (push && viewFromHash()) history.pushState(null, "", location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  document.addEventListener("click", function (e) {
    var opener = e.target.closest("[data-open-book]");
    var page = e.target.closest("[data-book-page]");
    var closer = e.target.closest("[data-close-book]");
    if (opener) { e.preventDefault(); open(opener.getAttribute("data-open-book") || "cover", true); }
    else if (page) { e.preventDefault(); show(page.getAttribute("data-book-page"), true); }
    else if (closer) { e.preventDefault(); close(true); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !book.hidden) { e.preventDefault(); close(true); }
    if (e.key === "Tab" && !book.hidden) {
      var f = Array.prototype.filter.call(
        book.querySelectorAll("a[href], button, input, select, textarea"),
        function (n) { return !n.hidden && n.offsetParent !== null; }
      );
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener("popstate", function () {
    var v = viewFromHash();
    if (v && book.hidden) open(v, false);
    else if (v) show(v, false);
    else if (!book.hidden) close(false);
  });
  if (viewFromHash()) window.addEventListener("load", function () { open(viewFromHash(), false); });

  // ---- Left page: booking request ----
  // Sent to her dashboard, which adds the person to her client list (Clients > Enquiry).
  var ENQUIRY_URL = "https://admin.shannenlee.ca/.netlify/functions/enquiry";
  var FORMS_URL = "https://admin.shannenlee.ca/forms.html"; // Netlify Forms: emails hello@shannenlee.ca
  var bookForm = book.querySelector(".book__form");
  if (bookForm) {
    bookForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var data = new FormData(bookForm);
      var body = new URLSearchParams(data).toString();
      var btn = bookForm.querySelector("button[type=submit]");
      var label = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Sending…";
      // Two copies: one into her client list (dashboard), one as an email alert (Netlify Forms).
      var toList = fetch(ENQUIRY_URL, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function (r) { if (!r.ok) throw new Error("not sent"); return true; });
      var toEmail = fetch(FORMS_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body })
        .then(function () { return true; });
      Promise.all([toList.catch(function () { return false; }), toEmail.catch(function () { return false; })])
        .then(function (res) {
          // Only say thanks when it reached her client list; the email copy is just an extra alert.
          if (!res[0]) throw new Error("not sent");
          bookForm.innerHTML = '<p class="book__thanks">Thank you. Your story is on my desk, and I\'ll write back within two business days.</p>';
        })
        .catch(function () {
          // If the form service isn't available, open an email instead so nothing is lost.
          var emailLink = document.querySelector('[data-link-path="contact.email"][href]');
          var email = emailLink ? emailLink.getAttribute("href").replace(/^mailto:/, "") : "";
          var lines = ["Name: " + data.get("name"), "Email: " + data.get("email"), "Project: " + data.get("project"), "Timing: " + data.get("timing"), "", data.get("message") || ""];
          location.href = "mailto:" + email + "?subject=" + encodeURIComponent("Booking my story") + "&body=" + encodeURIComponent(lines.join("\n"));
          btn.disabled = false;
          btn.textContent = label;
        });
    });
  }

  // ---- Right page: check in on your story ----
  var checkForm = book.querySelector("[data-portal-form]");
  if (checkForm) {
    checkForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var raw = (checkForm.elements.code.value || "").trim();
      var err = checkForm.querySelector("[data-portal-error]");
      var baseEl = book.querySelector("[data-portal-base]");
      var base = baseEl ? baseEl.getAttribute("href") : "";
      var url = "";
      if (/^https?:\/\//i.test(raw) && /#k=/.test(raw)) url = raw;            // whole link pasted
      else if (/^#?k=/.test(raw) && base) url = base + (raw.charAt(0) === "#" ? raw : "#" + raw);
      else if (/^[A-Za-z0-9_-]{12,}$/.test(raw) && base) url = base + "#k=" + raw; // just the code
      if (!url) { err.hidden = false; return; }
      err.hidden = true;
      location.href = url;
    });
  }
})();
