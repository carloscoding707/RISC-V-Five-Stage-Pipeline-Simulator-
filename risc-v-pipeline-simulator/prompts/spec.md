Hello, my name is Carlos Sanchez Lugo and my proposal for this CS 351 project is to make an Interactive RISC-V Pipeline Simulator.
I have been reviewing on what to construct, and my interest landed most on a software that is able to simulate RISC-V pipeline processes.

# 1 | Project Overview
The RISC-V Pipeline Simulator will be an interactive educational application showcasing how a five-stage processor pipeline executes instructions.

The purpose of this project is to aid students in understanding instruction pipelining and the potential drawbacks of executing multiple instructions simultaneously.

Users will be able to enter a sequence of supported RISC-V instructions, test a simulation, and observe how instructions get processed over multiple clock cycles through the processor pipeline.

The application will also showcase some of the downsides of using a processor pipeline such as data hazards and how they occur and the processor's solutions to resolving them through forwarding and stalling.

The simulator will focus on accurately illustrating processor behavior instead of simulating a complete physical processor.

# 2 | Project Goals
The main goals of this project is to:
- Visually demonstrate the five stages of a RISC-V processor pipeline
- Illustrate multiple instructions execute simultaneously
- Explain how data dependencies lead to data hazards
- Show how forwarding resolves certain data hazards
- Show how stalling adds additional clock cycles
- Help users understand how pipeline execution differs from executing instructions one at a time

# 3 | Project Scope
The application will simulate an interactive, simplified, in-order RISC-V processor with five pipeline stages.

The five stages are:
1. IF (Instruction Fetch): Retrieves the next instruction.
2. ID (Instruction Decode): Decodes the instruction and reads necessary registers.
3. EX (Execute): Performs arithmetic, logical operations, or address calculations.
4. MEM (Memory Access): Reads from or writes to memory when necessary.
5. WB (Write Back): Writes the result back into the destination register.

The simulator will support a limited selection of RISC-V instructions and focus on illustrating and properly showcasing instruction execution, data hazards, forwarding, and stalling.

# 4 | Functional Requirements
Instruction Input:
Users must be able to enter a sequence of supported RISC-V instructions into an instruction editor.

The initial supported instructions will include:
- ADD | Adds two register values
- SUB | Subtracts two register values
- AND | Performs a bitwise AND operation
- OR | Performs a bitwise OR operation
- ADDI | Adds an immediate value to a register
- LW | Loads a value from memory into a register
- SW | Stores a register value into memory

The application has to validate instruction syntax before starting a simulation. Invalid or unsupported instructions must create an understandable error message instead of leading to a simulation crash. This simulator will use the standard RISC-V register naming convention (x0-x31) and register x0 must always contain zero.


Pipeline Visualization:
The application must display the five pipeline stages visually. User must be able to see which stage each instruction copies during each clock cycle.

The visualization has to:
- Display instruction through the five stages
- Show multiple instructions occupying different stages simultaneously
- Shows the current clock cycle
- Show empty pipeline stages when no instruction is inside of them
- Visually distinguish instructions that are stalled or waiting

The pipeline must move forward according to the simulated processor state rather than showing a predetermined animation.

Stalling:
The application must demonstrate how the processor handles data hazards that can't be solved with forwarding by itself. Specifically, the simulator must demonstrate a load-use hazard. The load-use hazard is when an instruction immediately following a load instruction requires the register to be loaded.

Due to the loaded value not being available fast enough for the next instruction's EX stage, the processor must create one stall cycle.

When a stall occurs, the application has to:
- Freeze the affected instruction in the ID stage
- Prevent the next instruction from entering the pipeline
- Insert a bubble into the EX stage
- Show the additional clock cycle
- Explain the reason why the processor has to wait

After the stall, forwarding should be used when the loaded value is ready to be used.

Memory and Register State:
The simulator must consistently maintain a simplified register file and memory state. Users must be able to view register values and view how instructions change them.

The application has to:
- Display the current values of the registers
- Keep the value of register x0 as zero
- Support memory reads through LW
- Support memory writes through SW
- Update register and memory values when the appropriate instruction completes

Memory will use a simplified word-addressed representation with aligned word accesses.

Simulation Controls:
User have to be able to interact with the simulation using the following controls:
- Start = Begins simulation
- Next Cycle = Advances the processor by one clock cycle
- Pause = Temporarily stops automatic simulation
- Reset = Returns the processor to initial state
- Run = Automatically goes through clock cycles

Users must be able to observe the pipeline after each individual clock cycle. The application has to provide explanations of detected hazards and forwarding events.

# 5 | Technical Requirements
Technology Stack:
The application will use the following:
- HTML, provides the structure of the application
- CSS, for handling styling and pipeline visualization
- JavaScript, implements the processor simulation, instruction processing, hazard detection, and UI
- Git and GitHub, will be used for version control and source code management

The application will run in a modern web browser and will not need a backend server.

Code Organization:
The project should use a modular structure that focuses on separating the simulation logic from the user interface.
The expected organization will be:
- src/ - Main application source code
- tests/ - Automated tests for the simulation
- prompts/ - Specification and other documents used to guide coding agents
- index.html - Main page for application
- README.md - Project documentation
- spec.md - Project specification

The instruction-processing logic, pipeline execution, hazard detection and user interface should be organized into separate modules when appropriate.

Implementation Constraints:
The simulator must maintain an accurate internal representation of the processor's pipeline state. The pipeline must advance at one clock cycle at a time, with each stage behaving according to processor's execution rules. The simulation logic must be separate from visual display logic so that processor behavior can be tested independently. The application shouldn't require external accounts, paid services or a database. The implementation can use additional lightweight JavaScript libraries if necessary, but the core processor simulation must be constructed in JavaScript.

# 6 | Acceptance Criteria
The project will be considered successful when the following requirements are met:

1. Users can enter valid supported RISC-V instructions
2. Invalid or unsupported instructions create understandable error messages
3. Instructions move through the correct five pipeline stages
4. Multiple instructions can be in different pipeline stages simultaneously
5. The application correctly detects Read-after-write data hazards
6. The application correctly demonstrates forwarding between pipeline stages
7. Load-use hazards produce the one-cycle stall that is required
8. Pipeline bubbles and stalled instructions are shown correctly
9. Register values and memory contents update according to instruction execution
10. Users can start, pause, advance, and reset simulations
11. The visual pipeline accurately represents the internal processor state
12. The application explains why forwarding or stalling happens


# 7 | Testing Requirements
Automated tests will be constructed to verify the accuracy of the processor simulations

The tests will include the following along with their expected result next to them:
- Normal ADD instruction = Correct arithmetic result is written to destination register
- SUB instruction = Correct subtraction result is made
- Multiple independent instructions = Instructions advance through the pipeline without unnecessary stalls
- RAW (read-after-write) data hazard = The simulator finds the register dependency
- ALU forwarding = The dependent instruction receives the correct forwarded value without an unnecessary stall
- Load-use hazard = The processor inserts exactly one stall cycle
- Memory load = LW retrieves the correct value from memory
- Memory store = SW writes the correct value to memory
- Invalid instruction = A clear and understandable error is shown
- Reset simulation = Pipeline, registers, memory and cycle count return to initial states

Manual testing is planned to be held to verify that the visual pipeline matches the underlying simulation state. The simulator's results will be compared against expected instruction execution and pipeline behavior.

# 8 | Optional Features
The following features could be added if there is enough time:
- A visual explanation of each pipeline stage
- Performance statistics, including total clock cycles and stalls
- Comparisons between simulations with forwarding enabled and disabled
- A short tutorial explaining pipeline hazards
- Additional RISC-V instructions
- Branch instructions and control hazard showcases


# 9 | Non-Goals and Limitations
The initial version will focus on a simplified five-stage RISC-V processor. It won't attempt to simulate a complete physical processor or the entire RISC-V instruction set.

The initial implementation won't include:
- Branch prediction
- Cache simulation
- Out-of-order execution
- Multiple-issue processors
- Operating system or hardware-level simulation

The project will focus on technical accuracy, clear visual explanations and correct pipeline behavior over supporting large numbers of instructions.


# 10 | Definition of Done
The project will be verified as done when all the required features are implemented, automated tests pass and the simulator accurately demonstrates the five-stage pipeline, data hazards, forwarding and stalling. The application must also include documentation explaining its purpose, installation, usage, and testing methods.

The final implementation must match the requirements described in this specification.


### Required Deliverables

The final project submission must include all source code and supporting files necessary to run, test, and understand the RISC-V Pipeline Simulator.

The project must include:

- `index.html` – Main application page.
- `src/` – JavaScript source code containing the instruction processor, pipeline simulation, hazard detection, forwarding, and user interface logic.
- `tests/` – Automated tests verifying instruction execution, pipeline behavior, hazards, forwarding, stalling, memory operations, and reset functionality.
- `prompts/` – Specification and other documents used to guide AI coding agents.
- `README.md` – Documentation explaining the project, setup instructions, how to run the simulator, and how to execute tests.
- `spec.md` – Original project specification.

All source code must be organized according to the directory structure described in this section. The complete project must be provided through a GitHub repository or a ZIP archive containing all required files.