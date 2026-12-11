
export function detectLoadUseHazard(exInstruction, decodeInstruction) {
  // No dependency exists if either pipeline stage is empty.
  if (!exInstruction || !decodeInstruction) {
    return null;
  }

  // Only a load instruction creates this type of hazard.
  if (exInstruction.opcode !== "LW") {
    return null;
  }

  const destination = exInstruction.rd;

  // x0 always contains zero, so it cannot create a data dependency.
  if (!destination || destination.toLowerCase() === "x0") {
    return null;
  }

  const sources = [
    decodeInstruction.rs1,
    decodeInstruction.rs2
  ].filter(Boolean);

  const matchingSource = sources.find(
    register => register.toLowerCase() === destination.toLowerCase()
  );

  if (!matchingSource) {
    return null;
  }

  return {
    register: destination,
    message: `Waiting for ${destination} to be loaded before the next instruction can use it.`
  };
}
