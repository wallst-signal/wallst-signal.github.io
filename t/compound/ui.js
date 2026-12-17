(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  function draw() {
    const v = { start: num($("start")) || 0, monthly: num($("monthly")) || 0, rate: num($("rate")), years: num($("years")) };
    if (fail(!(v.start + v.monthly > 0) ? "지금 가진 돈이나 매달 모을 돈을 넣어 주세요." : !(v.rate >= 0 && v.rate <= 50) ? "1년 수익률을 0~50 사이로 넣어 주세요." : !(v.years >= 1 && v.years <= 60) ? "기간을 1~60년 사이로 넣어 주세요." : "")) return set("rev", "위 칸을 먼저 채워 주세요.");
    const r = compound(v), low = compound({ ...v, rate: Math.max(0, v.rate - 2) });
    set("big", won(r.total)); set("paid", won(r.paid)); set("gain", won(r.gain)); $("row-low").hidden = v.rate < 2; set("low", won(low.total));
    $("barA").style.width = r.paid / r.total * 100 + "%"; set("endL", "넣은 돈"); set("endR", "불어난 돈 " + Math.round(r.gain / r.total * 100) + "%");
    const N = Math.ceil(v.years), ys = [...Array(N + 1).keys()].map(y => Math.min(y, v.years)), at = ys.map(y => compound({ ...v, years: y }));
    Site.chart({ title: "해마다 모이는 돈", kind: "lines", x: ys.map(y => y ? y + "년 뒤" : "지금"), series: [{ name: "모인 돈", v: at.map(q => q.total) }, { name: "넣은 돈", v: at.map(q => q.paid) }], mark: N, fmt: won, ends: ["지금", v.years + "년 뒤"] });
    Site.story([v.start && `${won(v.start)}으로 시작해`, v.monthly && `매달 ${won(v.monthly)}씩`, `${v.years}년, 해마다 ${v.rate}%라면`].filter(Boolean).join(" "));
    set("note", v.rate === 0 ? "수익률이 0%라 넣은 돈 그대로입니다." : r.gain > r.paid ? "불어난 돈이 내가 넣은 돈보다 많아졌습니다. 이자에 이자가 붙는 시간이 길었기 때문입니다." : "기간을 늘려 보세요. 뒤로 갈수록 불어나는 속도가 빨라집니다.");
    const goal = num($("goal")), m = goal > 0 ? monthlyFor({ ...v, goal }) : 0;
    set("rev", !(goal > 0) ? "목표를 넣으면 매달 얼마를 모아야 하는지 나옵니다." : m ? `${v.years}년 동안 매달 ${won(Math.ceil(m))}씩 모아야 합니다.` : "지금 가진 돈만으로 목표를 넘습니다.");
  }
  document.querySelectorAll("[data-y]").forEach(b => b.onclick = () => { $("years").value = b.dataset.y; draw(); });
  form(["start", "monthly", "rate", "years", "goal"], draw);
})();
