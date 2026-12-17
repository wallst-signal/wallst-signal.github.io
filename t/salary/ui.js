(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  let when = new Date() >= new Date(2027, 0, 1) ? 2027 : 2026;
  document.querySelectorAll("#when button").forEach(b => b.setAttribute("aria-pressed", +b.dataset.v === when));
  const name = v => v >= 10000 ? (v / 10000).toFixed(2).replace(/\.?0+$/, "") + "억" : v.toLocaleString("ko-KR") + "만";
  function draw() {
    const y = num($("year")), free = num($("free")) || 0, family = +$("family").value;
    [...$("kids").options].forEach(o => o.hidden = o.disabled = +o.value >= family); if (+$("kids").value >= family) $("kids").value = String(family - 1);
    const kids = +$("kids").value, v = { free, family, kids, when };
    if (fail(!(y >= 600) ? "연봉을 만원 단위로 넣어 주세요. 5천만 원이면 5,000입니다." : y > 100000 ? "연봉은 10억 원까지 계산할 수 있습니다. 단위가 만원인지 확인해 주세요." : free > y * 1e4 / 24 ? "비과세 금액이 월급에 비해 너무 큽니다. 한 달 금액인지 확인해 주세요." : "")) return set("rev", "위 칸을 먼저 채워 주세요.");
    const r = salary({ ...v, year: y * 1e4 }), o = salary({ ...v, year: y * 1e4, when: 2026 }), n = salary({ ...v, year: y * 1e4, when: 2027 }), keep = Math.round(r.net / r.month * 100);
    set("big", won(r.net)); set("month", won(r.month)); set("ins", "−" + won(r.pension + r.health + r.care + r.job)); set("pension", won(r.pension)); set("health", won(r.health + r.care)); set("job", won(r.job)); set("tax", "−" + won(r.tax + r.local)); set("all", won(r.net * 12));
    $("barA").style.width = keep + "%"; set("endL", `받는 돈 ${keep}%`); set("endR", `빠지는 돈 ${won(r.cut)}`);
    const far = Math.max(12000, Math.ceil(y * 1.3 / 1000) * 1000), ys = [...new Set([...Array(41).keys()].map(i => Math.round((2000 + (far - 2000) * i / 40) / 10) * 10).concat(y))].filter(x => x >= Math.min(2000, y)).sort((a, b) => a - b);
    Site.chart({ title: "연봉별 한 달 실수령액", kind: "lines", x: ys.map(x => "연봉 " + name(x)), series: [{ name: "실수령액", v: ys.map(x => salary({ ...v, year: x * 1e4 }).net) }], mark: ys.indexOf(y), fmt: won, ends: ["연봉 " + name(ys[0]), name(far)] });
    Site.story(`연봉 ${name(y)} 원이면 (${when}년${when === 2027 ? " 1월부터" : ""}, 가족 ${family}명)`);
    set("note", (when === 2026 ? `2027년 1월부터는 보험료가 올라 같은 연봉이어도 매달 ${won(o.net - n.net)} 덜 받습니다.` : `2026년보다 매달 ${won(o.net - n.net)} 덜 받습니다. 국민연금과 장기요양보험료가 오르기 때문입니다.`) + " 고용보험료도 월급의 0.1%만큼 더 오를 수 있지만, 아직 확정되지 않아 넣지 않았습니다.");
    const goal = num($("goal")), need = goal > 0 ? yearFor({ ...v, net: goal }) : 0;
    set("rev", !(goal > 0) ? "금액을 넣으면 연봉이 얼마여야 하는지 나옵니다." : need ? `연봉이 약 ${won(need)}은 되어야 합니다.` : "10억 원이 넘는 연봉이 필요합니다.");
  }
  ["family", "kids"].forEach(i => $(i).onchange = draw);
  pick("when", v => { when = +v; draw(); });
  document.querySelectorAll("[data-y]").forEach(b => b.onclick = () => { $("year").value = b.dataset.y; draw(); });
  form(["year", "free", "goal"], draw);
})();
