// 계산만 하는 파일. 화면과 분리해 test.js로 검산한다.
function averageDown({ avg, qty, price, addQty }) {
  const before = avg * qty, extra = price * addQty, totalQty = qty + addQty;
  const newAvg = (before + extra) / totalQty;
  return {
    newAvg, extra, totalQty, invested: before + extra,
    needBefore: (avg / price - 1) * 100,
    needAfter: (newAvg / price - 1) * 100,
    pnl: (price - avg) * qty, // 현재가에 더 사도 손익 금액은 변하지 않는다
  };
}
// 목표 평단까지 더 사야 하는 수량. 현재가와 지금 평단 사이가 아니면 불가능하다.
function qtyForTarget({ avg, qty, price, target }) {
  if (!(target > Math.min(avg, price) && target < Math.max(avg, price))) return null;
  return Math.ceil(qty * (avg - target) / (target - price) - 1e-9);
}
if (typeof module !== "undefined") module.exports = { averageDown, qtyForTarget };
