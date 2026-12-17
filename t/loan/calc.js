// 남은 원금 bal을 n개월에 갚을 때 첫 달 내는 돈
function firstPay(bal, rate, n, way) {
  const r = rate / 1200;
  if (way === "bullet") return bal * r;
  if (way === "principal") return bal / n + bal * r;
  return r ? bal * r / (1 - Math.pow(1 + r, -n)) : bal / n;
}
// 한 달씩 갚아 나간다. rate2가 있으면 switchAt개월 뒤부터 그 금리로 다시 계산한다
function loan({ amt, rate, n, way, rate2 = null, switchAt = 60 }) {
  let bal = amt, interest = 0, r = rate, pay = firstPay(amt, rate, n, way), after = null, last = 0; const flow = []; // 달마다 [원금, 이자]
  const first = pay;
  for (let k = 0; k < n; k++) {
    if (rate2 !== null && k === switchAt) { r = rate2; after = pay = firstPay(bal, r, n - k, way); }
    const i = bal * r / 1200, p = way === "bullet" ? (k === n - 1 ? bal : 0) : way === "principal" ? amt / n : pay - i;
    interest += i; last = p + i; bal -= p; flow.push([p, i]);
  }
  return { first, after, last, interest, total: amt + interest, left: bal, flow };
}

// 첫 달 pay만큼 낼 수 있을 때 빌리는 셈이 되는 돈
const borrowable = ({ pay, rate, n, way }) => { const one = firstPay(1, rate, n, way); return one > 0 ? pay / one : null; };
if (typeof module !== "undefined") module.exports = { loan, borrowable, firstPay };
