(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  function draw() {
    const gain = num($("gain")) || 0, loss = num($("loss")) || 0, more = num($("goal"));
    if (fail(gain + loss > 0 ? "" : "팔아서 번 돈을 넣어 주세요.")) return set("rev", "위 칸을 먼저 채워 주세요.");
    const r = usTax({ gain, loss }), t = more > 0 ? usTax({ gain, loss: loss + more }).tax : 0;
    set("big", won(r.tax)); set("sum", won(r.sum)); set("ded", won(r.ded)); set("base", won(r.base)); set("keep", won(r.keep)); Site.story(`올해 미국 주식으로 ${won(gain)} 벌고 ${won(loss)} 잃었다면`); $("row-keep").hidden = r.sum <= 0;
    set("note", r.tax > 0 ? "다음 해 5월에 홈택스에서 신고하고 냅니다." : r.sum >= 2500000 ? "이익이 공제 금액과 같아서 낼 세금이 없습니다." : r.sum > 0 ? `이익이 공제 금액보다 ${won(2500000 - r.sum)} 적어서 낼 세금이 없습니다.` : "번 돈보다 잃은 돈이 많거나 같아서 낼 세금이 없습니다.");
    set("rev", !(more > 0) ? "금액을 넣으면 세금이 얼마나 달라지는지 나옵니다." : r.tax === 0 ? "이미 낼 세금이 없어서 달라지지 않습니다." : `세금이 ${won(r.tax)}에서 ${won(t)}으로 ${won(r.tax - t)} 줄어듭니다.`);
  }
  form(["gain", "loss", "goal"], draw);
})();
