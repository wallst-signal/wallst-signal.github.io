// 모든 도구가 같이 쓰는 기능
const Site = {
  num: el => { const s = el.value.replace(/,/g, "").trim(); return s === "" ? NaN : Number(s); },
  money: (v, cur) => cur === "USD" ? "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(v).toLocaleString("ko-KR") + "원",
  $: id => document.getElementById(id),
  set: (id, t) => { document.getElementById(id).textContent = t; if (id === "big") document.getElementById(id).classList.toggle("long", t.length > 10); },
  // 1억이 넘으면 「1억 6,851만 원」으로 짧게
  won: v => {
    const a = Math.round(Math.abs(v)), s = v < 0 && a ? "−" : ""; if (a < 1e8) return s + a.toLocaleString("ko-KR") + "원";
    const m = Math.round(a / 1e4), r = m % 1e4; return s + Math.floor(m / 1e4).toLocaleString("ko-KR") + "억" + (r ? " " + r.toLocaleString("ko-KR") + "만" : "") + " 원";
  },
  fail: msg => { const e = document.getElementById("err"); e.hidden = !msg; e.textContent = msg; document.getElementById("out").hidden = !!msg; return !!msg; },
  form: (ids, draw) => { ids.forEach(i => Site.bindNumber(document.getElementById(i), draw)); draw(); },
  pick: (id, fn) => { const b = [...document.getElementById(id).children]; b.forEach(x => x.onclick = () => { b.forEach(y => y.setAttribute("aria-pressed", y === x)); fn(x.dataset.v); }); },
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

// DM에서 팔로우를 확인받고 온 링크는 바로 연다. 공유할 때 따라가지 않게 주소에서는 지운다.
// 팔로우 안내: 팔로우하러 가기나 「이미 팔로우했어요」를 누르면 열린다. 한 번 열면 그 기기에서는 다시 묻지 않는다.
if (new URLSearchParams(location.search).get("from") === "dm") {
  try { localStorage.setItem("wallst_open", "1"); history.replaceState(null, "", location.pathname); } catch {}
}
const gate = document.getElementById("gate");
if (gate) {
  let opened = false;
  try { opened = localStorage.getItem("wallst_open") === "1"; } catch {}
  const remember = () => { opened = true; try { localStorage.setItem("wallst_open", "1"); } catch {} };
  const open = () => { remember(); document.documentElement.classList.remove("locked"); gate.close(); };
  if (!opened) {
    gate.addEventListener("cancel", e => e.preventDefault());
    gate.addEventListener("close", () => { if (!opened) gate.showModal(); });
    // 인스타그램에 다녀오면 다시 묻지 않고 열려 있다.
    document.getElementById("gateGo").addEventListener("click", () => { remember(); setTimeout(open, 800); });
    document.getElementById("gateOpen").onclick = open;
    document.documentElement.classList.add("locked"); gate.showModal();
  }
}
