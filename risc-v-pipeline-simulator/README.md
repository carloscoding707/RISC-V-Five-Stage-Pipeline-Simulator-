# RISC-V Five-Stage Pipeline Simulator

## Project Description

The RISC-V Five-Stage Pipeline Simulator is an interactive educational web application designed to demonstrate how a simplified RISC-V processor executes instructions through a five-stage pipeline, developed by Carlos Sanchez.

The simulator helps students and people who are interested in learning about pipelined processors, understand instruction execution, pipeline hazards, data forwarding, and memory operations through a visual interface. Users can enter their own RISC-V instructions or select from built-in sample programs to observe how instructions move through the pipeline cycle by cycle.

## Features

- Five-Stage Pipeline Visualization: Displays instructions moving through IF, ID, EX, MEM, and WB stages.
- Instruction Support: Supports ADD, SUB, AND, OR, ADDI, LW, and SW instructions.
- Register File: Displays all 32 registers (x0–x31), with x0 permanently set to zero.
- Memory Simulation: Provides simplified word-addressed memory for load and store operations.
- Hazard Detection: Detects RAW data dependencies and load-use hazards.
- Data Forwarding: Demonstrates forwarding values between pipeline stages to reduce unnecessary stalls.
- Load-Use Stalls: Inserts the required one-cycle stall when an instruction depends on a preceding load.
- Execution Controls: Includes Start, Next Cycle, Run, Pause, and Reset controls.
- Sample Programs: Provides beginner-friendly examples covering arithmetic, logic, memory operations, forwarding, and load-use hazards.
- Pipeline Stage Explanations: Allows users to select individual stages to learn what happens during instruction execution.
- Run Report: Summarizes execution statistics, hazards, forwarding events, and memory operations.
- Instruction Validation: Identifies invalid instructions and displays understandable error messages.

## Technology Stack

- HTML5
- CSS3
- JavaScript (ES Modules)
- Node.js built-in test runner
- Git and GitHub

The application runs in a web browser and does not require a backend server.

## Accessing the Project

The complete source code for this project is available
through the GitHub repository.

The repository can be cloned or downloaded to run the
application locally. Follow the instructions in the
How to Run the Application section to launch the
simulator using Visual Studio Code and Live Server.

The project does not require a backend server or database.

## How to Run the Application

1. Download or clone the project repository.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension if it is not already installed.
4. Open index.html.
5. Right-click the file and select "Open with Live Server".
6. The simulator will open in your browser.

## How to Use the Simulator

1. Open the simulator in your browser.
2. Enter RISC-V instructions in the program editor, or select a built-in sample program from the dropdown.
3. Select Start to validate and load the program.
4. Use Next Cycle to advance the processor one cycle at a time.
5. Use Run to execute the program automatically.
6. Select Pause to stop automatic execution.
7. Select Reset to restart the loaded program.
8. Observe the pipeline stages, register values, memory contents, and execution report.

Users can also select pipeline stages to view explanations of the work performed during each stage and for additional information. Clicking a selected stage again deselects it.

## Supported Instructions

| Instruction | Description |
|---|---|
| ADD | Adds two register values. |
| SUB | Subtracts one register value from another. |
| AND | Performs a bitwise AND operation. |
| OR | Performs a bitwise OR operation. |
| ADDI | Adds an immediate value to a register. |
| LW | Loads a word from memory into a register. |
| SW | Stores a register value into memory. |

Registers use the standard RISC-V names x0 through x31.
Register x0 is programmed to be zero.

## Pipeline Architecture

The simulator models a simplified five-stage, in-order RISC-V pipeline.

| Stage | Name | Function |
|---|---|---|
| IF | Instruction Fetch | Retrieves the next instruction. |
| ID | Instruction Decode | Decodes the instruction and reads registers. |
| EX | Execute | Performs calculations and computes memory addresses. |
| MEM | Memory Access | Reads from or writes to memory. |
| WB | Write Back | Writes results into the destination register. |

Multiple instructions can occupy different pipeline stages simultaneously.

## Hazard Detection and Forwarding

The simulator detects Read After Write (RAW) data dependencies.

When a dependent instruction needs a result that has already been calculated but has not yet been written back to the register file, forwarding can provide the value directly to the execution stage.

For a load-use hazard, the dependent instruction must wait one cycle because loaded data is not available soon enough. The simulator handles this by freezing the instruction decode stage, preventing the next instruction from entering, and sending a bubble into the execute stage.

The Run Report displays detected hazards, forwarding events, memory operations, and execution statistics.

## Running Automated Tests

The project uses Node.js's built-in test runner.

Open the terminal in the project directory and execute:

npm.cmd test

The automated tests cover:

- Instruction parsing and validation.
- Register file behavior.
- Memory operations.
- RAW hazard detection.
- Load-use hazard detection.
- Data forwarding.
- Pipeline execution and stalls.

## Project Structure

```text
risc-v-pipeline-simulator/
│
├── index.html
├── style.css
├── package.json
├── README.md
├── spec.md
│
├── src/
│   ├── main.js
│   ├── instruction.js
│   ├── registers.js
│   ├── memory.js
│   ├── pipeline.js
│   ├── hazards.js
│   └── ui.js
│
├── tests/
│   ├── hazards.test.js
│   ├── instruction.test.js
│   ├── memory.test.js
│   ├── pipeline.test.js
│   └── registers.test.js
│
└── prompts/
    ├── development-prompts.md
    └── spec.md
```

## Project Specification and AI Documentation

The approved project requirements are documented in spec.md.

The prompts/ directory contains the project specification used during development.

## AI-Assisted Development

AI tools were used during the development of this project
for planning, implementation assistance, debugging, testing,
and documentation.

The following files were used to guide AI-assisted development:

- spec.md — Defines the project requirements, architecture,
  expected behavior, and acceptance criteria.
- prompts/spec.md — Copy of the approved project specification
  maintained in the prompts directory.
- prompts/development-prompts.md — Summarizes the major
  development requests used during implementation.

AI-generated code was reviewed, tested, and refined during
development. Automated tests were used to verify core functionality.

## Project Goal

The goal of this project is to provide an accessible, interactive way for students and people interested in pipeline processors to explore how a simplified RISC-V processor executes instructions, handles data dependencies, and uses pipeline forwarding and stalls to maintain correct execution.
