/* Witcher storefront — vanilla JS, no dependencies, no build step. */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return n.toLocaleString("en-US"); };
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var schoolName = function (id) { var s = SCHOOLS.filter(function (x) { return x.id === id; })[0]; return s ? s.name : ""; };

  /* ---------- photo slots ---------- */
  /* Engraved line-art placeholders: deliberate, not "missing image". */
  var GLYPHS = {
    medallion: '<path d="M8.6 3 12 5.6 15.4 3"/><circle cx="12" cy="13" r="4.7"/><path d="M12 10.2v5.6"/>',
    necklace: '<path d="M6 4c1.4 4.6 3.4 7 6 8.4 2.6-1.4 4.6-3.8 6-8.4"/><path d="M12 12.2l1.6 2.6-1.6 2.6-1.6-2.6z"/>',
    ring: '<circle cx="12" cy="14" r="4.4"/><ellipse cx="12" cy="8.2" rx="2.3" ry="1.7"/>',
    earrings: '<path d="M9 3.2v6"/><circle cx="9" cy="12" r="2.3"/><path d="M15 3.2v6"/><circle cx="15" cy="12" r="2.3"/>',
    tee: '<path d="M8.4 4 12 5.6 15.6 4l3.4 2.6-2 3-1.4-.8v10.6H8.4V8.8l-1.4.8-2-3z"/>',
    hoodie: '<path d="M8.4 4.6 12 6 15.6 4.6l3.4 2.6-2 3-1.4-.8V20H8.4V9.4l-1.4.8-2-3z"/><path d="M9.4 4.6c.6 2 1.6 3 2.6 3s2-1 2.6-3"/>',
    tote: '<rect x="5" y="7.6" width="14" height="12.4" rx=".6"/><path d="M9 7.6V6a3 3 0 0 1 6 0v1.6"/>',
    poster: '<rect x="5.4" y="3.6" width="13.2" height="16.8" rx=".4"/><path d="M5.4 16.4h13.2"/><path d="M8.4 7.4h7.2"/>',
    mug: '<path d="M5.6 6.4h9.2v11.2a2 2 0 0 1-2 2H7.6a2 2 0 0 1-2-2z"/><path d="M14.8 9h1.8a2.6 2.6 0 0 1 0 5.2h-1.8"/>',
    mousepad: '<rect x="2.8" y="7.6" width="18.4" height="9.2" rx="1.2"/><path d="M6.6 12.8c1.8-2.2 3.4-2.6 5.4-.8s3.6 1.4 5.4-.8"/>',
    notebook: '<rect x="6" y="3.6" width="12" height="16.8" rx=".6"/><path d="M9.4 3.6v16.8"/><path d="M15.4 3.6v5.4l-1.4-1-1.4 1V3.6"/>',
    case: '<rect x="6.2" y="2.8" width="11.6" height="18.4" rx="1.8"/><circle cx="12" cy="9.2" r="2.2"/><path d="M9.4 17.4h5.2"/>',
    deck: '<rect x="6.4" y="5.4" width="8.4" height="12.4" rx=".8" transform="rotate(-8 12 12)"/><rect x="9.4" y="6" width="8.4" height="12.4" rx=".8" transform="rotate(6 12 12)"/>',
    figure: '<circle cx="12" cy="5.6" r="2.2"/><path d="M12 8v6.4"/><path d="M8.4 10.4 12 9l3.6 1.4"/><path d="M12 14.4 9.6 20M12 14.4 14.4 20"/>',
    pins: '<rect x="4.4" y="6" width="15.2" height="12" rx="1"/><circle cx="8.6" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="15.4" cy="12" r="1.8"/>'
  };
  var GLYPH_LABELS = {
    medallion: "Medallion", necklace: "Necklace", ring: "Ring", earrings: "Earrings", tee: "T-shirt",
    hoodie: "Hoodie", tote: "Tote bag", poster: "Poster", mug: "Tankard", mousepad: "Mousepad",
    notebook: "Notebook", case: "Phone case", deck: "Card deck", figure: "Figure", pins: "Pin set"
  };

  function phHTML(slot, glyph) {
    var g = GLYPHS[glyph] || GLYPHS.medallion;
    var name = GLYPH_LABELS[glyph] || "Piece";
    return '<div class="ph" data-slot="' + slot + '" title="photos/' + slot + '.jpg">' +
      '<svg class="ph-glyph" viewBox="0 0 24 24" aria-hidden="true">' + g + '</svg>' +
      '<span class="ph-name">' + name + '</span>' +
      '</div>';
  }
  function hydratePhotos(root) {
    $$(".ph[data-slot]", root || document).forEach(function (ph) {
      if (ph.dataset.done) return;
      ph.dataset.done = "1";
      var img = new Image();
      img.alt = "";
      img.decoding = "async";
      img.onload = function () { ph.classList.add("has-img"); ph.appendChild(img); };
      img.onerror = function () { ph.classList.add("is-empty"); };
      img.src = CONFIG.photoDir + ph.dataset.slot + ".jpg" + (CONFIG.assetVersion ? "?v=" + CONFIG.assetVersion : "");
    });
  }

  /* ---------- cards ---------- */
  function cardHTML(p, rank) {
    var meta = p.sizes ? schoolName(p.school) + " · S–XXL" : schoolName(p.school);
    return '<article class="card">' +
      (rank ? '<span class="rank">' + rank + '</span>' : '') +
      '<button class="card-main" type="button" data-open="' + p.id + '" aria-label="' + p.name + ', ' + money(p.price) + ' EGP">' +
        phHTML(p.slot, p.glyph) +
        '<div class="card-body"><h3>' + p.name + '</h3><p class="card-meta">' + meta + '</p></div>' +
      '</button>' +
      '<div class="card-foot">' +
        '<span class="price">' + money(p.price) + '<small>EGP</small></span>' +
        '<button class="add" type="button" data-add="' + p.id + '">' + (p.sizes ? "Size" : "Add") + '</button>' +
      '</div>' +
    '</article>';
  }

  /* ---------- best sellers ---------- */
  function renderBest() {
    var best = PRODUCTS.filter(function (p) { return p.best; }).sort(function (a, b) { return a.best - b.best; });
    $("#bestRail").innerHTML = best.map(function (p) { return cardHTML(p, p.best); }).join("");
    hydratePhotos($("#bestRail"));
    reveals();
  }

  /* ---------- filters + grid ---------- */
  var state = { school: "all", cat: "all" };

  function chipRow(el, items, key, allLabel) {
    var html = '<button class="chip" type="button" data-key="' + key + '" data-val="all" aria-pressed="' +
      (state[key] === "all") + '">' + allLabel + '</button>';
    html += items.map(function (it) {
      return '<button class="chip" type="button" data-key="' + key + '" data-val="' + it.id + '" aria-pressed="' +
        (state[key] === it.id) + '">' + it.name + '</button>';
    }).join("");
    el.innerHTML = html;
  }

  function renderChips() {
    chipRow($("#schoolChips"), SCHOOLS, "school", "All schools");
    chipRow($("#catChips"), CATEGORIES, "cat", "Everything");
    var line = $("#catLine");
    if (line) line.textContent = CAT_LINES[state.cat] || "";
  }

  function filtered() {
    return PRODUCTS.filter(function (p) {
      if (state.school !== "all" && p.school !== state.school) return false;
      if (state.cat !== "all" && p.cat !== state.cat) return false;
      return true;
    });
  }

  function renderGrid() {
    var list = filtered();
    $("#grid").innerHTML = list.map(function (p) { return cardHTML(p); }).join("");
    $("#shopCount").textContent = list.length + (list.length === 1 ? " piece" : " pieces");
    $("#empty").hidden = list.length > 0;
    hydratePhotos($("#grid"));
    reveals();
  }

  function renderGifts() {
    $("#giftGrid").innerHTML = GIFT_SETS.map(function (set) {
      var items = set.items.map(byId).filter(Boolean);
      var sum = items.reduce(function (n, p) { return n + p.price; }, 0);
      var strip = '<div class="set-strip" style="grid-template-columns:repeat(' + items.length + ',1fr)">' + items.map(function (p) {
        return phHTML(p.slot, p.glyph);
      }).join("") + '</div>';
      return '<article class="gift">' + strip +
        '<div class="gift-body"><h3>' + set.name + '</h3>' +
          '<p class="gift-items">' + items.map(function (p) { return p.name; }).join(" · ") + '</p>' +
          '<p>' + set.blurb + '</p></div>' +
        '<div class="gift-foot"><span class="price">' + money(sum) + '<small>EGP</small></span>' +
          '<button class="add" type="button" data-set="' + set.id + '">Add the set</button></div>' +
      '</article>';
    }).join("");
    hydratePhotos($("#giftGrid"));
  }

  /* ---------- product sheet ---------- */
  var sheetSize = null, sheetProduct = null;

  function openSheet(id) {
    var p = byId(id); if (!p) return;
    sheetProduct = p; sheetSize = null;
    var sizes = p.sizes ? '<div class="size-block"><p class="size-label">Size</p><div class="sizes">' +
      p.sizes.map(function (s) { return '<button class="size" type="button" data-size="' + s + '" aria-pressed="false">' + s + '</button>'; }).join("") +
      '</div></div>' : '';
    $("#sheetBody").innerHTML =
      phHTML(p.slot, p.glyph) +
      '<div class="sheet-info">' +
        '<p class="spec">' + schoolName(p.school) + ' · ' + (CATEGORIES.filter(function (c) { return c.id === p.cat; })[0] || {}).name + '</p>' +
        '<h2 id="sheetTitle">' + p.name + '</h2>' +
        '<p class="blurb">' + p.blurb + '</p>' +
        '<p class="spec">' + p.spec + '</p>' + sizes +
        '<div class="sheet-buy"><span class="price">' + money(p.price) + '<small>EGP</small></span>' +
          '<button class="btn" type="button" id="sheetAdd">Add to cart</button></div>' +
        '<p class="hint">Cash on delivery · 2-5 days · delivery from 60 EGP</p>' +
      '</div>';
    hydratePhotos($("#sheetBody"));
    show($("#sheet"));
    $("#sheet").focus({ preventScroll: true });
  }

  function closeSheet() { hide($("#sheet")); sheetProduct = null; }

  /* ---------- overlay plumbing ---------- */
  function show(el) { el.hidden = false; $("#scrim").hidden = false; document.body.style.overflow = "hidden"; }
  function hide(el) { el.hidden = true; if ($("#sheet").hidden && $("#drawer").hidden) { $("#scrim").hidden = true; document.body.style.overflow = ""; } }

  /* ---------- events ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-open],[data-add],[data-set],[data-key],[data-size],#sheetAdd,#clearFilters,#cartBtn,#sheetClose,#drawerClose,#scrim");
    if (!t) return;

    if (t.id === "scrim") { closeSheet(); closeCart(); return; }
    if (t.id === "sheetClose") { closeSheet(); return; }
    if (t.id === "drawerClose") { closeCart(); return; }
    if (t.id === "cartBtn") { openCart(); return; }
    if (t.id === "clearFilters") { state.school = "all"; state.cat = "all"; renderChips(); renderGrid(); return; }

    if (t.dataset.open) { openSheet(t.dataset.open); return; }

    if (t.dataset.add) {
      var p = byId(t.dataset.add);
      if (!p) return;
      if (p.sizes) { openSheet(p.id); return; }
      addToCart(p.id, null);
      flash(t);
      return;
    }

    if (t.dataset.set) {
      var set = GIFT_SETS.filter(function (g) { return g.id === t.dataset.set; })[0];
      if (set) { set.items.forEach(function (id) { addToCart(id, null); }); openCart(); }
      return;
    }

    if (t.dataset.key) {
      state[t.dataset.key] = t.dataset.val;
      renderChips(); renderGrid();
      return;
    }

    if (t.dataset.size) {
      sheetSize = t.dataset.size;
      $$(".size", $("#sheetBody")).forEach(function (b) { b.setAttribute("aria-pressed", String(b === t)); });
      return;
    }

    if (t.id === "sheetAdd") {
      if (!sheetProduct) return;
      if (sheetProduct.sizes && !sheetSize) {
        var box = $(".size-block", $("#sheetBody"));
        if (box) { box.classList.add("shake"); setTimeout(function () { box.classList.remove("shake"); }, 600); }
        $(".size-label", $("#sheetBody")).textContent = "Pick a size first";
        $(".size-label", $("#sheetBody")).style.color = "var(--gold)";
        return;
      }
      addToCart(sheetProduct.id, sheetSize);
      closeSheet();
      openCart();
      return;
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeSheet(); closeCart(); }
  });

  function flash(el) {
    el.textContent = "Added";
    el.disabled = true;
    setTimeout(function () { el.textContent = "Add"; el.disabled = false; }, 1100);
  }

  /* ---------- cart ---------- */
  var CART_KEY = "witcher.cart.v1";
  var cart = (function () {
    try { var raw = localStorage.getItem(CART_KEY); var v = raw ? JSON.parse(raw) : []; return Array.isArray(v) ? v : []; }
    catch (err) { return []; }
  })();

  function saveCart() { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (err) {} }

  function addToCart(id, size) {
    var hit = cart.filter(function (l) { return l.id === id && l.size === size; })[0];
    if (hit) hit.qty += 1; else cart.push({ id: id, size: size, qty: 1 });
    saveCart(); paintCart(); bumpCount();
  }

  function setQty(i, q) {
    if (q <= 0) cart.splice(i, 1); else cart[i].qty = q;
    saveCart(); paintCart();
  }

  function cartCount() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function subtotal() { return cart.reduce(function (n, l) { var p = byId(l.id); return n + (p ? p.price * l.qty : 0); }, 0); }

  function paintCart() {
    $("#cartCount").textContent = cartCount();
  }

  function openCart() { cartStep = "items"; renderCart(); show($("#drawer")); $("#cartBtn").setAttribute("aria-expanded", "true"); }
  function closeCart() { hide($("#drawer")); $("#cartBtn").setAttribute("aria-expanded", "false"); }

  function deliveryFor(city) {
    return /cairo|giza|قاهر|جيز/i.test(city || "") ? 60 : 90;
  }

  var cartStep = "items";

  function renderCart() {
    var body = $("#drawerBody"), foot = $("#drawerFoot");

    if (!cart.length) {
      body.innerHTML = '<p class="cart-empty">Nothing here yet. The road is long. Start with a medallion.</p>';
      foot.innerHTML = '<button class="btn" type="button" data-close="1">Back to the shop</button>';
      return;
    }

    body.innerHTML = cart.map(function (l, i) {
      var p = byId(l.id); if (!p) return "";
      return '<div class="line">' +
        phHTML(p.slot, p.glyph) +
        '<div><h4>' + p.name + '</h4><p class="meta">' + (l.size ? "Size " + l.size + " · " : "") + schoolName(p.school) + '</p>' +
          '<div class="qty"><button type="button" data-qty="-1" data-i="' + i + '" aria-label="One less">−</button>' +
          '<span>' + l.qty + '</span>' +
          '<button type="button" data-qty="1" data-i="' + i + '" aria-label="One more">+</button></div></div>' +
        '<div class="line-right"><span class="price">' + money(p.price * l.qty) + '<small>EGP</small></span>' +
          '<button class="rm" type="button" data-rm="' + i + '">Remove</button></div>' +
      '</div>';
    }).join("");
    hydratePhotos(body);

    var sub = subtotal();
    var totals =
      '<div class="totals">' +
        '<div class="row"><span>' + cartCount() + ' item' + (cartCount() === 1 ? "" : "s") + '</span><span>' + money(sub) + ' EGP</span></div>' +
        '<div class="row"><span>Delivery</span><span>60 EGP Cairo and Giza, 90 elsewhere</span></div>' +
        '<div class="row grand"><span>Total</span><span id="grandTotal">' + money(sub + (cartStep === "checkout" ? deliveryFor($("#f-city") ? $("#f-city").value : "") : 0)) + ' EGP</span></div>' +
      '</div>';

    if (cartStep === "items") {
      foot.innerHTML = totals + '<button class="btn" type="button" data-step="checkout">Continue to checkout</button>' +
        '<p class="order-note">Counted and weighed before it leaves. Cash on delivery, or send the order on WhatsApp.</p>';
      return;
    }

    foot.innerHTML = totals +
      '<form id="checkout" novalidate>' +
        '<div class="form-grid">' +
          '<div class="field"><label for="f-name">Name</label><input id="f-name" name="name" autocomplete="name" required></div>' +
          '<div class="field"><label for="f-phone">Phone</label><input id="f-phone" name="phone" inputmode="tel" autocomplete="tel" required></div>' +
        '</div>' +
        '<div class="field"><label for="f-city">City</label><input id="f-city" name="city" autocomplete="address-level2" required></div>' +
        '<div class="field"><label for="f-addr">Address</label><input id="f-addr" name="address" autocomplete="street-address" required></div>' +
        '<div class="field"><label for="f-note">Note (optional)</label><input id="f-note" name="note" placeholder="Phone model, gift wrap, anything"></div>' +
        '<p class="hint" id="formErr" hidden></p>' +
        '<button class="btn" type="button" id="codBtn">Cash on delivery</button>' +
        '<button class="btn ghost" type="button" id="waBtn">Order on WhatsApp</button>' +
        '<p class="order-note" id="orderNote">We call before anything ships. <button class="linkish" type="button" data-step="items">Back to the cart</button></p>' +
      '</form>';

    var cityEl = $("#f-city");
    cityEl.addEventListener("input", function () {
      $("#grandTotal").textContent = money(sub + deliveryFor(cityEl.value)) + " EGP";
    });
  }

  function readForm() {
    var f = $("#checkout"); if (!f) return null;
    var v = {
      name: f.name.value.trim(), phone: f.phone.value.trim(),
      city: f.city.value.trim(), address: f.address.value.trim(),
      note: f.note.value.trim()
    };
    var err = "";
    if (v.name.length < 2) err = "Name, please.";
    else if (v.phone.replace(/[^0-9]/g, "").length < 8) err = "A phone number we can call.";
    else if (v.city.length < 2) err = "Which city?";
    else if (v.address.length < 6) err = "An address with a street and a number.";
    var box = $("#formErr");
    if (err) { box.textContent = err; box.hidden = false; return null; }
    box.hidden = true;
    v.delivery = deliveryFor(v.city);
    v.sub = subtotal();
    v.total = v.sub + v.delivery;
    return v;
  }

  function orderText(v, method) {
    var lines = ["New order — " + CONFIG.storeName, ""];
    cart.forEach(function (l, i) {
      var p = byId(l.id); if (!p) return;
      lines.push((i + 1) + ". " + p.name + (l.size ? " (" + l.size + ")" : "") + " x" + l.qty + " — " + money(p.price * l.qty) + " EGP");
    });
    lines.push("");
    lines.push("Subtotal: " + money(v.sub) + " EGP");
    lines.push("Delivery: " + money(v.delivery) + " EGP");
    lines.push("Total: " + money(v.total) + " EGP");
    lines.push("");
    lines.push("Name: " + v.name);
    lines.push("Phone: " + v.phone);
    lines.push("City: " + v.city);
    lines.push("Address: " + v.address);
    if (v.note) lines.push("Note: " + v.note);
    lines.push("Payment: " + method);
    return lines.join("\n");
  }

  function finishOrder(v, method) {
    var ref = "WT-" + Date.now().toString(36).toUpperCase().slice(-6);
    cartStep = "items";
    cart = []; saveCart(); paintCart();
    $("#drawerBody").innerHTML =
      '<div class="cart-empty"><span class="badge-ok">Order placed</span>' +
      '<h3 style="font-family:var(--display);font-size:20px;margin:14px 0 6px">' + ref + '</h3>' +
      '<p>' + (method === "cash on delivery"
        ? "We call " + v.phone + " to confirm, then it leaves the workshop in two to five days."
        : "We open WhatsApp with the order written out. Send it and we confirm the same day.") + '</p>' +
      '<p style="color:var(--dimmer);font-size:12.5px">Total ' + money(v.total) + ' EGP including delivery to ' + v.city + '.</p></div>';
    $("#drawerFoot").innerHTML = '<button class="btn" type="button" data-close="1">Done</button>';
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-qty],[data-rm],[data-close],[data-step],#codBtn,#waBtn");
    if (!t) return;

    if (t.dataset.qty) {
      var i = Number(t.dataset.i);
      setQty(i, cart[i].qty + Number(t.dataset.qty));
      return;
    }
    if (t.dataset.rm) { setQty(Number(t.dataset.rm), 0); return; }
    if (t.dataset.step) { cartStep = t.dataset.step; renderCart(); return; }
    if (t.dataset.close) { closeCart(); document.getElementById("shop").scrollIntoView({ behavior: "smooth", block: "start" }); return; }

    if (t.id === "codBtn") {
      var v = readForm(); if (!v) return;
      finishOrder(v, "cash on delivery");
      return;
    }

    if (t.id === "waBtn") {
      var w = readForm(); if (!w) return;
      var text = orderText(w, "WhatsApp order");
      var num = String(CONFIG.whatsapp || "").replace(/[^0-9]/g, "");
      if (num) {
        window.open("https://wa.me/" + num + "?text=" + encodeURIComponent(text), "_blank", "noopener");
        finishOrder(w, "whatsapp");
      } else {
        $("#orderNote").hidden = true;
        var box = document.createElement("div");
        box.innerHTML = '<p class="hint" style="margin-top:10px">WhatsApp number not set yet. Paste this into WhatsApp, or set it once in <code>data.js</code> (CONFIG.whatsapp) and this button opens the chat directly.</p>' +
          '<textarea class="order-out" readonly aria-label="Order text"></textarea>';
        $("#checkout").appendChild(box);
        box.querySelector("textarea").value = text;
        box.querySelector("textarea").select();
      }
      return;
    }
  });

  /* ---------- motion ---------- */
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function embers() {
    if (reduce) return;
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var layer = document.createElement("div");
    layer.className = "embers";
    layer.setAttribute("aria-hidden", "true");
    var n = window.innerWidth < 760 ? 14 : 26;
    for (var i = 0; i < n; i++) {
      var e = document.createElement("span");
      e.className = "ember";
      e.style.left = (6 + Math.random() * 88) + "%";
      e.style.animationDuration = (7 + Math.random() * 9).toFixed(1) + "s";
      e.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
      e.style.setProperty("--dx", (Math.random() * 40 - 20).toFixed(0) + "px");
      e.style.opacity = (0.35 + Math.random() * 0.4).toFixed(2);
      e.style.width = e.style.height = (2 + Math.random() * 2).toFixed(1) + "px";
      layer.appendChild(e);
    }
    hero.appendChild(layer);
  }

  function reveals() {
    var items = $$(".card");
    if (reduce || !("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in-view"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    items.forEach(function (el, i) { el.style.animationDelay = ((i % 3) * 70) + "ms"; });
    items.forEach(function (el) { io.observe(el); });
  }

  function parallax() {
    if (reduce) return;
    var hero = document.querySelector(".hero-in");
    if (!hero) return;
    var ticking = false;
    window.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.pageYOffset || document.documentElement.scrollTop;
        var d = Math.min(y, 420);
        hero.style.transform = "translate3d(0," + (d * -0.18).toFixed(1) + "px,0)";
        hero.style.opacity = String(Math.max(0, 1 - d / 620));
        ticking = false;
      });
    }, { passive: true });
  }

  function bumpCount() {
    var c = $("#cartCount");
    if (!c || reduce) return;
    c.classList.remove("bump");
    void c.offsetWidth;
    c.classList.add("bump");
  }

  /* ---------- boot ---------- */
  function boot() {
    $("#heroCount").textContent = PRODUCTS.length + GIFT_SETS.length;
    if ($("#deliveryCopy") && CONFIG.delivery) $("#deliveryCopy").textContent = CONFIG.delivery;
    renderBest(); renderChips(); renderGrid(); renderGifts(); paintCart();
    embers(); reveals(); parallax();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
