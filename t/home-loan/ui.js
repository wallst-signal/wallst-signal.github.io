(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  let kind = "newlywed";
  const who = { newlywed: "결혼 7년 안이거나 석 달 안에 결혼할 무주택 부부가 생애 첫 집을 살 때", first: "처음 집을 사는 무주택 세대주. 우대 0.2%p는 최대 5년", baby: "최근 2년 안에 아이를 낳은 무주택 가구. 소득 1억 3천만 원이 넘으면 맞벌이만 가능",
    basic: "무주택 세대주라면 먼저 확인해 볼 기본 상품", bogeum: "소득이나 집값이 디딤돌 조건을 넘을 때 확인해 볼 상품", own: "은행에서 안내받은 금리를 그대로 넣어 보세요" };
  const eok = v => v < 1 ? Math.round(v * 1e4).toLocaleString("ko-KR") + "만 원" : won(Math.round(v * 1e8)), fund = () => !!KIND[kind];
  function draw() {
    const k = KIND[kind], f = fund();
    set("who", who[kind] + "."); $("rowOwn").hidden = kind !== "own"; $("rowInc").hidden = $("rowArea").hidden = !f; $("max").parentElement.hidden = !f;
    [...$("years").options].forEach(o => o.hidden = o.disabled = f && +o.value > 30); if (f && +$("years").value > 30) $("years").value = "30";
    const inc = num($("inc")), price = num($("price")), amt = num($("amt")), years = +$("years").value, area = $("area").value, way = $("way").value, own = num($("rate"));
    if (fail(kind === "own" && !(own >= 0 && own <= 30) ? "금리를 0~30 사이로 넣어 주세요." : f && !(inc > 0) ? "부부 합산 소득을 넣어 주세요." : !(price > 0) ? "집값을 넣어 주세요." : !(amt > 0) ? "빌릴 돈을 넣어 주세요."
      : amt > price ? "빌릴 돈이 집값보다 큽니다. 단위가 억원인지 확인해 주세요."
      : f && inc > k.inc ? `이 상품은 부부 합산 소득 ${eok(k.inc / 10000)}까지입니다. 보금자리론이나 은행 금리로 계산해 보세요.`
      : f && price > k.price ? `이 상품은 집값 ${eok(k.price)}까지입니다. 보금자리론이나 은행 금리로 계산해 보세요.` : "")) return;
    const q = rateFor({ kind, inc, years, area, own }), won8 = amt * 1e8, r = loan({ amt: won8, rate: q.rate, n: years * 12, way, rate2: q.rate2 });
    set("bigL", way === "principal" ? "첫 달에 갚는 돈 (원금+이자)" : "매달 갚는 돈 (원금+이자)"); set("big", won(r.first));
    set("ap", q.rate.toFixed(2) + "%" + (q.rate2 !== null ? ` → 5년 뒤 ${q.rate2.toFixed(2)}%` : ""));
    $("row-after").hidden = q.rate2 === null; if (q.rate2 !== null) set("after", won(r.after));
    $("row-interest").hidden = document.querySelector(".split").hidden = document.querySelector(".ends").hidden = !!q.unknown; set("interest", won(r.interest));
    $("barA").style.width = won8 / r.total * 100 + "%"; set("endL", "빌린 돈"); set("endR", "이자 " + Math.round(r.interest / r.total * 100) + "%");
    $("chart").hidden = !!q.unknown; const N = years, P = Array(N).fill(0), I = Array(N).fill(0); r.flow.forEach(([p, i], k) => { P[k / 12 | 0] += p; I[k / 12 | 0] += i; });
    Site.chart({ title: "해마다 갚는 원금과 이자", kind: "bars", x: P.map((_, i) => i + 1 + "년째"), series: [{ name: "원금", v: P }, { name: "이자", v: I }], mark: 0, fmt: won, ends: ["1년째", N > 1 ? N + "년째" : ""] });
    Site.story(`${won(won8)}을 ${years}년 동안 ${way === "principal" ? "점점 줄여" : "매달 똑같이"} 갚는다면 (${document.querySelector("#kind [aria-pressed=true]").textContent})`);
    const cap = limit({ kind, price, area }), over = cap !== null && amt > cap + 1e-9;
    set("capL", cap === null ? "집값에서 빌린 돈의 비율" : "조건상 최대 한도"); set("cap", cap === null ? Math.round(amt / price * 100) + "%" : eok(cap));
    const old = new Date() >= new Date(2027, 0, 31) ? " 금리가 바뀌었을 수 있으니 최신 금리를 확인하세요." : "";
    set("note", (over ? `빌릴 돈이 조건상 최대 한도 ${eok(cap)}보다 많습니다. 「한도만큼 넣기」를 눌러 보세요.`
      : q.unknown ? "특례 금리는 기본 5년입니다. 이 소득 구간은 5년 뒤 그때의 은행 금리에 맞춰 바뀌어서, 총 이자를 미리 계산할 수 없습니다."
      : kind === "bogeum" ? "신혼가구 등은 조건에 따라 최대 1.0%p까지 낮아질 수 있습니다. 여기에는 우대 전 금리를 넣었습니다."
      : kind === "own" ? `금리가 1%p 오르면 매달 ${won(loan({ amt: won8, rate: q.rate + 1, n: years * 12, way }).first - r.first)}을 더 냅니다.`
      : `매달 갚는 돈은 세전 월 소득의 ${Math.round(r.first / (inc * 10000 / 12) * 100)}%입니다.`) + old);
  }
  ["area", "years", "way"].forEach(i => $(i).onchange = draw);
  pick("kind", v => { kind = v; draw(); });
  $("max").onclick = () => { const p = num($("price")); if (p > 0) { $("amt").value = String(Math.floor(limit({ kind, price: p, area: $("area").value }) * 1000 + 1e-6) / 1000); draw(); } };
  form(["inc", "price", "amt", "rate"], draw);
})();
