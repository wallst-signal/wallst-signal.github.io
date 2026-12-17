// 연 수익률을 한 달 수익률로 바꿔 매달 말 적립
const monthRate = y => Math.pow(1 + y / 100, 1 / 12) - 1;
function compound({ start, monthly, rate, years }) {
  const r = monthRate(rate), n = Math.round(years * 12), g = Math.pow(1 + r, n);
  const total = start * g + monthly * (r ? (g - 1) / r : n), paid = start + monthly * n;
  return { total, paid, gain: total - paid };
}
// 목표까지 매달 넣어야 하는 돈. 지금 가진 돈만으로 넘으면 0
function monthlyFor({ goal, start, rate, years }) {
  const one = compound({ start: 0, monthly: 1, rate, years }).total;
  return Math.max(0, (goal - compound({ start, monthly: 0, rate, years }).total) / one);
}
if (typeof module !== "undefined") module.exports = { compound, monthlyFor };
