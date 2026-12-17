(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  let way = "equal";
  const hints = { equal: "원리금 균등: 매달 같은 금액을 갚습니다.", principal: "원금 균등: 처음에 많이 내고 점점 줄어듭니다. 총 이자가 가장 적습니다.", bullet: "만기 일시: 이자만 내다가 마지막에 원금을 한꺼번에 갚습니다." };
  function draw() {
    set("wayHint", hints[way]);
    const amt = num($("amt")), rate = num($("rate")), n = Math.round(num($("years")) * 12);
    if (fail(!(amt > 0) ? "빌린 돈을 0보다 크게 넣어 주세요." : !(rate >= 0 && rate <= 30) ? "금리를 0~30 사이로 넣어 주세요." : !(n >= 1 && n <= 600) ? "기간을 50년 안으로 넣어 주세요." : "")) return set("rev", "위 칸을 먼저 채워 주세요.");
    const r = loan({ amt, rate, n, way }), up = loan({ amt, rate: rate + 1, n, way }), alt = loan({ amt, rate, n, way: "principal" });
    set("bigL", way === "principal" ? "첫 달에 갚는 돈" : way === "bullet" ? "매달 내는 이자" : "매달 갚는 돈");
    set("big", won(r.first)); set("interest", won(r.interest)); set("total", won(r.total)); set("last", won(r.last)); set("up", `한 달 ${won(up.first - r.first)} 더`);
    $("barA").style.width = amt / r.total * 100 + "%"; set("endL", "빌린 돈"); set("endR", "이자 " + Math.round(r.interest / r.total * 100) + "%");
    const N = Math.ceil(n / 12), P = Array(N).fill(0), I = Array(N).fill(0); r.flow.forEach(([p, i], k) => { P[k / 12 | 0] += p; I[k / 12 | 0] += i; });
    Site.chart({ title: "해마다 갚는 원금과 이자", kind: "bars", x: P.map((_, i) => i + 1 + "년째"), series: [{ name: "원금", v: P }, { name: "이자", v: I }], mark: 0, fmt: won, ends: ["1년째", N > 1 ? N + "년째" : ""] });
    Site.story(`${won(amt)}을 연 ${rate}%로 ${+(n / 12).toFixed(1)}년 동안 갚는다면`);
    set("note", way === "principal" ? `매달 똑같이 갚을 때보다 이자가 ${won(loan({ amt, rate, n, way: "equal" }).interest - r.interest)} 적습니다.` : `「점점 줄게」로 갚으면 이자가 ${won(r.interest - alt.interest)} 줄지만, 첫 달에는 ${won(alt.first)}을 내야 합니다.`);
    const pay = num($("goal")), b = pay > 0 ? borrowable({ pay, rate, n, way }) : null;
    set("rev", !(pay > 0) ? "금액을 넣으면 얼마를 빌리는 셈인지 나옵니다." : b === null ? "금리가 0%라 계산할 수 없습니다." : `같은 금리와 기간이면 ${won(Math.floor(b))} 정도를 빌리는 셈입니다. 실제 한도는 소득과 심사에 따라 다릅니다.`);
  }
  pick("way", v => { way = v; draw(); });
  document.querySelectorAll("[data-y]").forEach(b => b.onclick = () => { $("years").value = b.dataset.y; draw(); });
  form(["amt", "rate", "years", "goal"], draw);
})();
