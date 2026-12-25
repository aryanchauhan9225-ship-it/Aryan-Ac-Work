// Connects the shop details and the default cake to the screen.
(function () {
  var shop = window.SHOP, logic = window.OrderLogic, art = window.CakeArt;
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function money(n) { return "Rs " + n.toLocaleString("en-IN"); }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  var limited = shop.layers.find(function (l) { return l.minKg > shop.sizes[0]; });
  var messages = {
    noDate: "Pehle delivery date chuniye",
    layerError: limited ? limited.count + " layers ke liye kam se kam " + limited.minKg + " kg chuniye" : "",
    success: "WhatsApp khul raha hai. Wahan Send dabaiye."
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

  document.querySelectorAll("[data-shop]").forEach(function (node) {
    node.textContent = shop[node.dataset.shop];
  });
  document.querySelectorAll("[data-sample]").forEach(function (node) {
    node.textContent = "Sample price";
    node.hidden = !shop.samplePrices;
  });

  if (!document.getElementById("cake-stage")) return; // states.html stops here

  document.title = shop.name + " | " + shop.tagline;
  document.querySelector('meta[name="description"]').content = shop.tagline;

  var cake = shop.defaultCake;
  var flavour = shop.flavours.find(function (f) { return f.id === cake.flavour; });
  var toppingNames = cake.toppings.map(function (id) {
    return shop.toppings.find(function (t) { return t.id === id; }).name;
  }).join(", ") || "Koi nahi";

  document.getElementById("cake-stage").innerHTML = art.cake({
    sponge: flavour.sponge, cream: flavour.cream, layers: cake.layers, toppings: cake.toppings,
    name: cake.name || "Aapka naam",
    label: flavour.name + " cake, " + cake.kg + " kg, " + cake.layers + " layers, " + toppingNames
  });

  function choice(group, type, value, checked, title, detail, picture) {
    var label = el("label", "choice");
    var input = el("input");
    input.type = type; input.name = group; input.value = value; input.checked = checked;
    label.appendChild(input);
    if (picture) label.insertAdjacentHTML("beforeend", picture);
    var words = el("span", "words");
    words.appendChild(el("strong", "", title));
    if (detail) words.appendChild(el("small", "", detail));
    label.appendChild(words);
    document.getElementById(group).appendChild(label);
  }

  shop.flavours.forEach(function (f) {
    choice("flavour", "radio", f.id, f.id === cake.flavour, f.name, money(f.pricePerKg) + " / kg", art.slice(f.sponge, f.cream));
  });
  shop.sizes.forEach(function (kg) { choice("size", "radio", kg, kg === cake.kg, kg + " kg"); });
  shop.layers.forEach(function (l) {
    choice("layers", "radio", l.count, l.count === cake.layers, l.count + (l.count === 1 ? " layer" : " layers"), "+" + money(l.charge));
  });
  shop.toppings.forEach(function (t) {
    choice("toppings", "checkbox", t.id, cake.toppings.indexOf(t.id) > -1, t.name, "+" + money(t.charge));
  });

  document.getElementById("topping-note").textContent = shop.maxToppings + " tak chun sakte hain";
  var boxes = Array.from(document.querySelectorAll("#toppings input"));
  function limitToppings() {
    var full = boxes.filter(function (b) { return b.checked; }).length >= shop.maxToppings;
    boxes.forEach(function (b) { b.disabled = full && !b.checked; });
  }
  document.getElementById("toppings").addEventListener("change", limitToppings);
  limitToppings();

  var nameInput = document.getElementById("cake-name"), counter = document.getElementById("name-count");
  nameInput.maxLength = shop.maxNameLength;
  function count() { counter.textContent = nameInput.value.length + " / " + shop.maxNameLength; }
  nameInput.addEventListener("input", count);
  count();
  // Phone keyboard: hide the bottom bar and keep the field just below the cake.
  nameInput.addEventListener("focus", function () {
    document.body.classList.add("typing");
    setTimeout(function () { nameInput.closest("section").scrollIntoView({ block: "start" }); }, 300);
  });
  nameInput.addEventListener("blur", function () { document.body.classList.remove("typing"); });

  var today = new Date();
  logic.availableDates(shop, today, 7).forEach(function (d) {
    choice("dates", "radio", logic.toInputValue(d), false, DAYS[d.getDay()], d.getDate() + " " + MONTHS[d.getMonth()]);
  });
  choice("dates", "radio", "other", false, "Doosri date");
  var other = document.getElementById("other-date");
  other.min = logic.toInputValue(logic.addDays(today, shop.minNoticeDays));
  other.max = logic.toInputValue(logic.addDays(today, shop.maxAdvanceDays));

  [["Flavour", flavour.name], ["Size", cake.kg + " kg"], ["Layers", cake.layers], ["Toppings", toppingNames],
    ["Cake par naam", cake.name || "Nahi likhna"], ["Delivery date", messages.noDate]].forEach(function (row) {
    var list = document.getElementById("order-list");
    list.appendChild(el("dt", "", row[0]));
    list.appendChild(el("dd", "", String(row[1])));
  });

  var total = money(logic.price(shop, cake));
  document.querySelectorAll("[data-total]").forEach(function (node) { node.textContent = total; });

  shop.photos.forEach(function (item) { document.getElementById("photos").appendChild(photo(item)); });
})();
