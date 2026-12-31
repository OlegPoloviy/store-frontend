import assert from "node:assert/strict";
import { searchFields, searchProducts } from "../lib/productSearch.ts";

const items = [
  { id: 1, fields: searchFields("Desk", "ABC-12", "Oak", "Matching table available") },
  { id: 2, fields: searchFields("Dining table", "ABC-20", "Solid oak", "") },
  { id: 3, fields: searchFields("Stół", "", "Dąb", "") },
];
const results = query => searchProducts(items, query).map(item => item.id);
assert.deepEqual(results("  OAK  tab "), [2, 1]);
assert.deepEqual(results("table pine"), []);
assert.deepEqual(results("stol dab"), [3]);
assert.deepEqual(results("abc-12"), [1]);
assert.deepEqual(results("  "), []);
