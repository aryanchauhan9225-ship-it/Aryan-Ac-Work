// Price and date calculations only. No screen code here.
(function (root) {
  function price(shop, cake) {
    var flavour = shop.flavours.find(function (f) { return f.id === cake.flavour; });
    var layer = shop.layers.find(function (l) { return l.count === cake.layers; });
    var toppings = cake.toppings.reduce(function (sum, id) {
      return sum + shop.toppings.find(function (t) { return t.id === id; }).charge;
    }, 0);
    return flavour.pricePerKg * cake.kg + layer.charge + toppings;
  }

  // Calendar days in the customer's local time, never UTC.
  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function toInputValue(date) {
    function two(n) { return String(n).padStart(2, "0"); }
    return date.getFullYear() + "-" + two(date.getMonth() + 1) + "-" + two(date.getDate());
  }

  function availableDates(shop, today, count) {
    var dates = [];
    for (var d = shop.minNoticeDays; d <= shop.maxAdvanceDays && dates.length < count; d++) {
      var date = addDays(today, d);
      if (shop.closedWeekdays.indexOf(date.getDay()) === -1) dates.push(date);
    }
    return dates;
  }

  root.OrderLogic = { price: price, addDays: addDays, toInputValue: toInputValue, availableDates: availableDates };
})(typeof window !== "undefined" ? window : globalThis);
