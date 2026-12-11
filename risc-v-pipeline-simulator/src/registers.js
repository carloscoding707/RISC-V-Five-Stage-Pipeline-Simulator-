
export class RegisterFile {
  constructor() {
    this.registers = new Array(32).fill(0);
  }

  read(register) {
    const index = this.getRegisterIndex(register);
    return this.registers[index];
  }

  write(register, value) {
    const index = this.getRegisterIndex(register);

    // Register x0 is permanently zero.
    if (index === 0) {
      return;
    }

    this.registers[index] = value | 0;
  }

  getRegisterIndex(register) {
    if (typeof register === "number") {
      if (Number.isInteger(register) && register >= 0 && register <= 31) {
        return register;
      }
    }

    if (typeof register === "string") {
      const match = register.match(/^x(\d+)$/i);

      if (match) {
        const index = Number(match[1]);

        if (index >= 0 && index <= 31) {
          return index;
        }
      }
    }

    throw new Error(`Invalid register: ${register}`);
  }

  reset() {
    this.registers.fill(0);
  }

  getAll() {
    return [...this.registers];
  }
}
