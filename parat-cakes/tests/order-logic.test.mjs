import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Load the browser scripts the same way a page does.
const window = {};
const context = vm.createContext({ window });
for (const file of ["../site-config.js", "../order-logic.js"]) {
  vm.runInContext(readFileSync(new URL(file, import.meta.url), "utf8"), context);
}
const { SHOP, OrderLogic: logic } = window;
// Objects made inside the vm are copied before deep comparison.
const plain = (value) => JSON.parse(JSON.stringify(value));

const sample = {
  flavour: "rasmalai", kg: 1, layers: 2, toppings: ["gulab-pista"], name: "Aarohi", date: "2026-12-27",
};
const today = new Date(2026, 11, 25, 23, 59);

test("sample order costs 1,370 and the message is exact", () => {
  assert.equal(logic.price(SHOP, sample), 1370);
  assert.equal(logic.message(SHOP, sample), [
    "Namaste Parat Cakes! Mujhe ye cake order karna hai:", "",
    "Flavour: Rasmalai", "Size: 1 kg", "Layers: 2", "Topping: Gulab aur pista", "Cake par naam: Aarohi",
    "Delivery date: Sunday, 27 December 2026", "Total: ₹1,370 (Sample price)", "",
    "Please confirm kar dijiye. Dhanyavaad!",
  ].join("\n"));
});

test("empty topping and name, sample switch off, Indian number format", () => {
  const text = logic.message({ ...SHOP, samplePrices: false }, { ...sample, toppings: [], name: "  " });
  assert.match(text, /\nTopping: Koi nahi\nCake par naam: Nahi likhna\n/);
  assert.match(text, /\nTotal: ₹1,250\n/);
  assert.equal(logic.money(123456), "₹1,23,456");
});

test("0.5 kg prices for every flavour", () => {
  for (const f of SHOP.flavours) {
    assert.equal(logic.price(SHOP, { flavour: f.id, kg: 0.5, layers: 1, toppings: [] }), f.pricePerKg / 2);
  }
  assert.equal(logic.price(SHOP, { flavour: "butterscotch", kg: 0.5, layers: 2, toppings: ["fruit", "drip"] }), 800);
});

test("3 layers need at least 1 kg", () => {
  assert.equal(logic.layerAllowed(SHOP, 3, 0.5), false);
  assert.equal(logic.layerAllowed(SHOP, 3, 1), true);
  assert.equal(logic.fitLayers(SHOP, 3, 0.5), 2);
  assert.equal(logic.fitLayers(SHOP, 1, 0.5), 1);
});

test("only 2 toppings; a third is refused and a second tap removes", () => {
  const third = logic.toggleTopping(SHOP, ["fruit", "drip"], "choco-chips");
  assert.deepEqual(plain(third), { toppings: ["fruit", "drip"], refused: true });
  assert.deepEqual(plain(logic.toggleTopping(SHOP, ["fruit", "drip"], "fruit")), { toppings: ["drip"], refused: false });
});

test("first and last allowed dates", () => {
  assert.equal(logic.dateProblem(SHOP, "2026-12-25", today), "early");
  assert.equal(logic.dateProblem(SHOP, "2026-12-26", today), "");
  assert.equal(logic.dateProblem(SHOP, "2027-01-24", today), "");
  assert.equal(logic.dateProblem(SHOP, "2027-01-25", today), "late");
  assert.equal(logic.dateProblem(SHOP, "", today), "missing");
  assert.equal(logic.dateProblem(SHOP, "2027-02-30", today), "missing");
});

test("closed weekdays are refused and skipped", () => {
  const shop = { ...SHOP, closedWeekdays: [0] };
  assert.equal(logic.dateProblem(shop, "2026-12-27", today), "closed");
  assert.ok(logic.availableDates(shop, today, 7).every((d) => d.getDay() !== 0));
});

test("month and year change", () => {
  const dates = logic.availableDates(SHOP, new Date(2026, 11, 30, 23, 59), 7).map(logic.toInputValue);
  assert.deepEqual(plain(dates.slice(0, 2)), ["2026-12-31", "2027-01-01"]);
  assert.equal(logic.toInputValue(logic.availableDates(SHOP, new Date(2027, 0, 31), 1)[0]), "2027-02-01");
  assert.equal(logic.formatDate("2027-01-01"), "Friday, 1 January 2027");
});

test("empty, valid and wrong WhatsApp numbers", () => {
  const url = (whatsappNumber) => logic.whatsappUrl({ ...SHOP, whatsappNumber }, "Hi & bye");
  assert.equal(url(""), "https://wa.me/?text=Hi%20%26%20bye");
  assert.equal(url("919876543210"), "https://wa.me/919876543210?text=Hi%20%26%20bye");
  for (const wrong of ["9876543210", "+919876543210", "91 98765 43210", "91987654321", "abc"]) {
    assert.equal(url(wrong), null, wrong);
  }
});

test("names with &, #, emoji and Hindi letters survive the link", () => {
  for (const name of ["Ria & Om", "#1 Papa", "Meera 🎂", "आरोही"]) {
    const link = new URL(logic.whatsappUrl(SHOP, logic.message(SHOP, { ...sample, name })));
    assert.ok(link.searchParams.get("text").includes("Cake par naam: " + name + "\n"), name);
  }
});

test("names lose line breaks and extra spaces, and stop at 18 characters", () => {
  assert.equal(logic.cleanName(SHOP, "  Aarohi \n\n  Sharma "), "Aarohi Sharma");
  assert.equal(Array.from(logic.cleanName(SHOP, "🎂".repeat(30))).length, 18);
});
