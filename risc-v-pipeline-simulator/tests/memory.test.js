
import test from "node:test";
import assert from "node:assert/strict";
import { Memory } from "../src/memory.js";

test("New memory starts empty", () => {
  const memory = new Memory();

  assert.equal(memory.getAll().size, 0);
});

test("Uninitialized memory returns zero", () => {
  const memory = new Memory();

  assert.equal(memory.loadWord(0), 0);
  assert.equal(memory.loadWord(4), 0);
});

test("Stores and loads a word", () => {
  const memory = new Memory();

  memory.storeWord(0, 42);

  assert.equal(memory.loadWord(0), 42);
});

test("Stores words at separate addresses", () => {
  const memory = new Memory();

  memory.storeWord(0, 10);
  memory.storeWord(4, 20);
  memory.storeWord(8, 30);

  assert.equal(memory.loadWord(0), 10);
  assert.equal(memory.loadWord(4), 20);
  assert.equal(memory.loadWord(8), 30);
});

test("Rejects unaligned addresses", () => {
  const memory = new Memory();

  assert.throws(
    () => memory.loadWord(2),
    /word-aligned/
  );

  assert.throws(
    () => memory.storeWord(6, 100),
    /word-aligned/
  );
});

test("Rejects negative addresses", () => {
  const memory = new Memory();

  assert.throws(
    () => memory.loadWord(-4),
    /Invalid memory address/
  );
});

test("Reset clears stored memory", () => {
  const memory = new Memory();

  memory.storeWord(0, 42);
  memory.storeWord(4, 84);
  memory.reset();

  assert.equal(memory.loadWord(0), 0);
  assert.equal(memory.loadWord(4), 0);
  assert.equal(memory.getAll().size, 0);
});

test("Memory stores values as 32-bit integers", () => {
  const memory = new Memory();

  memory.storeWord(0, 4294967295);

  assert.equal(memory.loadWord(0), -1);
});
