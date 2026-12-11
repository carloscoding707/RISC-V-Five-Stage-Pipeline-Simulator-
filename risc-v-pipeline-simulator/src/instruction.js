
const REGISTER_PATTERN = /^x(?:[0-9]|[12][0-9]|3[01])$/i;
const IMMEDIATE_PATTERN = /^-?\d+$/;

const R_TYPE_INSTRUCTIONS = ["ADD", "SUB", "AND", "OR"];

const SUPPORTED_INSTRUCTIONS = [
  ...R_TYPE_INSTRUCTIONS,
  "ADDI",
  "LW",
  "SW"
];

function parseRegister(value) {
  const register = value.trim().toLowerCase();

  if (!REGISTER_PATTERN.test(register)) {
    throw new Error(`Invalid register: ${value}`);
  }

  return register;
}

function parseImmediate(value) {
  const trimmed = value.trim();

  if (!IMMEDIATE_PATTERN.test(trimmed)) {
    throw new Error(`Invalid immediate value: ${value}`);
  }

  return Number(trimmed);
}

export function parseInstruction(source) {
  if (typeof source !== "string") {
    throw new Error("Instruction must be a string.");
  }

  // Remove comments and ignore blank lines.
  const line = source.split("#")[0].trim();

  if (line === "") {
    return null;
  }

  const firstSpace = line.search(/\s/);
  const opcode = (firstSpace === -1 ? line : line.slice(0, firstSpace))
    .toUpperCase();

  if (!SUPPORTED_INSTRUCTIONS.includes(opcode)) {
    throw new Error(`Unsupported instruction: ${opcode}`);
  }

  const operandText = firstSpace === -1 ? "" : line.slice(firstSpace).trim();
  const operands = operandText === ""
    ? []
    : operandText.split(",").map(value => value.trim());

  if (R_TYPE_INSTRUCTIONS.includes(opcode)) {
    if (operands.length !== 3) {
      throw new Error(`${opcode} requires three registers.`);
    }

    return {
      opcode,
      rd: parseRegister(operands[0]),
      rs1: parseRegister(operands[1]),
      rs2: parseRegister(operands[2]),
      immediate: null
    };
  }

  if (opcode === "ADDI") {
    if (operands.length !== 3) {
      throw new Error("ADDI requires two registers and an immediate.");
    }

    return {
      opcode,
      rd: parseRegister(operands[0]),
      rs1: parseRegister(operands[1]),
      rs2: null,
      immediate: parseImmediate(operands[2])
    };
  }

  if (opcode === "LW" || opcode === "SW") {
    if (operands.length !== 2) {
      throw new Error(`${opcode} requires a register and a memory address.`);
    }

    const memoryMatch = operands[1].match(/^(-?\d+)\s*\(\s*(x(?:[0-9]|[12][0-9]|3[01])?)\s*\)$/i);

    if (!memoryMatch) {
      throw new Error(`Invalid memory address: ${operands[1]}`);
    }

    const register = parseRegister(operands[0]);
    const baseRegister = parseRegister(memoryMatch[2]);
    const immediate = parseImmediate(memoryMatch[1]);

    if (opcode === "LW") {
      return {
        opcode,
        rd: register,
        rs1: baseRegister,
        rs2: null,
        immediate
      };
    }

    return {
      opcode,
      rd: null,
      rs1: baseRegister,
      rs2: register,
      immediate
    };
  }
}

export function parseProgram(source) {
  if (typeof source !== "string") {
    throw new Error("Program must be a string.");
  }

  return source.split(/\r?\n/).map((line, index) => {
    try {
      return parseInstruction(line);
    } catch (error) {
      throw new Error(`Line ${index + 1}: ${error.message}`);
    }
  }).filter(instruction => instruction !== null);
}
