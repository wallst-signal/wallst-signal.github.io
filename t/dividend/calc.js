// 떼는 세금: 국내 14% + 지방소득세 1.4%, 미국 15%. 세율이 바뀌면 여기와 body.html의 기준 날짜를 함께 고친다.
const TAX = { KRW: 0.154, USD: 0.15 };
const COMPREHENSIVE_KRW = 20000000; // 한 해 이자+배당(세금 떼기 전)이 이 금액을 넘으면 종합과세 대상
function dividend({ qty, dps, price, cur }) {
  const gross = qty * dps, tax = gross * TAX[cur], net = gross - tax;
  return { gross, tax, net, monthly: net / 12, yieldNet: price > 0 ? dps * (1 - TAX[cur]) / price * 100 : null,
    over: cur === "KRW" && gross > COMPREHENSIVE_KRW };
}
// 한 달 평균으로 세후 monthly를 받으려면 필요한 주식 수
function sharesFor({ monthly, dps, cur }) {
  return Math.ceil(monthly * 12 / (dps * (1 - TAX[cur])) - 1e-9);
}
if (typeof module !== "undefined") module.exports = { TAX, dividend, sharesFor };
