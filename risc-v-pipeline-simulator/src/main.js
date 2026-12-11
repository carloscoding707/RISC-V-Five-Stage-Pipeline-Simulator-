
import { parseProgram } from "./instruction.js";
import { PipelineSimulator } from "./pipeline.js";
import { renderState } from "./ui.js";

let simulator = null;
let runInterval = null;

const programInput = document.getElementById("programInput");
const startButton = document.getElementById("startButton");
const nextButton = document.getElementById("nextButton");
const runButton = document.getElementById("runButton");
const pauseButton = document.getElementById("pauseButton");
const resetButton = document.getElementById("resetButton");
const statusMessage = document.getElementById("statusMessage");
const sampleProgramSelect = document.getElementById("sampleProgram");

function stopRunning() {
  if (runInterval !== null) {
    clearInterval(runInterval);
    runInterval = null;
  }
}

function updateControls() {
  const initialized = simulator !== null;
  const complete = initialized && simulator.isComplete();

  nextButton.disabled = !initialized || complete;
  runButton.disabled = !initialized || complete;
  pauseButton.disabled = runInterval === null;
}

function showState() {
  if (!simulator) {
    return;
  }

  renderState(simulator.getState());
  updateControls();
}

function startProgram() {
  stopRunning();

  try {
    const program = parseProgram(programInput.value);

    if (program.length === 0) {
      throw new Error("Please enter at least one valid instruction.");
    }

    simulator = new PipelineSimulator(program);

    showState();

    statusMessage.textContent =
      `Program loaded successfully. ${program.length} instructions ready.`;
  } catch (error) {
    statusMessage.textContent = `Error: ${error.message}`;
    statusMessage.style.color = "#b42318";
    updateControls();
    return;
  }

  statusMessage.style.color = "";
}

function nextCycle() {
  if (!simulator || simulator.isComplete()) {
    stopRunning();
    updateControls();
    return;
  }

  simulator.stepCycle();
  showState();

  if (simulator.isComplete()) {
    stopRunning();
    updateControls();
  }
}

function runProgram() {
  if (!simulator || simulator.isComplete() || runInterval !== null) {
    return;
  }

  nextCycle();

  if (simulator.isComplete()) {
    return;
  }

  runInterval = setInterval(() => {
    nextCycle();

    if (simulator.isComplete()) {
      stopRunning();
      updateControls();
    }
  }, 800);

  updateControls();
}

function pauseProgram() {
  stopRunning();
  updateControls();

  if (simulator) {
    statusMessage.textContent =
      `Execution paused at cycle ${simulator.cycle}.`;
  }
}

function resetProgram() {
  stopRunning();

  if (!simulator) {
    statusMessage.textContent =
      "No program is currently loaded. Select Start to begin.";
    updateControls();
    return;
  }

  simulator.reset();
  showState();

  statusMessage.textContent =
    "Simulator reset. Select Next Cycle or Run to begin again.";
}

// Beginner-friendly sample programs.
const samplePrograms = {
  arithmetic: `ADDI x1, x0, 10
ADDI x2, x0, 20
ADD x3, x1, x2`,

  logic: `ADDI x1, x0, 12
ADDI x2, x0, 10
SUB x3, x1, x2
AND x4, x1, x2
OR x5, x1, x2`,

  memory: `ADDI x1, x0, 42
SW x1, 0(x0)
LW x2, 0(x0)`,

  forwarding: `ADDI x1, x0, 10
ADDI x2, x0, 20
ADD x3, x1, x2
SUB x4, x3, x1`,

  loadUse: `ADDI x1, x0, 25
SW x1, 0(x0)
LW x2, 0(x0)
ADDI x3, x2, 5`
};

// Load the selected sample into the editor.
sampleProgramSelect.addEventListener("change", () => {
  const selectedProgram = sampleProgramSelect.value;

  if (!selectedProgram) {
    return;
  }

  programInput.value = samplePrograms[selectedProgram];

  statusMessage.textContent =
    "Sample program loaded. Select Start when you're ready to simulate.";

  statusMessage.style.color = "";

  // Reset the dropdown so the same sample can be selected again.
  sampleProgramSelect.value = "";
});

startButton.addEventListener("click", startProgram);
nextButton.addEventListener("click", nextCycle);
runButton.addEventListener("click", runProgram);
pauseButton.addEventListener("click", pauseProgram);
resetButton.addEventListener("click", resetProgram);

// Explanations for each pipeline stage.
const stageExplanations = {
  IF: {
    title: "IF — Instruction Fetch",
    description:
      "The processor retrieves the next instruction from the program using the program counter (PC). The PC then advances to the next instruction."
  },

  ID: {
    title: "ID — Instruction Decode",
    description:
      "The processor identifies the instruction and determines which registers it needs. It reads the required values from the register file."
  },

  EX: {
    title: "EX — Execute",
    description:
      "The ALU performs the required calculation or comparison. For memory instructions, it calculates the memory address. Forwarding can provide newer register values directly to this stage."
  },

  MEM: {
    title: "MEM — Memory Access",
    description:
      "Load instructions (LW) read data from memory, while store instructions (SW) write data to memory. Other instructions simply pass their results through this stage."
  },

  WB: {
    title: "WB — Write Back",
    description:
      "The processor writes the completed result back into its destination register. Register x0 always remains zero."
  }
};

let selectedStageName = null;

function selectPipelineStage(stageName) {
  // Clicking the selected stage again deselects it.
  if (selectedStageName === stageName) {
    selectedStageName = null;

    document.getElementById("stageDetailTitle").textContent =
      "Explore the Pipeline Stages";

    document.getElementById("stageDetailDescription").textContent =
      "Select any of the five stages above to learn what happens during that part of instruction execution.";

  } else {
    selectedStageName = stageName;

    const stage = stageExplanations[stageName];
    if (!stage) return;

    document.getElementById("stageDetailTitle").textContent = stage.title;
    document.getElementById("stageDetailDescription").textContent =
      stage.description;
  }

  // Update the visual selection.
  document.querySelectorAll(".stage[data-stage]").forEach(element => {
    const selected = element.dataset.stage === selectedStageName;

    element.classList.toggle("selected", selected);
    element.setAttribute("aria-pressed", selected);
  });
}

// Allow stages to be selected using mouse or keyboard.
document.querySelectorAll(".stage[data-stage]").forEach(element => {
  element.addEventListener("click", () => {
    selectPipelineStage(element.dataset.stage);
  });

  element.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      selectPipelineStage(element.dataset.stage);
    }
  });
});


// Initialize the interface before a program is loaded.
for (const stage of ["IF", "ID", "EX", "MEM", "WB"]) {
  document.getElementById(`stage${stage}`).textContent = "Empty";
}

document.getElementById("registerTable").replaceChildren();
document.getElementById("memoryTable").replaceChildren();

updateControls();
