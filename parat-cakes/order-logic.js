// Price, date and WhatsApp message calculations only. No screen code here.
(function (root) {
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
    "September", "October", "November", "December"];

  function byId(list, id) { return list.find(function (item) { return item.id === id; }); }

  function money(n) { return "₹" + n.toLocaleString("en-IN"); }

  // One line per charge, so the screen can show the breakup.
  function priceLines(shop, cake) {
    var flavour = byId(shop.flavours, cake.flavour);
    var layer = shop.layers.find(function (l) { return l.count === cake.layers; });
    return [
      { label: flavour.name + " " + money(flavour.pricePerKg) + " x " + cake.kg + " kg", amount: flavour.pricePerKg * cake.kg },
      { label: cake.layers + (cake.layers === 1 ? " layer" : " layers"), amount: layer.charge }
    ].concat(cake.toppings.map(function (id) {
      var t = byId(shop.toppings, id);
      return { label: t.name, amount: t.charge };
    }));
  }

  function price(shop, cake) {
    return priceLines(shop, cake).reduce(function (sum, line) { return sum + line.amount; }, 0);
  }

  function layerAllowed(shop, count, kg) {
    return shop.layers.some(function (l) { return l.count === count && kg >= l.minKg; });
  }

  // Keeps the chosen layers if the size allows it, else the most layers that fit.
  function fitLayers(shop, count, kg) {
    if (layerAllowed(shop, count, kg)) return count;
    return Math.max.apply(null, shop.layers.filter(function (l) {
      return l.count < count && kg >= l.minKg;
    }).map(function (l) { return l.count; }));
  }

  // Tapping a chosen topping removes it. A topping over the limit is refused.
  function toggleTopping(shop, chosen, id) {
    if (chosen.indexOf(id) > -1) {
      return { toppings: chosen.filter(function (t) { return t !== id; }), refused: false };
    }
    if (chosen.length >= shop.maxToppings) return { toppings: chosen.slice(), refused: true };
    return { toppings: chosen.concat(id), refused: false };
  }

  // Removes line breaks and extra spaces, and counts an emoji as one character.
  function cleanName(shop, text) {
    var tidy = String(text).replace(/\s+/g, " ").trim();
    return Array.from(tidy).slice(0, shop.maxNameLength).join("").trim();
  }

  // Calendar days in the customer's local time, never UTC.
  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function toInputValue(date) {
    function two(n) { return String(n).padStart(2, "0"); }
    return date.getFullYear() + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate());
  }

  function parseDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (!m) return null;
    var date = new Date(+m[1], +m[2] - 1, +m[3]);
    return toInputValue(date) === value ? date : null;
  }

  function formatDate(value) {
    var d = parseDate(value);
    return DAYS[d.getDay()] + ", " + d.getDate() + " " + MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  // Returns "" when the date is allowed, else "missing", "early", "late" or "closed".
  function dateProblem(shop, value, today) {
    var date = parseDate(value);
    if (!date) return "missing";
    if (value < toInputValue(addDays(today, shop.minNoticeDays))) return "early";
    if (value > toInputValue(addDays(today, shop.maxAdvanceDays))) return "late";
    if (shop.closedWeekdays.indexOf(date.getDay()) > -1) return "closed";
    return "";
  }

  function availableDates(shop, today, count) {
    var dates = [];
    for (var d = shop.minNoticeDays; d <= shop.maxAdvanceDays && dates.length < count; d++) {
      var date = addDays(today, d);
      if (shop.closedWeekdays.indexOf(date.getDay()) === -1) dates.push(date);
    }
    return dates;
  }

  function message(shop, order) {
    var toppings = order.toppings.map(function (id) { return byId(shop.toppings, id).name; }).join(", ");
    return [
      "Namaste " + shop.name + "! Mujhe ye cake order karna hai:",
      "",
      "Flavour: " + byId(shop.flavours, order.flavour).name,
      "Size: " + order.kg + " kg",
      "Layers: " + order.layers,
      "Topping: " + (toppings || "Koi nahi"),
      "Cake par naam: " + (cleanName(shop, order.name) || "Nahi likhna"),
      "Delivery date: " + formatDate(order.date),
      "Total: " + money(price(shop, order)) + (shop.samplePrices ? " (Sample price)" : ""),
      "",
      "Please confirm kar dijiye. Dhanyavaad!"
    ].join("\n");
  }

  // null means the number in site-config.js is written wrongly.
  function whatsappUrl(shop, text) {
    var number = String(shop.whatsappNumber).trim();
    if (number !== "" && !/^91\d{10}$/.test(number)) return null;
    return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
  }

  root.OrderLogic = {
    money: money, priceLines: priceLines, price: price, layerAllowed: layerAllowed, fitLayers: fitLayers,
    toggleTopping: toggleTopping, cleanName: cleanName, addDays: addDays, toInputValue: toInputValue,
    formatDate: formatDate, dateProblem: dateProblem, availableDates: availableDates,
    message: message, whatsappUrl: whatsappUrl
  };
})(typeof window !== "undefined" ? window : globalThis);
