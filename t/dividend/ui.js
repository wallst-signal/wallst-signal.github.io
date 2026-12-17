(() => {
  const $ = id => document.getElementById(id), { num, money, bindNumber } = Site;
  let cur = "KRW";
  const m = v => money(v, cur), hint = "금액을 넣으면 몇 주가 필요한지 나옵니다.";
  function draw() {
    const dps = num($("dps")), price = num($("price")), qty = num($("qty")), goal = num($("goal"));
    const bad = !(dps > 0) ? "한 주당 배당금을 0보다 크게 넣어 주세요." : !(qty > 0) ? "가진 수량을 0보다 크게 넣어 주세요." : "";
    $("err").hidden = !bad; $("err").textContent = bad; $("out").hidden = !!bad;
    if (!bad) {
      const r = dividend({ qty, dps, price, cur });
      $("net").textContent = m(r.net); $("monthly").textContent = m(r.monthly); Site.story(`한 주에 ${m(dps)} 주는 ${cur === "KRW" ? "국내" : "미국"} 주식 ${qty.toLocaleString("ko-KR")}주를 가지고 있다면`); $("gross").textContent = m(r.gross);
      $("taxL").textContent = cur === "KRW" ? "세금 15.4%" : "세금 15%"; $("tax").textContent = m(r.tax);
      $("yld").textContent = r.yieldNet === null ? "주가를 넣어 주세요" : r.yieldNet.toFixed(2) + "%";
      $("note").textContent = r.over
        ? "이 배당만으로 한 해 2,000만 원을 넘습니다. 종합과세 대상이 되어 다음 해 5월에 신고해야 하고, 세금이 더 나올 수 있습니다."
        : "이자와 배당을 합쳐 한 해 2,000만 원(세금 떼기 전)을 넘으면 종합과세 대상이 되어 세금이 더 나올 수 있습니다.";
    }
    if (!(dps > 0)) $("rev").textContent = "한 주당 배당금을 먼저 넣어 주세요.";
    else if (!(goal > 0)) $("rev").textContent = hint;
    else {
      const n = sharesFor({ monthly: goal, dps, cur });
      $("rev").textContent = `${n.toLocaleString("ko-KR")}주가 필요합니다.` + (price > 0 ? ` 지금 주가로 사면 ${m(n * price)}입니다.` : "");
    }
  }
  ["dps", "price", "qty", "goal"].forEach(i => bindNumber($(i), draw));
  document.querySelectorAll("[data-cur]").forEach(b => b.onclick = () => {
    if (cur === b.dataset.cur) return;
    cur = b.dataset.cur;
    document.querySelectorAll("[data-cur]").forEach(x => x.setAttribute("aria-pressed", x === b));
    document.querySelectorAll("[data-unit]").forEach(x => x.textContent = cur === "KRW" ? "원" : "달러");
    const ex = cur === "KRW" ? ["1,500", "60,000", "100,000"] : ["2", "100", "100"];
    $("dps").value = ex[0]; $("price").value = ex[1]; $("goal").value = ""; $("goal").placeholder = ex[2]; draw();
  });
  draw();
})();
