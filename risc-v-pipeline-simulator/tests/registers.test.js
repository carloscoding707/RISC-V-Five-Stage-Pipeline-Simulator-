
import test from "node:test";
import assert from "node:assert/strict";
import { RegisterFile } from "../src/registers.js";

test("Creates 32 registers initialized to zero", () => {
  const registers = new RegisterFile();

  assert.equal(registers.getAll().length, 32);
  assert.equal(registers.read("x1"), 0);
});

test("Writes and reads register values", () => {
  const registers = new RegisterFile();

  registers.write("x5", 42);

  assert.equal(registers.read("x5"), 42);
});

test("Register x0 always remains zero", () => {
  const registers = new RegisterFile();

  registers.write("x0", 100);

  assert.equal(registers.read("x0"), 0);
});

test("Rejects invalid register names", () => {
  const registers = new RegisterFile();

  assert.throws(() => registers.read("x32"));
});

test("Reset clears all registers", () => {
  const registers = new RegisterFile();

  registers.write("x5", 42);
  registers.reset();

  assert.equal(registers.read("x5"), 0);
});
