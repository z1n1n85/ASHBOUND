import test from "node:test";
import assert from "node:assert/strict";
import { requestHearts } from "../src/features/contracts/hearts.js";
import { fee } from "../src/features/contracts/payment.js";

test("Each floor has a single keeper requesting its boss heart", () => {
  for (let seed = 0; seed < 9; seed++) {
    const stops = [1,1,2,1,0].map((level, id) => ({ level, id }));
    requestHearts(stops, seed);
    for (const z of [0,1,2]) {
      const recipients = stops.filter(s => s.request?.heart === z);
      assert.equal(recipients.length, 1);
      const [s] = recipients;
      assert.equal(s.level, z);
      assert.equal(s.id, s.request.to);
      assert.equal(fee(s.request), 150);
      assert.ok(fee({...s.request, hp: 49}) < 0);
    }
  }
});
