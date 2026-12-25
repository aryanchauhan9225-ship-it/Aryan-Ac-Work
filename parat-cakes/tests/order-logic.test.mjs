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
const { SHOP, OrderLogic } = window;

test("default cake costs 1370", () => {
  assert.equal(OrderLogic.price(SHOP, SHOP.defaultCake), 1370);
});

test("half kg with no topping", () => {
  assert.equal(OrderLogic.price(SHOP, { flavour: "butterscotch", kg: 0.5, layers: 1, toppings: [] }), 400);
});

test("dates start tomorrow and cross the year end", () => {
  const dates = OrderLogic.availableDates(SHOP, new Date(2026, 11, 30, 23, 59), 7);
  assert.equal(dates.length, 7);
  assert.equal(OrderLogic.toInputValue(dates[0]), "2026-12-31");
  assert.equal(OrderLogic.toInputValue(dates[1]), "2027-01-01");
});

test("closed weekdays are skipped", () => {
  const shop = { ...SHOP, closedWeekdays: [0] };
  const dates = OrderLogic.availableDates(shop, new Date(2026, 11, 25), 7);
  assert.ok(dates.every((d) => d.getDay() !== 0));
});
