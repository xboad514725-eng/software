/* Witcher storefront — vanilla JS, no dependencies, no build step. */
(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return n.toLocaleString("en-US"); };
  var byId = function (id) { return PRODUCTS.filter(function (p) { return p.id === id; })[0]; };
  var schoolName = function (id) { var s = SCHOOLS.filter(function (x) { return x.id === id; })[0]; return s ? s.name : ""; };

  /* ---------- photo slots ---------- */
  function phHTML(slot, note) {
    return '<div class="ph" data-slot="' + slot + '">' +
      '<div class="ph-label"><b>Photo slot</b>photos/' + slot + '.jpg<br>' + (note || "1:1 · 1200 px") + '</div>' +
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
      img.src = CONFIG.photoDir + ph.dataset.slot + ".jpg";
    });
  }

  /* ---------- cards ---------- */
  function cardHTML(p, rank) {
    var meta = p.sizes ? schoolName(p.school) + " · S–XXL" : schoolName(p.school);
    return '<article class="card">' +
      (rank ? '<span class="rank">' + rank + '</span>' : '') +
      '<button class="card-main" type="button" data-open="' + p.id + '" aria-label="' + p.name + ', ' + money(p.price) + ' EGP">' +
        phHTML(p.slot) +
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
  }

  function renderGifts() {
    $("#giftGrid").innerHTML = GIFT_SETS.map(function (set) {
      var items = set.items.map(byId).filter(Boolean);
      var sum = items.reduce(function (n, p) { return n + p.price; }, 0);
      var strip = '<div class="set-strip" style="grid-template-columns:repeat(' + items.length + ',1fr)">' + items.map(function (p) {
        return '<div class="ph" data-slot="' + p.slot + '"><div class="ph-label">' + p.slot + '</div></div>';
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
      phHTML(p.slot) +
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
    saveCart(); paintCart();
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
      body.innerHTML = '<p class="cart-empty">Nothing in the cart yet.<br>The medallions are where most people start.</p>';
      foot.innerHTML = '<button class="btn" type="button" data-close="1">Back to the shop</button>';
      return;
    }

    body.innerHTML = cart.map(function (l, i) {
      var p = byId(l.id); if (!p) return "";
      return '<div class="line">' +
        '<div class="ph" data-slot="' + p.slot + '"><div class="ph-label">' + p.slot + '</div></div>' +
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
        '<p class="order-note">Cash on delivery, or send the order on WhatsApp.</p>';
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
        '<p class="order-note" id="orderNote">We confirm every order by phone before it ships. <button class="linkish" type="button" data-step="items">Back to the cart</button></p>' +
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
        ? "Cash on delivery. We call " + v.phone + " to confirm, then it ships in 2-5 days."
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

  /* ---------- boot ---------- */
  function boot() {
    $("#heroCount").textContent = PRODUCTS.length + GIFT_SETS.length;
    if ($("#deliveryCopy") && CONFIG.delivery) $("#deliveryCopy").textContent = CONFIG.delivery;
    renderBest(); renderChips(); renderGrid(); renderGifts(); paintCart();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
