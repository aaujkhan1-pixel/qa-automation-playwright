/**
 * Turns a price shown on screen ("$29.99", "Item total: $39.98") into a number,
 * so tests can compare amounts instead of matching exact strings.
 */
export function parsePrice(text: string | null): number {
  const match = text?.match(/-?\d+(?:\.\d+)?/);

  if (!match) {
    throw new Error(`No amount found in "${text}"`);
  }

  return Number(match[0]);
}

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** Money is compared to the nearest cent, never with floating point equality. */
export function expectMoney(actual: number, expected: number): void {
  if (Math.abs(actual - expected) > 0.005) {
    throw new Error(`Expected ${expected.toFixed(2)} but got ${actual.toFixed(2)}`);
  }
}
