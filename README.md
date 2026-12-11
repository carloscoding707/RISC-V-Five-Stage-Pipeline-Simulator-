# RISC-V Five-Stage Pipeline Simulator

An interactive educational web application that demonstrates how a simplified RISC-V processor executes instructions through a five-stage pipeline.

Developed by Carlos Sanchez.

## Features

- Five-stage pipeline visualization (IF, ID, EX, MEM, WB).
- RISC-V instruction execution: ADD, SUB, AND, OR, ADDI, LW, and SW.
- Register file and memory simulation.
- RAW hazard detection and data forwarding.
- One-cycle load-use stalls.
- Built-in sample programs for beginners.
- Interactive pipeline stage explanations.
- Execution reports and automated tests.

## Running the Application

1. Open the project folder in Visual Studio Code.
2. Open `index.html` using the Live Server extension.
3. The simulator will launch in your browser.

Run automated tests from the project directory using:

```powershell
npm.cmd test
```

## Project Files

The complete application, source code, tests, and documentation are located in the [`risc-v-pipeline-simulator`](./risc-v-pipeline-simulator/) folder.

See the [Full README](./risc-v-pipeline-simulator/README.md) for detailed instructions, architecture information, supported instructions, and development documentation.

See the [Project Specification](./risc-v-pipeline-simulator/spec.md) for the approved project requirements.
