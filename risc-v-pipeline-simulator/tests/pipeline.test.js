
import test from "node:test";
import assert from "node:assert/strict";
import { PipelineSimulator } from "../src/pipeline.js";
import { parseProgram } from "../src/instruction.js";

function createSimulator(source) {
  return new PipelineSimulator(parseProgram(source));
}

function runToCompletion(simulator) {
  let safetyCounter = 0;

  while (!simulator.isComplete()) {
    simulator.stepCycle();
    safetyCounter++;

    if (safetyCounter > 100) {
      throw new Error("Pipeline did not finish within 100 cycles.");
    }
  }
}

test("Executes arithmetic instructions", () => {
  const simulator = createSimulator(`
    ADDI x1, x0, 10
    ADDI x2, x0, 20
    ADD x3, x1, x2
    SUB x4, x3, x1
  `);

  runToCompletion(simulator);

  assert.equal(simulator.registers.read("x1"), 10);
  assert.equal(simulator.registers.read("x2"), 20);
  assert.equal(simulator.registers.read("x3"), 30);
  assert.equal(simulator.registers.read("x4"), 20);
});

test("Forwards ALU results without inserting stalls", () => {
  const simulator = createSimulator(`
    ADDI x1, x0, 10
    ADDI x2, x1, 5
    ADD x3, x2, x1
  `);

  runToCompletion(simulator);

  assert.equal(simulator.registers.read("x1"), 10);
  assert.equal(simulator.registers.read("x2"), 15);
  assert.equal(simulator.registers.read("x3"), 25);
});

test("Executes load and store instructions", () => {
  const simulator = createSimulator(`
    ADDI x1, x0, 20
    ADDI x2, x0, 55
    SW x2, 0(x1)
    LW x3, 0(x1)
  `);

  runToCompletion(simulator);

  assert.equal(simulator.memory.loadWord(20), 55);
  assert.equal(simulator.registers.read("x3"), 55);
});

test("Inserts exactly one stall for a load-use hazard", () => {
  const simulator = createSimulator(`
    ADDI x1, x0, 0
    LW x2, 0(x1)
    ADD x3, x2, x2
  `);

  simulator.memory.storeWord(0, 42);

  let stallCount = 0;

  while (!simulator.isComplete()) {
    const state = simulator.stepCycle();

    if (state.stalled) {
      stallCount++;
    }
  }

  assert.equal(stallCount, 1);
  assert.equal(simulator.registers.read("x2"), 42);
  assert.equal(simulator.registers.read("x3"), 84);
});

test("Reset clears the pipeline, registers, and memory", () => {
  const simulator = createSimulator(`
    ADDI x1, x0, 25
  `);

  runToCompletion(simulator);

  simulator.memory.storeWord(0, 100);
  simulator.reset();

  assert.equal(simulator.cycle, 0);
  assert.equal(simulator.registers.read("x1"), 0);
  assert.equal(simulator.memory.loadWord(0), 0);
  assert.equal(simulator.isComplete(), false);
});
