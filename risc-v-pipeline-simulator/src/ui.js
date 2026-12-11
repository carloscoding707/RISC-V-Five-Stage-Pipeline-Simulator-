
function formatInstruction(instruction) {
  if (!instruction) {
    return "Empty";
  }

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


function renderRunReport(state) {
  const report = document.getElementById("runReport");

  if (!state.complete) {
    report.classList.add("hidden");
    return;
  }

  report.classList.remove("hidden");

  const stats = state.stats;

  // Display execution statistics.
  document.getElementById("reportCycles").textContent =
    stats.cycles;

  document.getElementById("reportCompleted").textContent =
    stats.completedInstructions;

  document.getElementById("reportStalls").textContent =
    stats.stalls;

  document.getElementById("reportForwarding").textContent =
    stats.forwardingEvents;

  // Generate a short execution takeaway.
  const takeaway = document.getElementById("reportTakeaway");

  const parts = [];

  if (stats.stalls === 0) {
    parts.push("Your program completed without any pipeline stalls.");
  } else {
    parts.push(
      `Your program encountered ${stats.stalls} load-use ` +
      `${stats.stalls === 1 ? "stall" : "stalls"}.`
    );
  }

  if (stats.forwardingEvents > 0) {
    parts.push(
      `Forwarding handled ${stats.forwardingEvents} dependent ` +
      `${stats.forwardingEvents === 1 ? "value" : "values"} ` +
      "using results already available in the pipeline."
    );
  } else {
    parts.push("No forwarding events were needed.");
  }

  if (stats.loads > 0 || stats.stores > 0) {
    parts.push(
      `Memory activity included ${stats.loads} ` +
      `${stats.loads === 1 ? "load" : "loads"} and ${stats.stores} ` +
      `${stats.stores === 1 ? "store" : "stores"}.`
    );
  }

  takeaway.textContent = parts.join(" ");

  // Define event categories and labels.
  const eventTypes = {
    "load-use-hazard": {
      group: "Hazards",
      label: "Load-use hazard"
    },
    forwarding: {
      group: "Forwarding",
      label: "Data forwarding"
    },
    "memory-read": {
      group: "Memory",
      label: "Memory read"
    },
    "memory-write": {
      group: "Memory",
      label: "Memory write"
    }
  };

  const groups = {
    Hazards: [],
    Forwarding: [],
    Memory: []
  };

  state.events.forEach(event => {
    const info = eventTypes[event.type];

    if (info) {
      groups[info.group].push({
        ...event,
        label: info.label
      });
    }
  });

  // Build the cycle-by-cycle timeline.
  const timeline = document.getElementById("reportTimeline");
  timeline.replaceChildren();

  const eventsByCycle = new Map();

  state.events.forEach(event => {
    if (!eventsByCycle.has(event.cycle)) {
      eventsByCycle.set(event.cycle, []);
    }

    eventsByCycle.get(event.cycle).push(event);
  });

  for (let cycle = 1; cycle <= stats.cycles; cycle++) {
    const cycleEvents = eventsByCycle.get(cycle) || [];

    const column = document.createElement("div");
    column.className = "timeline-cycle";

    const markers = document.createElement("div");
    markers.className = "timeline-markers";

    cycleEvents.forEach(event => {
      const marker = document.createElement("span");

      const markerClass = {
        "load-use-hazard": "hazard-dot",
        forwarding: "forwarding-dot",
        "memory-read": "memory-dot",
        "memory-write": "memory-dot"
      }[event.type];

      marker.className = `legend-dot ${markerClass || ""}`;
      marker.title = event.message;

      markers.appendChild(marker);
    });

    const cycleLabel = document.createElement("span");
    cycleLabel.className = "timeline-cycle-label";
    cycleLabel.textContent = cycle;

    column.append(markers, cycleLabel);
    timeline.appendChild(column);
  }

  // Display grouped event descriptions.
  const eventGroups = document.getElementById("reportEventGroups");
  eventGroups.replaceChildren();

  Object.entries(groups).forEach(([groupName, events]) => {
    if (events.length === 0) {
      return;
    }

    const group = document.createElement("div");
    group.className = "event-group";

    const heading = document.createElement("h4");
    heading.textContent = `${groupName} (${events.length})`;

    const eventList = document.createElement("div");
    eventList.className = "report-events";

    events.forEach(event => {
      const item = document.createElement("div");
      item.className = `report-event event-${event.type}`;

      const eventHeading = document.createElement("strong");
      eventHeading.textContent =
        `Cycle ${event.cycle} · ${event.label}`;

      const description = document.createElement("p");
      description.textContent = event.message;

      item.append(eventHeading, description);
      eventList.appendChild(item);
    });

    group.append(heading, eventList);
    eventGroups.appendChild(group);
  });

  // Show a message when no special events occurred.
  if (state.events.length === 0) {
    const message = document.createElement("p");
    message.textContent =
      "No hazards, forwarding events, or memory operations occurred.";
    eventGroups.appendChild(message);
  }
}


export function renderState(state) {
  // Update the cycle counter.
  document.getElementById("cycleCount").textContent = state.cycle;

  // Display the instruction currently occupying each stage.
  for (const stageName of ["IF", "ID", "EX", "MEM", "WB"]) {
    const stageElement = document.getElementById(`stage${stageName}`);
    const stageEntry = state.stages[stageName];

    stageElement.textContent = stageEntry
      ? formatInstruction(stageEntry.instruction)
      : "Empty";

    stageElement.classList.remove(
      "instruction-arithmetic",
      "instruction-immediate",
      "instruction-load",
      "instruction-store"
    );

    if (stageEntry) {
      const opcode = stageEntry.instruction.opcode;

      if (["ADD", "SUB", "AND", "OR"].includes(opcode)) {
        stageElement.classList.add("instruction-arithmetic");
      } else if (opcode === "ADDI") {
        stageElement.classList.add("instruction-immediate");
      } else if (opcode === "LW") {
        stageElement.classList.add("instruction-load");
      } else if (opcode === "SW") {
        stageElement.classList.add("instruction-store");
      }
    }
  }

  // Display all 32 registers.
  const registerTable = document.getElementById("registerTable");
  registerTable.replaceChildren();

  state.registers.forEach((value, index) => {
    const row = document.createElement("tr");

    const nameCell = document.createElement("td");
    const valueCell = document.createElement("td");

    nameCell.textContent = `x${index}`;
    valueCell.textContent = value;

    row.append(nameCell, valueCell);
    registerTable.appendChild(row);
  });

  // Display memory locations that have been written.
  const memoryTable = document.getElementById("memoryTable");
  memoryTable.replaceChildren();

  const memoryEntries = [...state.memory.entries()]
    .sort((a, b) => a[0] - b[0]);

  if (memoryEntries.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 2;
    cell.textContent = "No memory locations have been written.";

    row.appendChild(cell);
    memoryTable.appendChild(row);
  } else {
    for (const [address, value] of memoryEntries) {
      const row = document.createElement("tr");
      const addressCell = document.createElement("td");
      const valueCell = document.createElement("td");

      addressCell.textContent = address;
      valueCell.textContent = value;

      row.append(addressCell, valueCell);
      memoryTable.appendChild(row);
    }
  }

  // Display hazard information.
  const hazardMessage = document.getElementById("hazardMessage");

  if (state.stalled && state.hazard) {
    hazardMessage.textContent =
      `Load-use hazard detected. ${state.hazard.message} ` +
      "The pipeline has inserted a one-cycle stall.";

    hazardMessage.classList.remove("hidden");
  } else {
    hazardMessage.textContent = "";
    hazardMessage.classList.add("hidden");
  }

  // Explain the current pipeline activity.
  const explanation = document.getElementById("instructionExplanation");

  if (state.stalled) {
    explanation.textContent =
      `Cycle ${state.cycle}: The pipeline detected a load-use dependency ` +
      `on ${state.hazard.register}. The instruction in ID is held, ` +
      "IF is frozen, and a bubble is inserted into EX.";
  } else if (state.complete) {
    explanation.textContent =
      "Execution is complete. All instructions have finished the five pipeline stages.";
  } else {
    const activeStages = Object.entries(state.stages)
      .filter(([, entry]) => entry !== null)
      .map(([stage, entry]) =>
        `${stage}: ${formatInstruction(entry.instruction)}`
      );

    explanation.textContent = activeStages.length > 0
      ? `Cycle ${state.cycle}: ${activeStages.join(" | ")}`
      : "The pipeline is empty. Select Start to load a program.";
  }

  // Update the status message.
  const statusMessage = document.getElementById("statusMessage");

  if (state.complete) {
    statusMessage.textContent =
      `Execution completed in ${state.cycle} cycles.`;
  } else if (state.stalled) {
    statusMessage.textContent =
      `Cycle ${state.cycle}: Pipeline stalled due to a load-use hazard.`;
  } else {
    statusMessage.textContent =
      `Cycle ${state.cycle}: Pipeline is running.`;
  }
  renderRunReport(state);
}
