
import test from "node:test";
import assert from "node:assert/strict";
import {
  parseInstruction,
  parseProgram
} from "../src/instruction.js";

test("Parses an ADD instruction", () => {
  assert.deepEqual(parseInstruction("ADD x1, x2, x3"), {
    opcode: "ADD",
    rd: "x1",
    rs1: "x2",
    rs2: "x3",
    immediate: null
  });
});

test("Parses supported R-type instructions", () => {
  for (const opcode of ["SUB", "AND", "OR"]) {
    assert.equal(
      parseInstruction(`${opcode} x1, x2, x3`).opcode,
      opcode
    );
  }
});

test("Parses an ADDI instruction", () => {
  assert.deepEqual(parseInstruction("ADDI x4, x1, 10"), {
    opcode: "ADDI",
    rd: "x4",
    rs1: "x1",
    rs2: null,
    immediate: 10
  });
});

test("Parses an LW instruction", () => {
  assert.deepEqual(parseInstruction("LW x5, 0(x2)"), {
    opcode: "LW",
    rd: "x5",
    rs1: "x2",
    rs2: null,
    immediate: 0
  });
});

test("Parses an SW instruction", () => {
  assert.deepEqual(parseInstruction("SW x5, 4(x2)"), {
    opcode: "SW",
    rd: null,
    rs1: "x2",
    rs2: "x5",
    immediate: 4
  });
});

test("Ignores blank lines and comments", () => {
  assert.equal(parseInstruction(""), null);
  assert.equal(parseInstruction("# This is a comment"), null);
  assert.deepEqual(parseInstruction("ADD x1, x2, x3 # comment"), parseInstruction("ADD x1, x2, x3"));
});

test("Rejects unsupported instructions", () => {
  assert.throws(
    () => parseInstruction("MUL x1, x2, x3"),
    /Unsupported instruction/
  );
});

test("Rejects invalid registers", () => {
  assert.throws(
    () => parseInstruction("ADD x32, x2, x3"),
    /Invalid register/
  );
});

test("Rejects invalid instruction syntax", () => {
  assert.throws(
    () => parseInstruction("ADD x1, x2"),
    /requires three registers/
  );

  assert.throws(
    () => parseInstruction("ADDI x1, x2, abc"),
    /Invalid immediate/
  );
});

test("Parses a multi-line program", () => {
  const program = parseProgram(`
    ADD x1, x2, x3
    ADDI x4, x1, 10
    LW x5, 0(x2)
  `);

  assert.equal(program.length, 3);
  assert.equal(program[0].opcode, "ADD");
  assert.equal(program[1].opcode, "ADDI");
  assert.equal(program[2].opcode, "LW");
});

test("Reports the line number of an invalid instruction", () => {
  assert.throws(
    () => parseProgram("ADD x1, x2, x3\nMUL x4, x5, x6"),
    /Line 2: Unsupported instruction/
  );
});
