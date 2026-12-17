const TAX = 0.154; // 이자소득세 14% + 지방소득세 1.4%
function savings({ type, amt, rate, months }) {
  const r = rate / 100 / 12, paid = type === "deposit" ? amt : amt * months;
  // 적금은 첫 달 돈만 전체 기간 이자를 받고, 마지막 달 돈은 한 달 치만 받는다
  const gross = type === "deposit" ? amt * r * months : amt * r * months * (months + 1) / 2, tax = gross * TAX;
  return { paid, gross, tax, net: gross - tax, total: paid + gross - tax, effective: (gross - tax) / paid * 100 };
}
if (typeof module !== "undefined") module.exports = { savings };
