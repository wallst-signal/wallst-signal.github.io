const RATE = 0.22, DEDUCT = 2500000; // 양도소득세 20% + 지방소득세 2%, 한 사람당 한 해 250만 원
function usTax({ gain, loss }) {
  const sum = gain - loss, base = Math.max(0, sum - DEDUCT), tax = base * RATE;
  return { sum, ded: Math.min(DEDUCT, Math.max(0, sum)), base, tax, keep: sum - tax };
}
if (typeof module !== "undefined") module.exports = { usTax };
