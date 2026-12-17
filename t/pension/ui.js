(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  let inc = "low";
  function draw() {
    fail(""); const r = pension({ ps: num($("ps")) || 0, irp: num($("irp")) || 0, inc });
    set("big", won(r.back)); set("rate", (r.rate * 100).toFixed(1) + "%"); set("base", won(r.base)); set("room", won(r.room)); set("more", won(r.more));
    $("barA").style.width = r.base / 9000000 * 100 + "%"; set("endL", "채운 한도 " + Math.round(r.base / 90000) + "%"); set("endR", "900만 원"); Site.story(`올해 연금저축과 IRP에 ${won((num($("ps")) || 0) + (num($("irp")) || 0))}을 넣었다면`);
    set("note", r.wasted > 0 ? `넣은 돈 중 ${won(r.wasted)}은 올해 공제를 받지 못합니다. 연금저축은 600만 원, IRP와 합쳐 900만 원까지만 인정됩니다.`
      : r.room === 0 ? "올해 한도를 모두 채웠습니다."
      : (r.psRoom === r.room ? "남은 한도는 연금저축이나 IRP 어디에 넣어도 인정됩니다." : r.psRoom > 0 ? `남은 한도 중 ${won(r.psRoom)}은 연금저축이나 IRP에, 나머지는 IRP에 넣어야 인정됩니다.` : "연금저축 한도는 다 찼고, 남은 한도는 IRP에 넣어야 인정됩니다.") + " 오래 묶이는 돈이니 곧 쓸 돈인지 먼저 확인하세요.");
  }
  pick("inc", v => { inc = v; draw(); });
  form(["ps", "irp"], draw);
})();
