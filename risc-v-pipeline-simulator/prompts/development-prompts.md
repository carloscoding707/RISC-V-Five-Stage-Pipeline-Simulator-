# AI Development Prompts

This document shows which major prompts I used during the development of the RISC-V Five-Stage Pipeline Simulator.

They are organized by development task, and they are representative summaries of the actual requests made during development, instead of exact transcripts.

# 1. Project Planning and Architecture

Development Prompt:
    Review the approved project specification and help plan the implementation of a RISC-V five-stage pipeline simulator. Organize the project into separate JavaScript modules for instruction parsing, registers, memory, hazard detection, pipeline execution, and user interface functionality.

Purpose:
    Establish the project structure and divide the simulator into manageable components.

# 2. Instruction Parsing

Development Prompt:
    Help implement a RISC-V instruction parser that supports ADD, SUB, AND, OR, ADDI, LW, and SW. Validate instruction syntax, register names, and immediate values, and provide understandable error messages for invalid instructions.

Purpose:
    Allows for users to enter valid RISC-V programs and catch syntax errors before they are executed.

# 3. Registers and Memory

Development Prompt:
    Help implement a register file containing 32 registers, with x0 permanently set to zero. Also implement simplified word-addressed memory with aligned load and store operations.

Purpose:
    Mimic the processor's registers and memory behavior.

# 4. Pipeline Execution

Development Prompt:
    Help implement a five-stage in-order pipeline consisting of Instruction Fetch (IF), Instruction Decode (ID), Execute (EX), Memory Access (MEM), and Write Back (WB). Ensure multiple instructions can occupy different stages simultaneously and that execution advances cycle by cycle.

Purpose:
    Build the core pipeline simulation engine.

# 5. Hazard Detection and Forwarding

Development Prompt:
    Help implement RAW hazard detection and data forwarding. Detect load-use hazards and handle them with exactly one stall cycle by freezing the instruction decode stage and inserting a bubble into the execute stage.

Purpose:
    Ensure dependent instructions receive correct data while demonstrating pipeline hazards and stalls.

# 6. Automated Testing

Development Prompt:
    Help create automated tests for instruction parsing, register behavior, memory operations, hazard detection, forwarding, pipeline execution, and reset functionality. Use Node.js's built-in test runner.

Purpose:
    Verify that the simulator behaves correctly and that important functionality continues working after changes.

# 7. User Interface

Development Prompt:
    Help build an interactive browser interface using HTML, CSS, and JavaScript. Include program input, execution controls, a five-stage pipeline visualization, register and memory displays, and execution status messages.

Purpose:
    Make the simulator accessible and understandable through a visual interface.

# 8. Execution Report

Development Prompt:
    Help add a Run Report that summarizes completed instructions, total cycles, stalls, forwarding events, and memory operations. Include an execution timeline and descriptions of detected events.

Purpose:
    Help users understand what happened during program execution.

# 9. Educational Improvements

Development Prompt:
    Help improve the simulator for beginners by adding explanations for the five pipeline stages, allowing users to select and deselect stages, and providing built-in sample programs covering arithmetic, logic, memory operations, forwarding, and load-use hazards.

Purpose:
    Make the simulator more interactive and useful as a learning tool.

# 10. Final Review and Documentation

Development Prompt:
    Review the completed project against the approved specification. Help prepare the README, verify the required folder structure, and ensure automated tests pass before submission.

Purpose:
    Prepare the completed simulator for final project submission.

