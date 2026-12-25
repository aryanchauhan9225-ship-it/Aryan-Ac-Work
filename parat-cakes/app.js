// Connects the choices to the screen.
(function () {
  var shop = window.SHOP, logic = window.OrderLogic, art = window.CakeArt;
  var money = logic.money;

  function $(id) { return document.getElementById(id); }
  function all(selector) { return Array.from(document.querySelectorAll(selector)); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var limited = shop.layers.find(function (l) { return l.minKg > shop.sizes[0]; });
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  function fade(node, from) {
    if (!calm.matches) node.animate({ opacity: [from, 1] }, { duration: 160 });
  }
  // Changes text only when it is different, so a message does not blink on every tap.
  function say(node, text) {
    if (node.textContent === text) return;
    var first = node.textContent === "";
    node.textContent = text;
    if (text) fade(node, first ? 0 : .2);
  }

  var messages = {
    noDate: "Pehle delivery date chuniye",
    layerError: limited ? limited.count + " layers ke liye kam se kam " + limited.minKg + " kg chuniye" : "",
    success: "WhatsApp khul raha hai. Wahan Send dabaiye.",
    badNumber: "WhatsApp number sahi nahi hai. site-config.js check karein.",
    toppingLimit: shop.maxToppings + " topping chun li hain. Badalne ke liye ek hatayein."
  };

  // A photo box keeps its size while loading; a missing file becomes a drawn panel.
  function photo(item) {
    var box = el("figure", "photo");
    function missing() {
      box.innerHTML = art.lineCake();
      box.appendChild(el("figcaption", "", "Photo yahan aayegi"));
    }
    if (!item.file) { missing(); return box; }
    var img = el("img");
    img.alt = item.description;
    img.addEventListener("error", missing);
    img.src = item.file;
    box.appendChild(img);
    return box;
  }

  window.UI = { messages: messages, photo: photo };

  all("[data-shop]").forEach(function (node) { node.textContent = shop[node.dataset.shop]; });
  all("[data-sample]").forEach(function (node) {
    node.textContent = "Sample price";
    node.hidden = !shop.samplePrices;
  });

  if (!$("cake-stage")) return; // states.html stops here

  document.title = shop.name + " | " + shop.tagline;
  document.querySelector('meta[name="description"]').content = shop.tagline;

  var start = shop.defaultCake;
  var order = {
    flavour: start.flavour, kg: start.kg, layers: start.layers,
    toppings: start.toppings.slice(), name: start.name, date: ""
  };

  function toppingNames() {
    return order.toppings.map(function (id) {
      return shop.toppings.find(function (t) { return t.id === id; }).name;
    }).join(", ") || "Koi nahi";
  }

  function fitName() {
    var text = document.querySelector(".plaque-text");
    text.style.fontSize = "";
    var width = text.getComputedTextLength();
    if (width > 216) text.style.fontSize = (26 * 216 / width).toFixed(1) + "px";
  }

  function drawCake() {
    var flavour = shop.flavours.find(function (f) { return f.id === order.flavour; });
    var name = logic.cleanName(shop, order.name);
    art.show($("cake-stage"), {
      sponge: flavour.sponge, cream: flavour.cream, layers: order.layers, toppings: order.toppings,
      width: shop.sizes.indexOf(order.kg) / Math.max(1, shop.sizes.length - 1),
      label: flavour.name + " cake, " + order.kg + " kg, " + order.layers + " layers, topping: " + toppingNames() +
        (name ? ", naam: " + name : "")
    });
    var text = document.querySelector(".plaque-text");
    text.textContent = name || "Aapka naam";
    text.classList.toggle("empty", !name);
    fitName();
  }

  function rows(list, pairs) {
    list.textContent = "";
    pairs.forEach(function (pair) {
      list.appendChild(el("dt", "", pair[0]));
      list.appendChild(el("dd", "", String(pair[1])));
    });
  }

  function status(text) { all(".status").forEach(function (node) { say(node, text); }); }

  // Redraws everything from the current order, so cake and summary always match.
  function update() {
    all("#flavour input").forEach(function (i) { i.checked = i.value === order.flavour; });
    all("#size input").forEach(function (i) { i.checked = +i.value === order.kg; });
    all("#layers input").forEach(function (i) {
      i.disabled = !logic.layerAllowed(shop, +i.value, order.kg);
      i.checked = +i.value === order.layers;
    });
    all("#toppings input").forEach(function (i) { i.checked = order.toppings.indexOf(i.value) > -1; });
    var blocked = shop.layers.find(function (l) { return order.kg < l.minKg; });
    say($("layer-hint"), blocked ? blocked.count + " layers ke liye kam se kam " + blocked.minKg + " kg chuniye" : "");

    drawCake();
    rows($("order-list"), [
      ["Flavour", shop.flavours.find(function (f) { return f.id === order.flavour; }).name],
      ["Size", order.kg + " kg"], ["Layers", order.layers], ["Toppings", toppingNames()],
      ["Cake par naam", logic.cleanName(shop, order.name) || "Nahi likhna"],
      ["Delivery date", order.date ? logic.formatDate(order.date) : messages.noDate]
    ]);
    rows($("price-list"), logic.priceLines(shop, order).map(function (line) { return [line.label, money(line.amount)]; }));
    var total = money(logic.price(shop, order));
    all("[data-total]").forEach(function (node) {
      if (node.textContent && node.textContent !== total) fade(node, .2);
      node.textContent = total;
    });
    status("");
  }

  function choice(group, type, name, value, title, detail, picture) {
    var label = el("label", "choice");
    var input = el("input");
    input.type = type; input.name = name; input.value = value;
    label.appendChild(input);
    if (picture) label.insertAdjacentHTML("beforeend", picture);
    var words = el("span", "words");
    words.appendChild(el("strong", "", title));
    if (detail) words.appendChild(el("small", "", detail));
    label.appendChild(words);
    $(group).appendChild(label);
  }

  shop.flavours.forEach(function (f) {
    choice("flavour", "radio", "flavour", f.id, f.name, money(f.pricePerKg) + " / kg", art.slice(f.sponge, f.cream));
  });
  shop.sizes.forEach(function (kg) { choice("size", "radio", "size", kg, kg + " kg"); });
  shop.layers.forEach(function (l) {
    choice("layers", "radio", "layers", l.count, l.count + (l.count === 1 ? " layer" : " layers"), "+" + money(l.charge));
  });
  shop.toppings.forEach(function (t) {
    choice("toppings", "checkbox", "toppings", t.id, t.name, "+" + money(t.charge));
  });
  $("topping-note").textContent = shop.maxToppings + " tak chun sakte hain";

  $("flavour").addEventListener("change", function (e) { order.flavour = e.target.value; update(); });
  $("size").addEventListener("change", function (e) {
    order.kg = +e.target.value;
    var layers = logic.fitLayers(shop, order.layers, order.kg);
    say($("layer-change"), layers === order.layers ? "" :
      order.kg + " kg mein " + layers + " layers tak hi ban sakti hain, isliye " + layers + " kar diya.");
    order.layers = layers;
    update();
  });
  $("layers").addEventListener("change", function (e) {
    order.layers = +e.target.value;
    say($("layer-change"), "");
    update();
  });
  $("toppings").addEventListener("change", function (e) {
    var result = logic.toggleTopping(shop, order.toppings, e.target.value);
    order.toppings = result.toppings;
    update();
    say($("topping-hint"), result.refused ? messages.toppingLimit : "");
  });

  var nameInput = $("cake-name"), counter = $("name-count");
  // Tidy the box itself, but never while a phone keyboard is still composing a word.
  function readName(event) {
    if (!(event && event.isComposing)) {
      var tidy = Array.from(nameInput.value.replace(/\s+/g, " ").replace(/^ /, "")).slice(0, shop.maxNameLength).join("");
      if (tidy !== nameInput.value) nameInput.value = tidy;
    }
    order.name = nameInput.value;
    counter.textContent = Array.from(logic.cleanName(shop, order.name)).length + " / " + shop.maxNameLength;
    update();
  }
  nameInput.addEventListener("input", readName);
  nameInput.addEventListener("compositionend", function () { readName(); });
  // Phone keyboard: hide the bottom bar and keep the field just below the cake.
  nameInput.addEventListener("focus", function () {
    document.body.classList.add("typing");
    setTimeout(function () { nameInput.closest("section").scrollIntoView({ block: "start" }); }, 300);
  });
  nameInput.addEventListener("blur", function () {
    document.body.classList.remove("typing");
    readName();
  });

  var other = $("other-date"), dateHint = $("date-hint");

  function dateReason(problem) {
    var today = new Date();
    if (problem === "early") return "Itni jaldi nahi ho payega. " +
      logic.formatDate(logic.toInputValue(logic.addDays(today, shop.minNoticeDays))) + " ya baad ki date chuniye.";
    if (problem === "late") return shop.maxAdvanceDays + " din se aage ka order nahi le sakte. Pehle ki date chuniye.";
    if (problem === "closed") return "Us din bakery band rehti hai. Koi aur din chuniye.";
    return messages.noDate;
  }

  // Date buttons are rebuilt from today, so an old open page stays correct.
  function buildDates() {
    var today = new Date();
    $("dates").textContent = "";
    logic.availableDates(shop, today, 7).forEach(function (d) {
      var words = logic.formatDate(logic.toInputValue(d)).split(/,? /); // Sunday, 27, December, 2026
      choice("dates", "radio", "date", logic.toInputValue(d), words[0].slice(0, 3), words[1] + " " + words[2].slice(0, 3));
    });
    choice("dates", "radio", "date", "other", "Doosri date");
    other.min = logic.toInputValue(logic.addDays(today, shop.minNoticeDays));
    other.max = logic.toInputValue(logic.addDays(today, shop.maxAdvanceDays));
    var buttons = all("#dates input");
    var match = buttons.find(function (i) { return i.value === order.date; });
    if (order.date && !match) { match = buttons[buttons.length - 1]; other.value = order.date; }
    if (match) match.checked = true;
  }

  function setDate(value) {
    var problem = value ? logic.dateProblem(shop, value, new Date()) : "";
    order.date = problem ? "" : value;
    if (problem) other.value = "";
    update();
    say(dateHint, problem ? dateReason(problem) : "");
  }

  $("dates").addEventListener("change", function (e) {
    setDate(e.target.value === "other" ? other.value : e.target.value);
  });
  $("dates").addEventListener("click", function (e) {
    if (e.target.value !== "other") return;
    // Older phones have no showPicker; the date box is still there to tap.
    try { other.showPicker(); } catch (error) { other.focus(); }
  });
  // While a year is being typed the value looks like 0002, so wait for a full year.
  other.addEventListener("change", function () {
    if (!other.value || other.value >= "1000") setDate(other.value);
  });

  function sendOrder() {
    var problem = logic.dateProblem(shop, order.date, new Date());
    if (problem) {
      order.date = "";
      other.value = "";
      buildDates();
      update();
      say(dateHint, dateReason(problem));
      $("date-section").scrollIntoView({ block: "start" });
      document.querySelector("#dates input").focus({ preventScroll: true });
      return;
    }
    readName();
    var url = logic.whatsappUrl(shop, logic.message(shop, order));
    if (!url) { status(messages.badNumber); return; }
    status(messages.success);
    window.open(url, "_blank", "noopener");
  }
  all("button.order").forEach(function (button) { button.addEventListener("click", sendOrder); });

  // The footer leaves room for the bar's real height, including a message in it.
  var bar = document.querySelector(".bar");
  new ResizeObserver(function () {
    document.documentElement.style.setProperty("--bar-now", bar.offsetHeight + "px");
  }).observe(bar);

  buildDates();
  nameInput.value = order.name;
  readName();
  document.fonts.ready.then(fitName);
  document.fonts.addEventListener("loadingdone", fitName);
  shop.photos.forEach(function (item) { $("photos").appendChild(photo(item)); });
})();
