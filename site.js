// 모든 도구가 같이 쓰는 기능
const Site = {
  num: el => { const s = el.value.replace(/,/g, "").trim(); return s === "" ? NaN : Number(s); },
  money: (v, cur) => cur === "USD" ? "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(v).toLocaleString("ko-KR") + "원",
  pct: v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%",
  // 천 단위 쉼표를 넣되 커서가 튀지 않게 한다
  bindNumber(el, fn) {
    el.addEventListener("focus", () => el.select());
    el.addEventListener("input", () => {
      const right = el.value.length - el.selectionStart;
      let [a, ...b] = el.value.replace(/[^\d.]/g, "").slice(0, 12).split(".");
      el.value = a.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+$)/g, ",") + (b.length ? "." + b.join("").slice(0, 4) : "");
      const p = Math.max(0, el.value.length - right); el.setSelectionRange(p, p); fn();
    });
  },
};
document.querySelectorAll("[data-share]").forEach(b => b.onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else { await navigator.clipboard.writeText(location.href); b.textContent = "링크를 복사했습니다"; }
  } catch (e) { if (e.name !== "AbortError") b.textContent = "주소창의 링크를 복사해 주세요"; }
});
const search = document.getElementById("search");
if (search) {
  let cat = "";
  const run = () => {
    const q = search.value.replace(/\s/g, "").toLowerCase(); let n = 0;
    document.querySelectorAll("[data-tool]").forEach(x => { const ok = (!cat || x.dataset.cat === cat) && x.dataset.tool.includes(q); x.hidden = !ok; n += ok; });
    document.getElementById("none").hidden = n > 0;
  };
  search.oninput = run;
  document.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => {
    cat = b.dataset.filter; document.querySelectorAll("[data-filter]").forEach(x => x.setAttribute("aria-pressed", x === b)); run();
  });
}

// 팔로우 안내: 팔로우 버튼을 누르고 돌아와야 계산기가 열린다. 한 번 열면 그 기기에서는 다시 묻지 않는다.
const gate = document.getElementById("gate");
if (gate) {
  const mem = {}, get = k => { try { return localStorage.getItem(k); } catch { return mem[k]; } };
  const set = (k, v) => { mem[k] = v; try { localStorage.setItem(k, v); } catch {} };
  const $g = id => document.getElementById(id);
  // DM에서 팔로우를 확인받고 온 링크는 바로 연다. 공유할 때 따라가지 않게 주소에서는 지운다.
  if (new URLSearchParams(location.search).get("from") === "dm") { set("wallst_open", "1"); history.replaceState(null, "", location.pathname); }
  const step2 = () => {
    $g("gateT").textContent = "팔로우하셨나요?"; $g("gateP").textContent = "팔로우를 누르셨다면 바로 쓰실 수 있습니다.";
    $g("gateOpen").hidden = false; $g("gateGo").className = "again"; $g("gateGo").textContent = "인스타그램 다시 열기";
  };
  if (get("wallst_open") !== "1") {
    if (get("wallst_went") === "1") step2();
    gate.addEventListener("cancel", e => e.preventDefault());
    gate.addEventListener("close", () => { if (get("wallst_open") !== "1") gate.showModal(); });
    $g("gateGo").addEventListener("click", () => { set("wallst_went", "1"); setTimeout(step2, 600); });
    $g("gateOpen").onclick = () => { set("wallst_open", "1"); document.documentElement.classList.remove("locked"); gate.close(); };
    document.documentElement.classList.add("locked"); gate.showModal();
  }
}
