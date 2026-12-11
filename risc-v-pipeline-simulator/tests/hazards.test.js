
import test from "node:test";
import assert from "node:assert/strict";
import { detectLoadUseHazard } from "../src/hazards.js";

test("Detects a load-use hazard when the next instruction uses the loaded register", () => {
  const load = {
    opcode: "LW",
    rd: "x5",
    rs1: "x1",
    rs2: null,
    immediate: 0
  };

  const add = {
    opcode: "ADD",
    rd: "x6",
    rs1: "x5",
    rs2: "x2",
    immediate: null
  };

  const hazard = detectLoadUseHazard(load, add);

  assert.equal(hazard.register, "x5");
});

test("Detects a dependency in the second source register", () => {
  const load = { opcode: "LW", rd: "x5" };
  const add = { opcode: "ADD", rs1: "x2", rs2: "x5" };

  assert.equal(
    detectLoadUseHazard(load, add).register,
    "x5"
  );
});

test("Detects a load-use hazard involving a store", () => {
  const load = { opcode: "LW", rd: "x5" };
  const store = { opcode: "SW", rs1: "x2", rs2: "x5" };

  assert.equal(
    detectLoadUseHazard(load, store).register,
    "x5"
  );
});

test("Does not detect a hazard when instructions use different registers", () => {
  const load = { opcode: "LW", rd: "x5" };
  const add = { opcode: "ADD", rs1: "x2", rs2: "x3" };

  assert.equal(detectLoadUseHazard(load, add), null);
});

test("Does not detect a hazard when the EX instruction is not a load", () => {
  const add = { opcode: "ADD", rd: "x5" };
  const nextAdd = { opcode: "ADD", rs1: "x5", rs2: "x2" };

  assert.equal(detectLoadUseHazard(add, nextAdd), null);
});

test("Does not detect a dependency on register x0", () => {
  const load = { opcode: "LW", rd: "x0" };
  const add = { opcode: "ADD", rs1: "x0", rs2: "x2" };

  assert.equal(detectLoadUseHazard(load, add), null);
});

test("Returns no hazard when either instruction is missing", () => {
  const load = { opcode: "LW", rd: "x5" };
  const add = { opcode: "ADD", rs1: "x5" };

  assert.equal(detectLoadUseHazard(null, add), null);
  assert.equal(detectLoadUseHazard(load, null), null);
});
