// Multiply decimal quantities by whole cents and round half up per line.
export function lineCents({ qty, cents }) {
  if (!Number.isFinite(qty) || qty <= 0 || !Number.isSafeInteger(cents) || cents < 0) return NaN;
  const [coefficient, exponent = "0"] = String(qty).split("e");
  const [whole, fraction = ""] = coefficient.split(".");
  const scale = fraction.length - Number(exponent);
  const product = BigInt(whole + fraction) * BigInt(cents);
  const divisor = 10n ** BigInt(Math.max(0, scale));
  const numerator = product * 10n ** BigInt(Math.max(0, -scale));
  const result = Number((numerator + divisor / 2n) / divisor);
  return Number.isSafeInteger(result) ? result : NaN;
}
