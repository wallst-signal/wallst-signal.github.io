(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  function draw() {
    const down = num($("down")), amt = num($("amt")), rate = num($("rate"));
    if (fail(!(down > 0 && down < 100) ? "손실률을 0보다 크고 100보다 작게 넣어 주세요." : !(amt > 0) ? "처음 넣은 돈을 넣어 주세요." : !(rate >= 0 && rate <= 100) ? "오르는 비율을 0~100 사이로 넣어 주세요." : "")) return;
    const r = breakeven({ down, amt, rate }), m = Math.ceil((r.years || 0) * 12 - 1e-9), y = Math.floor(m / 12);
    set("big", "+" + r.need.toFixed(1) + "%"); set("left", won(r.left)); set("lost", won(r.lost));
    set("time", r.years === null ? "계산할 수 없음" : "약 " + [y && y + "년", m % 12 && m % 12 + "개월"].filter(Boolean).join(" "));
    $("barA").style.width = 100 - down + "%"; set("endL", "남은 돈"); set("endR", "줄어든 돈 " + down + "%");
    const far = Math.min(95, Math.max(60, down + 10)), ds = [...new Set([...Array(31).keys()].map(i => far * i / 30).concat(down))].sort((x, y) => x - y);
    Site.chart({ title: "손실이 클수록 더 많이 올라야 하는 비율", kind: "lines", x: ds.map(v => `${+v.toFixed(1)}% 떨어지면`), series: [{ name: "올라야 하는 비율", v: ds.map(v => breakeven({ down: v, amt, rate }).need) }], mark: ds.indexOf(down), fmt: v => "+" + v.toFixed(1) + "%", ends: ["손실 0%", `손실 ${+far.toFixed(1)}%`] });
    Site.story(`내 주식이 ${down}% 떨어졌다면`);
    const d2 = Math.min(99, down + 10), more = d2 > down ? ` 손실이 ${d2}%로 커지면 ${breakeven({ down: d2, amt, rate }).need.toFixed(1)}%가 올라야 합니다.` : "";
    set("note", `${down}% 떨어지면 ${down}%만 올라서는 본전이 안 됩니다. 남은 돈이 줄어서 더 많이 올라야 합니다.` + more);
  }
  document.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { $("down").value = b.dataset.d; draw(); });
  form(["down", "amt", "rate"], draw);
})();
