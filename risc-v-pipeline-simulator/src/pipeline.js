
import { RegisterFile } from "./registers.js";
import { Memory } from "./memory.js";
import { detectLoadUseHazard } from "./hazards.js";

export class PipelineSimulator {
  constructor(program, options = {}) {
    this.program = program;
    this.registers = new RegisterFile();
    this.memory = new Memory();
    this.forwardingEnabled = options.forwardingEnabled ?? true;

    this.reset();
  }

  reset() {
    this.pc = 0;
    this.cycle = 0;
    this.stalled = false;
    this.lastHazard = null;

    // Track events and statistics for the run report.
    this.events = [];
    this.completedInstructions = 0;
    this.stallCount = 0;
    this.forwardingCount = 0;
    this.loadCount = 0;
    this.storeCount = 0;

    this.stages = {
      IF: null,
      ID: null,
      EX: null,
      MEM: null,
      WB: null
    };

    this.registers.reset();
    this.memory.reset();
  }

  formatInstruction(instruction) {
    const { opcode, rd, rs1, rs2, immediate } = instruction;

    switch (opcode) {
      case "ADD":
      case "SUB":
      case "AND":
      case "OR":
        return `${opcode} ${rd}, ${rs1}, ${rs2}`;

      case "ADDI":
        return `${opcode} ${rd}, ${rs1}, ${immediate}`;

      case "LW":
        return `${opcode} ${rd}, ${immediate}(${rs1})`;

      case "SW":
        return `${opcode} ${rs2}, ${immediate}(${rs1})`;

      default:
        return opcode;
    }
  }

  recordEvent(type, message, details = {}) {
    this.events.push({
      cycle: this.cycle + 1,
      type,
      message,
      ...details
    });
  }

  fetchStage() {
    if (this.pc >= this.program.length) {
      return null;
    }

    const entry = {
      instruction: this.program[this.pc],
      pc: this.pc
    };

    this.pc++;
    return entry;
  }

  decodeStage(entry) {
    if (!entry) {
      return null;
    }

    const instruction = entry.instruction;

    return {
      ...entry,
      operandA: instruction.rs1
        ? this.registers.read(instruction.rs1)
        : null,
      operandB: instruction.rs2
        ? this.registers.read(instruction.rs2)
        : null
    };
  }

  getForwardingSource(register, olderMEM, olderWB) {
    if (
      !register ||
      register.toLowerCase() === "x0" ||
      !this.forwardingEnabled
    ) {
      return null;
    }

    // Check for an available ALU result in MEM.
    if (
      olderMEM &&
      olderMEM.instruction.rd?.toLowerCase() === register.toLowerCase() &&
      olderMEM.instruction.opcode !== "LW" &&
      olderMEM.instruction.opcode !== "SW"
    ) {
      return "MEM";
    }

    // Check for a completed result in WB.
    if (
      olderWB &&
      olderWB.instruction.rd?.toLowerCase() === register.toLowerCase() &&
      olderWB.instruction.opcode !== "SW"
    ) {
      return "WB";
    }

    return null;
  }

  forwardValue(register, originalValue, olderMEM, olderWB) {
    const source = this.getForwardingSource(
      register,
      olderMEM,
      olderWB
    );

    if (source === "MEM") {
      return olderMEM.aluResult;
    }

    if (source === "WB") {
      return olderWB.result;
    }

    return originalValue;
  }

  executeStage(entry, olderMEM, olderWB) {
    if (!entry) {
      return null;
    }

    const instruction = entry.instruction;

    const a = this.forwardValue(
      instruction.rs1,
      entry.operandA,
      olderMEM,
      olderWB
    );

    const b = this.forwardValue(
      instruction.rs2,
      entry.operandB,
      olderMEM,
      olderWB
    );

    // Record forwarding events for the report.
    for (const register of [instruction.rs1, instruction.rs2]) {
      const source = this.getForwardingSource(
        register,
        olderMEM,
        olderWB
      );

      if (source) {
        this.forwardingCount++;

        this.recordEvent(
          "forwarding",
          `Value for ${register} forwarded from ${source} to EX.`,
          {
            instruction: this.formatInstruction(instruction),
            register,
            source
          }
        );
      }
    }

    let aluResult = null;
    let storeValue = b;

    switch (instruction.opcode) {
      case "ADD":
        aluResult = (a + b) | 0;
        break;

      case "SUB":
        aluResult = (a - b) | 0;
        break;

      case "AND":
        aluResult = a & b;
        break;

      case "OR":
        aluResult = a | b;
        break;

      case "ADDI":
        aluResult = (a + instruction.immediate) | 0;
        break;

      case "LW":
      case "SW":
        aluResult = (a + instruction.immediate) | 0;
        break;

      default:
        throw new Error(
          `Unsupported instruction in EX stage: ${instruction.opcode}`
        );
    }

    return {
      ...entry,
      aluResult,
      storeValue
    };
  }

  memoryStage(entry) {
    if (!entry) {
      return null;
    }

    const instruction = entry.instruction;
    let result = entry.aluResult;

    if (instruction.opcode === "LW") {
      result = this.memory.loadWord(entry.aluResult);
      this.loadCount++;

      this.recordEvent(
        "memory-read",
        `Loaded value ${result} from memory address ${entry.aluResult}.`,
        {
          instruction: this.formatInstruction(instruction),
          address: entry.aluResult,
          value: result
        }
      );
    } else if (instruction.opcode === "SW") {
      this.memory.storeWord(entry.aluResult, entry.storeValue);
      result = null;
      this.storeCount++;

      this.recordEvent(
        "memory-write",
        `Stored value ${entry.storeValue} at memory address ${entry.aluResult}.`,
        {
          instruction: this.formatInstruction(instruction),
          address: entry.aluResult,
          value: entry.storeValue
        }
      );
    }

    return {
      ...entry,
      result
    };
  }

  writeBackStage(entry) {
    if (!entry) {
      return;
    }

    const instruction = entry.instruction;

    if (instruction.rd && instruction.opcode !== "SW") {
      this.registers.write(instruction.rd, entry.result);
    }

    this.completedInstructions++;
  }

  stepCycle() {
    if (this.isComplete()) {
      return this.getState();
    }

    const current = this.stages;

    // Check whether EX contains a load needed by ID.
    const hazard = detectLoadUseHazard(
      current.EX?.instruction,
      current.ID?.instruction
    );

    // Complete the oldest instructions first.
    this.writeBackStage(current.WB);

    const nextWB = this.memoryStage(current.MEM);

    const nextMEM = this.executeStage(
      current.EX,
      current.MEM,
      current.WB
    );

    if (hazard) {
      // Freeze IF and ID, and insert a bubble into EX.
      this.stages = {
        IF: current.IF,
        ID: current.ID,
        EX: null,
        MEM: nextMEM,
        WB: nextWB
      };

      this.stalled = true;
      this.lastHazard = hazard;
      this.stallCount++;

      this.recordEvent(
        "load-use-hazard",
        `Load-use hazard: ${hazard.message}`,
        {
          register: hazard.register,
          instruction: this.formatInstruction(current.ID.instruction)
        }
      );
    } else {
      this.stages = {
        IF: this.fetchStage(),
        ID: current.IF,
        EX: this.decodeStage(current.ID),
        MEM: nextMEM,
        WB: nextWB
      };

      this.stalled = false;
      this.lastHazard = null;
    }

    this.cycle++;
    return this.getState();
  }

  isComplete() {
    return (
      this.pc >= this.program.length &&
      Object.values(this.stages).every(stage => stage === null)
    );
  }

  getState() {
    return {
      cycle: this.cycle,
      pc: this.pc,
      stages: { ...this.stages },
      stalled: this.stalled,
      hazard: this.lastHazard,
      complete: this.isComplete(),
      registers: this.registers.getAll(),
      memory: this.memory.getAll(),

      // Report information.
      stats: {
        completedInstructions: this.completedInstructions,
        stalls: this.stallCount,
        forwardingEvents: this.forwardingCount,
        loads: this.loadCount,
        stores: this.storeCount,
        cycles: this.cycle
      },

      events: [...this.events]
    };
  }
}
