(() => {
  const { $, num, won, set, fail, form, pick } = Site;
  let type = "deposit";
  function draw() {
    const v = { type, amt: num($("amt")), rate: num($("rate")), months: num($("months")) };
    if (fail(!(v.amt > 0) ? "금액을 0보다 크게 넣어 주세요." : !(v.rate >= 0 && v.rate <= 30) ? "금리를 0~30 사이로 넣어 주세요." : !(v.months >= 1 && v.months <= 120 && Number.isInteger(v.months)) ? "기간을 1~120개월 사이로 넣어 주세요." : "")) return;
    const r = savings(v); Site.story(type === "deposit" ? `${won(v.amt)}을 연 ${v.rate}%로 ${v.months}개월 맡기면` : `매달 ${won(v.amt)}씩 연 ${v.rate}%로 ${v.months}개월 모으면`);
    set("big", won(r.net)); set("total", won(r.total)); set("paid", won(r.paid)); set("gross", won(r.gross)); set("tax", won(r.tax));
    set("note", type === "saving" ? `금리는 연 ${v.rate}%지만, 만기에 실제로 받는 이자는 넣은 돈의 ${r.effective.toFixed(2)}%입니다. 나중에 넣은 돈은 이자가 붙는 기간이 짧기 때문입니다.` : `만기에 세금을 떼고 받는 이자는 맡긴 돈의 ${r.effective.toFixed(2)}%입니다.`);
  }
  pick("type", v => { type = v; $("amt").closest(".field").firstElementChild.textContent = v === "saving" ? "매달 넣을 돈" : "맡길 돈"; $("amt").value = v === "saving" ? "500,000" : "10,000,000"; draw(); });
  document.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { $("months").value = b.dataset.m; draw(); });
  form(["amt", "rate", "months"], draw);
})();
