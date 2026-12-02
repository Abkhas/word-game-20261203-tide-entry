export function createRandom(seed) {
  let value = seed >>> 0;
  return {
    next() {
      value = (value + 0x6d2b79f5) >>> 0;
      let state = value;
      state = Math.imul(state ^ (state >>> 15), state | 1);
      state ^= state + Math.imul(state ^ (state >>> 7), state | 61);
      return ((state ^ (state >>> 14)) >>> 0) / 4294967296;
    },
    range(minimum, maximum) {
      return minimum + this.next() * (maximum - minimum);
    },
    pick(items) {
      return items[Math.floor(this.next() * items.length)];
    },
  };
}
