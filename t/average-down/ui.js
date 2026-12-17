(() => {
  const $ = id => document.getElementById(id), { num, money, pct, bindNumber } = Site;
  let cur = "KRW";
  const ids = ["avg", "qty", "price", "add", "target"];
  const m = v => money(v, cur);
  function draw() {
    const avg = num($("avg")), qty = num($("qty")), price = num($("price")), add = num($("add"));
    const bad = !(avg > 0) ? "내 평단을 0보다 크게 넣어 주세요." : !(qty > 0) ? "가진 수량을 0보다 크게 넣어 주세요."
      : !(price > 0) ? "지금 가격을 0보다 크게 넣어 주세요." : !(add >= 0) ? "더 살 수량을 숫자로 넣어 주세요." : "";
    $("err").hidden = !bad; $("err").textContent = bad; $("out").hidden = !!bad;
    if (bad) { $("rev").textContent = "위 칸을 먼저 채워 주세요."; return; }
    const r = averageDown({ avg, qty, price, addQty: add });
    $("newAvg").textContent = m(r.newAvg);
    const lo = Math.min(avg, price), hi = Math.max(avg, price), pos = v => hi === lo ? 50 : (v - lo) / (hi - lo) * 100;
    const p = pos(r.newAvg), a = pos(avg);
    $("dot").style.left = p + "%";
    $("trail").style.left = Math.min(p, a) + "%"; $("trail").style.width = Math.abs(p - a) + "%";
    const down = price <= avg;
    $("endL").textContent = (down ? "지금 가격 " : "내 평단 ") + m(lo); $("endR").textContent = (down ? "내 평단 " : "지금 가격 ") + m(hi);
    $("need").textContent = price < avg ? `${pct(r.needBefore)} → ${pct(r.needAfter)}` : "이미 본전 이상";
    $("extra").textContent = m(r.extra); $("inv").textContent = m(r.invested);
    $("pnlL").textContent = r.pnl < 0 ? "지금 손실" : "지금 수익"; $("pnl").textContent = m(Math.abs(r.pnl));
    const most = Math.max(qty * 3, add * 1.2), qs = [...new Set([...Array(31).keys()].map(i => most * i / 30).concat(add))].sort((x, y) => x - y), q1 = v => (+v.toFixed(v < 10 ? 1 : 0)).toLocaleString("ko-KR");
    Site.chart({ title: "더 살수록 바뀌는 평단", kind: "lines", x: qs.map(v => q1(v) + "주 더 사면"), series: [{ name: "평단", v: qs.map(v => averageDown({ avg, qty, price, addQty: v }).newAvg) }], mark: qs.indexOf(add), fmt: m, low: lo * .9, ref: { v: price, name: "지금 가격" }, ends: ["0주", q1(most) + "주"] });
    Site.story(`평단 ${m(avg)}에 ${qty.toLocaleString("ko-KR")}주, 지금 가격 ${m(price)}에 ${add.toLocaleString("ko-KR")}주를 더 사면`);
    $("note").textContent = price < avg
      ? `평단은 내려가도 지금 손실 ${m(-r.pnl)}은 그대로입니다. 들어간 돈이 늘어서, 여기서 10% 더 떨어지면 손실이 ${m(r.totalQty * price * 0.1)} 더 커집니다.`
      : price > avg ? "지금 가격이 평단보다 높아서, 더 사면 평단이 올라갑니다." : "지금 가격과 평단이 같아서, 더 사도 평단은 그대로입니다.";
    const t = num($("target"));
    if (!(t > 0)) { $("rev").textContent = "목표를 넣으면 몇 주를 더 사야 하는지 나옵니다."; return; }
    const n = qtyForTarget({ avg, qty, price, target: t });
    $("rev").textContent = n === null ? (lo === hi ? "지금 가격과 평단이 같아서 더 사도 평단이 바뀌지 않습니다." : `${m(lo)}보다 높고 ${m(hi)}보다 낮은 값만 가능합니다.`)
      : `${n.toLocaleString("ko-KR")}주를 더 사야 하고, ${m(n * price)}이 필요합니다.`.replace(/(\$[\d,.]+)이/, "$1가");
  }
  ids.forEach(i => bindNumber($(i), draw));
  document.querySelectorAll("[data-x]").forEach(b => b.onclick = () => {
    const q = num($("qty")); if (!(q > 0)) return draw();
    $("add").value = Math.max(1, Math.round(q * b.dataset.x)).toLocaleString("ko-KR"); draw();
  });
  document.querySelectorAll("[data-cur]").forEach(b => b.onclick = () => {
    if (cur === b.dataset.cur) return;
    cur = b.dataset.cur;
    document.querySelectorAll("[data-cur]").forEach(x => x.setAttribute("aria-pressed", x === b));
    document.querySelectorAll("[data-unit]").forEach(x => x.textContent = cur === "KRW" ? "원" : "달러");
    const ex = cur === "KRW" ? ["80,000", "60,000", "70,000"] : ["200", "150", "175"];
    $("avg").value = ex[0]; $("price").value = ex[1]; $("target").value = ""; $("target").placeholder = ex[2]; draw();
  });
  draw();
})();
