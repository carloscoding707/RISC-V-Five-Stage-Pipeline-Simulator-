
export class Memory {
  constructor() {
    this.words = new Map();
  }

  validateAddress(address) {
    if (!Number.isInteger(address) || address < 0) {
      throw new Error(`Invalid memory address: ${address}`);
    }

    if (address % 4 !== 0) {
      throw new Error(`Memory address must be word-aligned: ${address}`);
    }
  }

  loadWord(address) {
    this.validateAddress(address);

    // Uninitialized memory contains zero.
    return this.words.get(address) ?? 0;
  }

  storeWord(address, value) {
    this.validateAddress(address);

    this.words.set(address, value | 0);
  }

  reset() {
    this.words.clear();
  }

  getAll() {
    return new Map(this.words);
  }
}
