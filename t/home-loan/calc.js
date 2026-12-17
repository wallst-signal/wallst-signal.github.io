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

// 금리 출처: 주택도시기금(nhuf.molit.go.kr) 상품 안내, 한국주택금융공사 12월 발표 보도.
// 바뀌면 이 표와 body.html의 날짜, ui.js의 확인 날짜를 함께 고친다.
const TERMS = [10, 15, 20, 30];
const BASIC = [[2000, 2.85, 2.95, 3.05, 3.10], [4000, 3.20, 3.30, 3.40, 3.45], [7000, 3.55, 3.65, 3.75, 3.80], [8500, 3.90, 4.00, 4.10, 4.15]];
const NEWLY = [[2000, 2.55, 2.65, 2.75, 2.80], [4000, 2.90, 3.00, 3.10, 3.15], [7000, 3.25, 3.35, 3.45, 3.50], [8500, 3.60, 3.70, 3.80, 3.85]];
const BABY = [[2000, 1.80, 1.90, 2.00, 2.05], [4000, 2.15, 2.25, 2.35, 2.40], [6000, 2.40, 2.50, 2.60, 2.65], [8500, 2.65, 2.75, 2.85, 2.90], [10000, 2.90, 3.00, 3.10, 3.20],
  [13000, 3.20, 3.30, 3.40, 3.50], [15000, 3.50, 3.60, 3.70, 3.80], [17000, 3.85, 3.95, 4.05, 4.15], [20000, 4.20, 4.30, 4.40, 4.50]];
const BOGEUM = { 10: 5.00, 15: 5.10, 20: 5.15, 30: 5.20, 40: 5.25, 50: 5.30 };
// inc: 소득 상한(만원)  price: 집값 상한(억)  max: 한도(억)  ltv: [수도권·규제, 지방]
const KIND = {
  newlywed: { table: NEWLY, inc: 8500, price: 6, max: 3.2, ltv: [0.7, 0.8] },
  first: { table: BASIC, inc: 7000, price: 5, max: 2.4, ltv: [0.7, 0.8], off: 0.2 },
  baby: { table: BABY, inc: 20000, price: 9, max: 4, ltv: [0.7, 0.7] },
  basic: { table: BASIC, inc: 6000, price: 5, max: 2, ltv: [0.7, 0.7] },
};
const look = (table, inc, years) => table.find(r => inc <= r[0])[TERMS.indexOf(years) + 1];
const r2 = v => Math.round(v * 100) / 100;
// 적용 금리와 5년 뒤 금리. 5년 뒤를 알 수 없으면 unknown
function rateFor({ kind, inc, years, area, own }) {
  if (kind === "own") return { rate: own, rate2: null };
  if (kind === "bogeum") return { rate: BOGEUM[years], rate2: null };
  const k = KIND[kind]; if (inc > k.inc || !TERMS.includes(years)) return null;
  const local = area === "local" ? 0.2 : 0, base = r2(look(k.table, inc, years) - local);
  if (kind === "first") return { rate: r2(base - k.off), rate2: base }; // 생애최초 우대 0.2%p는 최대 5년
  if (kind === "baby") return inc <= 8500 ? { rate: base, rate2: r2(look(NEWLY, inc, years) - local) } : { rate: base, rate2: null, unknown: true };
  return { rate: base, rate2: null };
}
const limit = ({ kind, price, area }) => { const k = KIND[kind]; return k ? Math.min(k.max, price * k.ltv[area === "local" ? 1 : 0]) : null; };
if (typeof module !== "undefined") module.exports = { loan, rateFor, limit, KIND };
